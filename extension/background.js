// background.js
// Talks to your Node/Express backend, which talks to Claude and MongoDB.
// Auth is a JWT obtained via /auth/login, stored in chrome.storage.local.

async function getConfig() {
  const { serverUrl, token } = await chrome.storage.local.get(["serverUrl", "token"]);
  if (!serverUrl || !token) {
    throw new Error("Log in from the extension popup first.");
  }
  return { serverUrl: serverUrl.replace(/\/$/, ""), token };
}

async function callServer(path, body, method = "POST") {
  const { serverUrl, token } = await getConfig();
  const res = await fetch(`${serverUrl}${path}`, {
    method,
    headers: {
      "content-type": "application/json",
      authorization: `Bearer ${token}`
    },
    body: body ? JSON.stringify(body) : undefined
  });
  const data = await res.json();
  if (!res.ok || data.ok === false) {
    throw new Error(data.error || `Server error ${res.status}`);
  }
  return data;
}

chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  (async () => {
    try {
      if (msg.type === "PARSE_RESUME") {
        const { profile } = await callServer("/resume/parse", { resumeText: msg.resumeText });
        sendResponse({ ok: true, profile });
      } else if (msg.type === "MAP_FIELDS") {
        const { mapping } = await callServer("/fields/map", {
          fields: msg.fields,
          domain: msg.domain
        });
        sendResponse({ ok: true, mapping });
      } else if (msg.type === "GET_PROFILE") {
        const { profile } = await callServer("/resume", null, "GET");
        sendResponse({ ok: true, profile });
      } else {
        sendResponse({ ok: false, error: "Unknown message type." });
      }
    } catch (err) {
      sendResponse({ ok: false, error: err.message });
    }
  })();
  return true;
});
