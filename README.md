# Site Notes

A cross-browser extension that keeps **separate notes for each website**. When you switch tabs or visit a site, your saved notes for that site appear automatically.

Works in **Chrome**, **Brave**, **Edge**, **Opera**, and **Firefox**.

## Features

- One note per website (by domain, e.g. `youtube.com`, `mail.google.com`)
- Notes auto-load when you open or switch to a tab
- Floating note panel on each page (expands if you already have notes)
- Side panel for always-visible notes while browsing
- Popup for quick edits
- Auto-save as you type

## Get the extension

### Option 1: Clone from GitHub

```bash
git clone https://github.com/kleZ799/web-notes-extension.git
cd web-notes-extension
```

### Option 2: Download ZIP

1. Open [github.com/kleZ799/web-notes-extension](https://github.com/kleZ799/web-notes-extension)
2. Click **Code** → **Download ZIP**
3. Extract the ZIP to a folder on your computer

## Install (Chrome, Brave, Edge, Opera)

1. Open your browser extensions page:
   - Chrome: `chrome://extensions`
   - Brave: `brave://extensions`
   - Edge: `edge://extensions`
   - Opera: `opera://extensions`
2. Turn on **Developer mode**
3. Click **Load unpacked**
4. Select the `web-notes-extension` folder (the one that contains `manifest.json`)

## Install (Firefox)

1. Open `about:debugging#/runtime/this-firefox`
2. Click **Load Temporary Add-on**
3. Choose `manifest.json` from the `web-notes-extension` folder

> Temporary add-ons unload when Firefox closes. For permanent install, the extension would need to be signed by Mozilla.

## How to use

### Floating panel (automatic)

On most websites, a small **Site Notes** widget appears in the bottom-right corner.

- Click the header or 📝 to expand/collapse
- Your notes save automatically
- If you already wrote notes for that site, the panel opens expanded

### Side panel (best for tab switching)

1. Click the extension icon
2. Click **Open Side Panel**
3. Keep the side panel open while browsing

When you switch from YouTube to Gmail, the panel updates to show notes for the active tab.

You can also open the side panel from the extension menu in Chrome, Brave, or Edge.

### Popup

Click the extension icon for a quick note editor on the current tab.

## Notes storage

Notes are stored locally in your browser (`chrome.storage.local`). They are not synced to the cloud.

## Project structure

```
web-notes-extension/
├── manifest.json
├── background.js
├── content.js
├── content.css
├── popup.html / popup.js
├── sidepanel.html / sidepanel.js
├── shared.js
├── styles.css
└── icons/
```

## Privacy

This extension only reads the URL of your active tab to know which site’s notes to show. Notes never leave your device.

## License

MIT
