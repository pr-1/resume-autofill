import * as pdfjsLib from "./lib/pdfjs/pdf.min.mjs";
pdfjsLib.GlobalWorkerOptions.workerSrc = chrome.runtime.getURL("lib/pdfjs/pdf.worker.min.mjs");

const serverUrlInput = document.getElementById("serverUrl");
const emailInput = document.getElementById("email");
const passwordInput = document.getElementById("password");
const loginBtn = document.getElementById("loginBtn");
const authStatus = document.getElementById("authStatus");

const resumeFileInput = document.getElementById("resumeFile");
const resumeTextArea = document.getElementById("resumeText");
const parseBtn = document.getElementById("parseResume");
const parseStatus = document.getElementById("parseStatus");
const profileSection = document.getElementById("profileSection");
const profileSummary = document.getElementById("profileSummary");
const fillBtn = document.getElementById("fillPage");
const fillStatus = document.getElementById("fillStatus");

// ---- load saved state ----
chrome.storage.local.get(["serverUrl", "token", "profile"], (data) => {
  if (data.serverUrl) serverUrlInput.value = data.serverUrl;
  if (data.token) {
    authStatus.textContent = "Logged in.";
    loginBtn.textContent = "Log out";
  }
  if (data.profile) showProfile(data.profile);
});

// ---- log in / log out against the Node backend ----
loginBtn.addEventListener("click", async () => {
  const { token: existingToken } = await chrome.storage.local.get("token");
  if (existingToken) {
    await chrome.storage.local.remove(["token", "profile"]);
    authStatus.textContent = "Logged out.";
    loginBtn.textContent = "Log in";
    profileSection.hidden = true;
    fillBtn.disabled = true;
    return;
  }

  const serverUrl = serverUrlInput.value.trim().replace(/\/$/, "");
  const email = emailInput.value.trim();
  const password = passwordInput.value;
  if (!serverUrl || !email || !password) {
    authStatus.textContent = "Fill in server URL, email, and password.";
    return;
  }

  authStatus.textContent = "Logging in...";
  try {
    const res = await fetch(`${serverUrl}/auth/login`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ email, password })
    });
    const data = await res.json();
    if (!res.ok || !data.ok) throw new Error(data.error || "Login failed.");

    await chrome.storage.local.set({ serverUrl, token: data.token });
    authStatus.textContent = "Logged in.";
    loginBtn.textContent = "Log out";

    // Pull any existing profile from the backend (e.g. uploaded via the web dashboard).
    chrome.runtime.sendMessage({ type: "GET_PROFILE" }, (response) => {
      if (response?.ok && response.profile) showProfile(response.profile);
    });
  } catch (err) {
    authStatus.textContent = `Error: ${err.message}`;
  }
});

// ---- extract text from an uploaded PDF, entirely client-side ----
async function extractPdfText(file) {
  const buf = await file.arrayBuffer();
  const pdf = await pdfjsLib.getDocument({ data: buf }).promise;
  let text = "";
  for (let i = 1; i <= pdf.numPages; i++) {
    const page = await pdf.getPage(i);
    const content = await page.getTextContent();
    text += content.items.map((it) => it.str).join(" ") + "\n";
  }
  return text;
}

resumeFileInput.addEventListener("change", async () => {
  const file = resumeFileInput.files[0];
  if (!file) return;
  parseStatus.textContent = "Reading file...";
  try {
    let text;
    if (file.type === "application/pdf") {
      text = await extractPdfText(file);
    } else {
      text = await file.text();
    }
    resumeTextArea.value = text;
    parseStatus.textContent = "File loaded. Click 'Parse resume' to continue.";
  } catch (err) {
    parseStatus.textContent = `Error reading file: ${err.message}`;
  }
});

// ---- send resume text to background -> backend -> Claude, saved in MongoDB ----
parseBtn.addEventListener("click", async () => {
  const resumeText = resumeTextArea.value.trim();
  if (!resumeText) {
    parseStatus.textContent = "Upload a PDF or paste resume text first.";
    return;
  }
  parseStatus.textContent = "Parsing with Claude...";
  parseBtn.disabled = true;

  chrome.runtime.sendMessage({ type: "PARSE_RESUME", resumeText }, (response) => {
    parseBtn.disabled = false;
    if (!response || !response.ok) {
      parseStatus.textContent = `Error: ${response?.error || "unknown error"}`;
      return;
    }
    parseStatus.textContent = "Resume parsed and saved.";
    showProfile(response.profile);
  });
});

function showProfile(profile) {
  profileSection.hidden = false;
  const name = `${profile.personal?.firstName || ""} ${profile.personal?.lastName || ""}`.trim();
  const expCount = profile.experience?.length || 0;
  const eduCount = profile.education?.length || 0;
  profileSummary.textContent = `${name || "Profile"} — ${expCount} job(s), ${eduCount} education entr${eduCount === 1 ? "y" : "ies"}.`;
  fillBtn.disabled = false;
}

// ---- fill the active tab's form ----
fillBtn.addEventListener("click", async () => {
  fillStatus.textContent = "Scanning page and filling with Claude...";
  fillBtn.disabled = true;

  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (!tab?.id) {
    fillStatus.textContent = "No active tab found.";
    fillBtn.disabled = false;
    return;
  }

  try {
    await chrome.scripting.executeScript({
      target: { tabId: tab.id },
      files: ["content.js"]
    });
  } catch (err) {
    fillStatus.textContent = `Couldn't inject into this page: ${err.message}`;
    fillBtn.disabled = false;
  }
});

// content.js reports back through a runtime message once it's done
chrome.runtime.onMessage.addListener((msg) => {
  if (msg.type === "FILL_RESULT") {
    fillBtn.disabled = false;
    fillStatus.textContent = msg.ok
      ? `Filled ${msg.filled} of ${msg.total} detected fields.`
      : `Error: ${msg.error}`;
  }
});
