export function sendMessage(type, payload = {}) {
  return chrome.runtime.sendMessage({ type, ...payload });
}

export function formatHostname(hostname) {
  return hostname || "this page";
}

export function formatUpdatedAt(isoString) {
  if (!isoString) return "Not saved yet";
  const date = new Date(isoString);
  return `Saved ${date.toLocaleString()}`;
}

export function debounce(fn, delay) {
  let timer;
  return (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), delay);
  };
}

export function bindNotesEditor({ hostnameEl, titleEl, textarea, statusEl, onSave }) {
  let currentHostname = "";
  let saveTimer = null;

  const scheduleSave = debounce(async () => {
    if (!currentHostname) return;
    statusEl.textContent = "Saving...";
    const saved = await sendMessage("SAVE_NOTE", {
      hostname: currentHostname,
      content: textarea.value
    });
    statusEl.textContent = formatUpdatedAt(saved.updatedAt);
    onSave?.(currentHostname, saved);
  }, 400);

  textarea.addEventListener("input", () => {
    statusEl.textContent = "Typing...";
    scheduleSave();
  });

  async function loadForTab(info) {
    currentHostname = info.hostname;
    hostnameEl.textContent = formatHostname(info.hostname);
    titleEl.textContent = info.title || info.url || "Active tab";

    if (!info.hostname) {
      textarea.value = "";
      textarea.disabled = true;
      statusEl.textContent = "Notes are not available on this page.";
      return;
    }

    textarea.disabled = false;
    statusEl.textContent = "Loading...";
    const note = await sendMessage("GET_NOTE", { hostname: info.hostname });
    textarea.value = note.content || "";
    statusEl.textContent = formatUpdatedAt(note.updatedAt);
  }

  chrome.runtime.onMessage.addListener((message) => {
    if (message.type === "TAB_CHANGED" && message.hostname === currentHostname) {
      titleEl.textContent = message.title || message.url || "Active tab";
    }

    if (message.type === "NOTE_SAVED" && message.hostname === currentHostname) {
      statusEl.textContent = formatUpdatedAt(message.note.updatedAt);
    }
  });

  return { loadForTab };
}
