const NOTES_KEY = "siteNotes";
const SETTINGS_KEY = "settings";

const DEFAULT_SETTINGS = {
  floatingPanel: true,
  autoOpenSidePanel: false
};

function getHostname(url) {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return "";
  }
}

async function getSettings() {
  const result = await chrome.storage.local.get(SETTINGS_KEY);
  return { ...DEFAULT_SETTINGS, ...result[SETTINGS_KEY] };
}

async function getAllNotes() {
  const result = await chrome.storage.local.get(NOTES_KEY);
  return result[NOTES_KEY] || {};
}

async function getNote(hostname) {
  const notes = await getAllNotes();
  return notes[hostname] || { content: "", updatedAt: null };
}

async function saveNote(hostname, content) {
  const notes = await getAllNotes();
  notes[hostname] = {
    content,
    updatedAt: new Date().toISOString()
  };
  await chrome.storage.local.set({ [NOTES_KEY]: notes });
  return notes[hostname];
}

async function getActiveTabInfo() {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (!tab?.url) {
    return { hostname: "", title: "", url: "", tabId: tab?.id ?? null };
  }

  return {
    hostname: getHostname(tab.url),
    title: tab.title || tab.url,
    url: tab.url,
    tabId: tab.id
  };
}

async function broadcastTabChange(tab) {
  if (!tab?.url || tab.url.startsWith("chrome://") || tab.url.startsWith("edge://") || tab.url.startsWith("about:")) {
    return;
  }

  const info = {
    hostname: getHostname(tab.url),
    title: tab.title || tab.url,
    url: tab.url,
    tabId: tab.id
  };

  chrome.runtime.sendMessage({ type: "TAB_CHANGED", ...info }).catch(() => {});
}

chrome.runtime.onInstalled.addListener(async () => {
  await chrome.storage.local.get([NOTES_KEY, SETTINGS_KEY]);
  if (chrome.sidePanel?.setPanelBehavior) {
    await chrome.sidePanel.setPanelBehavior({ openPanelOnActionClick: false });
  }
});

chrome.action.onClicked.addListener(async (tab) => {
  if (chrome.sidePanel?.open) {
    await chrome.sidePanel.open({ tabId: tab.id });
  }
});

chrome.tabs.onActivated.addListener(async ({ tabId }) => {
  try {
    const tab = await chrome.tabs.get(tabId);
    await broadcastTabChange(tab);
  } catch {
    // Tab may have closed before we read it.
  }
});

chrome.tabs.onUpdated.addListener(async (tabId, changeInfo, tab) => {
  if (changeInfo.url || changeInfo.status === "complete") {
    const [activeTab] = await chrome.tabs.query({ active: true, currentWindow: true });
    if (activeTab?.id === tabId) {
      await broadcastTabChange(tab);
    }
  }
});

chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  (async () => {
    switch (message.type) {
      case "GET_ACTIVE_TAB":
        sendResponse(await getActiveTabInfo());
        break;
      case "GET_NOTE":
        sendResponse(await getNote(message.hostname));
        break;
      case "SAVE_NOTE": {
        const saved = await saveNote(message.hostname, message.content);
        chrome.runtime.sendMessage({
          type: "NOTE_SAVED",
          hostname: message.hostname,
          note: saved
        }).catch(() => {});
        sendResponse(saved);
        break;
      }
      case "GET_SETTINGS":
        sendResponse(await getSettings());
        break;
      case "SAVE_SETTINGS":
        await chrome.storage.local.set({ [SETTINGS_KEY]: message.settings });
        sendResponse(await getSettings());
        break;
      default:
        sendResponse({ error: "Unknown message type" });
    }
  })();

  return true;
});
