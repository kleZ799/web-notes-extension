(function () {
  if (window.top !== window.self) return;
  if (location.protocol === "chrome:" || location.protocol === "edge:" || location.protocol === "about:") {
    return;
  }

  const hostname = location.hostname.replace(/^www\./, "");
  if (!hostname) return;

  let root = document.getElementById("site-notes-root");
  if (root) return;

  root = document.createElement("div");
  root.id = "site-notes-root";
  document.documentElement.appendChild(root);

  const shadow = root.attachShadow({ mode: "closed" });
  const styleLink = document.createElement("link");
  styleLink.rel = "stylesheet";
  styleLink.href = chrome.runtime.getURL("content.css");
  shadow.appendChild(styleLink);

  const panel = document.createElement("div");
  panel.className = "site-notes-panel collapsed";
  panel.innerHTML = `
    <div class="site-notes-header">
      <div class="site-notes-title-wrap">
        <div class="site-notes-label">Site Notes</div>
        <div class="site-notes-site">${escapeHtml(hostname)}</div>
      </div>
      <div class="site-notes-actions">
        <button type="button" data-action="toggle" title="Expand or collapse">📝</button>
        <button type="button" data-action="hide" title="Hide on this page">✕</button>
      </div>
    </div>
    <div class="site-notes-body">
      <textarea class="site-notes-textarea" placeholder="Notes for ${escapeHtml(hostname)}..."></textarea>
      <div class="site-notes-status">Loading...</div>
    </div>
  `;
  shadow.appendChild(panel);

  const textarea = panel.querySelector(".site-notes-textarea");
  const statusEl = panel.querySelector(".site-notes-status");
  const header = panel.querySelector(".site-notes-header");
  let saveTimer = null;

  function escapeHtml(value) {
    return value
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function formatUpdatedAt(isoString) {
    if (!isoString) return "Not saved yet";
    return `Saved ${new Date(isoString).toLocaleString()}`;
  }

  function setExpanded(expanded) {
    panel.classList.toggle("collapsed", !expanded);
  }

  function scheduleSave() {
    clearTimeout(saveTimer);
    statusEl.textContent = "Typing...";
    saveTimer = setTimeout(async () => {
      statusEl.textContent = "Saving...";
      const response = await chrome.runtime.sendMessage({
        type: "SAVE_NOTE",
        hostname,
        content: textarea.value
      });
      statusEl.textContent = formatUpdatedAt(response?.updatedAt);
    }, 400);
  }

  async function loadNote() {
    statusEl.textContent = "Loading...";
    const note = await chrome.runtime.sendMessage({
      type: "GET_NOTE",
      hostname
    });

    textarea.value = note?.content || "";
    statusEl.textContent = formatUpdatedAt(note?.updatedAt);

    if (textarea.value.trim()) {
      setExpanded(true);
    }
  }

  textarea.addEventListener("input", scheduleSave);

  header.addEventListener("click", (event) => {
    if (event.target.closest("button")) return;
    setExpanded(panel.classList.contains("collapsed"));
  });

  panel.addEventListener("click", (event) => {
    const button = event.target.closest("button");
    if (!button) return;

    const action = button.dataset.action;
    if (action === "toggle") {
      setExpanded(panel.classList.contains("collapsed"));
    }
    if (action === "hide") {
      panel.classList.add("hidden");
    }
  });

  chrome.runtime.onMessage.addListener((message) => {
    if (message.type === "NOTE_SAVED" && message.hostname === hostname) {
      statusEl.textContent = formatUpdatedAt(message.note.updatedAt);
    }
  });

  chrome.runtime.sendMessage({ type: "GET_SETTINGS" }).then((settings) => {
    if (settings?.floatingPanel === false) {
      panel.classList.add("hidden");
    }
  });

  loadNote();
})();
