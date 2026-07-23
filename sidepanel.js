import { bindNotesEditor, sendMessage } from "./shared.js";

const editor = bindNotesEditor({
  hostnameEl: document.getElementById("site-name"),
  titleEl: document.getElementById("page-title"),
  textarea: document.getElementById("notes"),
  statusEl: document.getElementById("status")
});

async function refresh() {
  const tab = await sendMessage("GET_ACTIVE_TAB");
  await editor.loadForTab(tab);
}

document.getElementById("open-side-panel").addEventListener("click", refresh);

chrome.runtime.onMessage.addListener((message) => {
  if (message.type === "TAB_CHANGED") {
    editor.loadForTab(message);
  }
});

refresh();
