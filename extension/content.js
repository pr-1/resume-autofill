// content.js
// Injected on demand (see popup.js) into the active tab only when you click "Fill this page".

(function () {
  // Avoid double-injection if the button is clicked twice.
  if (window.__resumeAutofillLoaded) {
    runFill();
    return;
  }
  window.__resumeAutofillLoaded = true;

  function labelFor(el) {
    // 1. <label for="id">
    if (el.id) {
      const label = document.querySelector(`label[for="${CSS.escape(el.id)}"]`);
      if (label) return label.innerText.trim();
    }
    // 2. wrapped in a <label>
    const parentLabel = el.closest("label");
    if (parentLabel) return parentLabel.innerText.trim();
    // 3. aria-label / aria-labelledby
    if (el.getAttribute("aria-label")) return el.getAttribute("aria-label").trim();
    const labelledBy = el.getAttribute("aria-labelledby");
    if (labelledBy) {
      const ref = document.getElementById(labelledBy);
      if (ref) return ref.innerText.trim();
    }
    // 4. nearest preceding text (common in div-based "form" layouts)
    const prev = el.closest("div")?.previousElementSibling;
    if (prev && prev.innerText && prev.innerText.length < 100) return prev.innerText.trim();
    // 5. placeholder / name as last resort
    return el.placeholder || el.name || "";
  }

  function collectFields() {
    const nodes = document.querySelectorAll("input, select, textarea");
    const fields = [];
    let counter = 0;

    nodes.forEach((el) => {
      const type = (el.type || el.tagName).toLowerCase();
      if (["hidden", "submit", "button", "file", "image", "reset"].includes(type)) return;
      if (el.disabled || el.readOnly) return;
      if (el.offsetParent === null) return; // skip invisible fields

      // Tag the element so we can find it again after the AI response comes back.
      if (!el.dataset.autofillId) {
        el.dataset.autofillId = `af-${counter++}-${Math.random().toString(36).slice(2, 7)}`;
      }

      const field = {
        id: el.dataset.autofillId,
        tag: el.tagName.toLowerCase(),
        type,
        label: labelFor(el).slice(0, 200)
      };

      if (el.tagName.toLowerCase() === "select") {
        field.options = Array.from(el.options).map((o) => o.text.trim());
      }
      if (type === "radio" || type === "checkbox") {
        field.groupName = el.name;
        field.value = el.value;
      }

      fields.push(field);
    });

    return fields;
  }

  function setNativeValue(el, value) {
    // React/Vue etc. track values via a custom setter on the prototype;
    // just setting .value directly won't trigger their change detection.
    const proto = Object.getPrototypeOf(el);
    const descriptor = Object.getOwnPropertyDescriptor(proto, "value");
    if (descriptor && descriptor.set) {
      descriptor.set.call(el, value);
    } else {
      el.value = value;
    }
    el.dispatchEvent(new Event("input", { bubbles: true }));
    el.dispatchEvent(new Event("change", { bubbles: true }));
  }

  function applyMapping(mapping) {
    let filled = 0;
    mapping.forEach(({ id, value }) => {
      const el = document.querySelector(`[data-autofill-id="${id}"]`);
      if (!el || value === undefined || value === null || value === "") return;

      const type = (el.type || el.tagName).toLowerCase();

      if (type === "select") {
        const opt = Array.from(el.options).find(
          (o) => o.text.trim() === value || o.value === value
        );
        if (opt) {
          setNativeValue(el, opt.value);
          filled++;
        }
      } else if (type === "checkbox" || type === "radio") {
        if (String(value).toLowerCase() === "true" || el.value === value) {
          el.checked = true;
          el.dispatchEvent(new Event("change", { bubbles: true }));
          filled++;
        }
      } else {
        setNativeValue(el, value);
        filled++;
      }
    });
    return filled;
  }

  async function runFill() {
    const fields = collectFields();
    if (fields.length === 0) {
      chrome.runtime.sendMessage({ type: "FILL_RESULT", ok: false, error: "No fillable fields found on this page." });
      return;
    }

    chrome.runtime.sendMessage({ type: "MAP_FIELDS", fields, domain: location.hostname }, (response) => {
      if (!response || !response.ok) {
        chrome.runtime.sendMessage({
          type: "FILL_RESULT",
          ok: false,
          error: response?.error || "Mapping request failed."
        });
        return;
      }
      const filled = applyMapping(response.mapping);
      chrome.runtime.sendMessage({
        type: "FILL_RESULT",
        ok: true,
        filled,
        total: fields.length
      });
    });
  }

  runFill();
})();
