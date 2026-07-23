import { bindNotesEditor, sendMessage } from "./shared.js";

const editor = bindNotesEditor({
  hostnameEl: document.getElementById("site-name"),
  titleEl: document.getElementById("page-title"),
  textarea: document.getElementById("notes"),
  statusEl: document.getElementById("status")
});

const openPanelButton = document.getElementById("open-panel");

if (!chrome.sidePanel?.open) {
  openPanelButton.style.display = "none";
}

openPanelButton.addEventListener("click", async () => {
  const tab = await sendMessage("GET_ACTIVE_TAB");
  if (tab.tabId && chrome.sidePanel?.open) {
    await chrome.sidePanel.open({ tabId: tab.tabId });
    window.close();
  }
});

async function refresh() {
  const tab = await sendMessage("GET_ACTIVE_TAB");
  await editor.loadForTab(tab);
}

refresh();
