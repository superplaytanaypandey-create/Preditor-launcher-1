
const STORAGE_KEYS = {
  accounts: "preditor_roblox_accounts_v1",
  sessions: "preditor_roblox_launches_v1"
};

const MAX_ACCOUNTS = 3;
const ROBLOX_URL = "https://www.roblox.com/home";

let accounts = loadData(STORAGE_KEYS.accounts, []);
let sessions = loadData(STORAGE_KEYS.sessions, []);
let editingId = null;

const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => document.querySelectorAll(selector);

function loadData(key, fallback) {
  try {
    const value = JSON.parse(localStorage.getItem(key));
    return Array.isArray(value) ? value : fallback;
  } catch {
    return fallback;
  }
}

function saveData() {
  localStorage.setItem(STORAGE_KEYS.accounts, JSON.stringify(accounts));
  localStorage.setItem(STORAGE_KEYS.sessions, JSON.stringify(sessions));
}

function makeId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
}

function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, char => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;"
  })[char]);
}

function showToast(message) {
  const toast = $("#toast");
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(showToast.timer);
  showToast.timer = setTimeout(() => toast.classList.remove("show"), 2500);
}

function navigate(page) {
  const target = $(`#page-${page}`);
  if (!target) return;

  $$(".page").forEach(section => section.classList.remove("active"));
  target.classList.add("active");

  $$(".nav-item").forEach(button => {
    button.classList.toggle("active", button.dataset.page === page);
  });

  $("#pageName").textContent = page.toUpperCase();
  $("#sidebar").classList.remove("open");
  window.scrollTo({ top: 0, behavior: "smooth" });
}

$$("[data-page]").forEach(button => {
  button.addEventListener("click", () => navigate(button.dataset.page));
});

$$("[data-go]").forEach(button => {
  button.addEventListener("click", () => navigate(button.dataset.go));
});

$("#menuButton").addEventListener("click", () => {
  $("#sidebar").classList.toggle("open");
});

function updateDate() {
  $("#dateDisplay").textContent = new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric"
  }).format(new Date()).toUpperCase();
}

function updateDashboard() {
  const count = accounts.length;
  $("#homeAccountCount").textContent = String(count).padStart(2, "0");
  $("#accountCount").textContent = count;
  $("#launchCount").textContent = String(sessions.length).padStart(2, "0");
  $("#accountSummary").textContent = `${count} / ${MAX_ACCOUNTS} PROFILES`;

  renderRecentAccounts();
  renderAccountCards();
  renderSessions();
}

function renderRecentAccounts() {
  const container = $("#recentList");

  if (!accounts.length) {
    container.innerHTML = `<div class="empty-state">No accounts saved yet. Add your first profile.</div>`;
    return;
  }

  container.innerHTML = accounts.slice(0, 3).map(account => `
    <div class="recent-item">
      <div class="avatar">${escapeHTML(account.username.charAt(0).toUpperCase())}</div>
      <div class="recent-meta">
        <strong>${escapeHTML(account.name)}</strong>
        <small>@${escapeHTML(account.username)}</small>
      </div>
      <button class="mini-launch" data-launch="${escapeHTML(account.id)}">LAUNCH ↗</button>
    </div>
  `).join("");
}

function renderAccountCards() {
  const container = $("#accountGrid");

  if (!accounts.length) {
    container.innerHTML = `<div class="empty-state">No profiles yet. Select “Add Account” to create your first profile.</div>`;
    return;
  }

  container.innerHTML = accounts.map((account, index) => `
    <article class="account-card">
      <div class="account-card-top">
        <div class="account-avatar">${escapeHTML(account.username.charAt(0).toUpperCase())}</div>
        <span class="account-tag">PROFILE / 0${index + 1}</span>
      </div>
      <h3>${escapeHTML(account.name)}</h3>
      <p>@${escapeHTML(account.username)}</p>
      ${account.note ? `<div class="account-note">${escapeHTML(account.note)}</div>` : ""}
      <div class="account-actions">
        <button data-launch="${escapeHTML(account.id)}">OPEN ROBLOX ↗</button>
        <button data-edit="${escapeHTML(account.id)}">EDIT</button>
        <button class="delete-account" data-delete="${escapeHTML(account.id)}" aria-label="Delete account">×</button>
      </div>
    </article>
  `).join("");
}

function renderSessions() {
  const container = $("#activityList");

  if (!sessions.length) {
    container.innerHTML = `<div class="empty-state">No launch activity yet.</div>`;
    return;
  }

  container.innerHTML = sessions.slice(0, 30).map(session => `
    <div class="activity-item">
      <div class="avatar">↗</div>
      <div class="activity-meta">
        <strong>${escapeHTML(session.name)}</strong>
        <small>@${escapeHTML(session.username)} · ${escapeHTML(session.time)}</small>
      </div>
      <span class="account-tag">LAUNCH REQUESTED</span>
    </div>
  `).join("");
}

function openModal(account = null) {
  editingId = account ? account.id : null;
  $("#modalTitle").innerHTML = account ? "Edit account<span>.</span>" : "Add account<span>.</span>";
  $("#saveAccountButton").textContent = account ? "UPDATE PROFILE" : "SAVE PROFILE";
  $("#accountName").value = account?.name || "";
  $("#robloxUsername").value = account?.username || "";
  $("#accountNote").value = account?.note || "";
  $("#accountModal").classList.add("open");
  $("#accountName").focus();
}

function closeModal() {
  $("#accountModal").classList.remove("open");
  $("#accountForm").reset();
  editingId = null;
}

$("#addAccountButton").addEventListener("click", () => {
  if (accounts.length >= MAX_ACCOUNTS) {
    showToast("Maximum of 3 profiles reached.");
    return;
  }
  openModal();
});

$("#closeModal").addEventListener("click", closeModal);
$("#cancelModal").addEventListener("click", closeModal);

$("#accountModal").addEventListener("click", event => {
  if (event.target === $("#accountModal")) closeModal();
});

$("#accountForm").addEventListener("submit", event => {
  event.preventDefault();

  const name = $("#accountName").value.trim();
  const username = $("#robloxUsername").value.trim().replace(/^@/, "");
  const note = $("#accountNote").value.trim();

  if (!name || !username) {
    showToast("Enter a profile name and Roblox username.");
    return;
  }

  if (!/^[A-Za-z0-9_]{3,24}$/.test(username)) {
    showToast("Check the Roblox username format.");
    return;
  }

  if (editingId) {
    accounts = accounts.map(account =>
      account.id === editingId
        ? { ...account, name, username, note }
        : account
    );
    showToast("Profile updated.");
  } else {
    if (accounts.length >= MAX_ACCOUNTS) {
      showToast("Maximum of 3 profiles reached.");
      return;
    }

    accounts.unshift({
      id: makeId(),
      name,
      username,
      note,
      createdAt: new Date().toISOString()
    });

    showToast("Profile saved.");
  }

  saveData();
  updateDashboard();
  closeModal();
});

document.addEventListener("click", event => {
  const launchButton = event.target.closest("[data-launch]");
  const editButton = event.target.closest("[data-edit]");
  const deleteButton = event.target.closest("[data-delete]");

  if (launchButton) {
    launchAccount(launchButton.dataset.launch);
  }

  if (editButton) {
    const account = accounts.find(item => item.id === editButton.dataset.edit);
    if (account) openModal(account);
  }

  if (deleteButton) {
    deleteAccount(deleteButton.dataset.delete);
  }
});

function launchAccount(id) {
  const account = accounts.find(item => item.id === id);
  if (!account) return;

  sessions.unshift({
    id: makeId(),
    name: account.name,
    username: account.username,
    time: new Date().toLocaleString()
  });

  sessions = sessions.slice(0, 50);
  saveData();
  updateDashboard();

  showToast(`Opening Roblox for @${account.username}`);

  // Roblox handles the actual sign-in. This does not switch accounts
  // automatically or create a separate simultaneous game session.
  window.open(ROBLOX_URL, "_blank", "noopener,noreferrer");
}

function deleteAccount(id) {
  const account = accounts.find(item => item.id === id);
  if (!account) return;

  if (!confirm(`Delete the profile "${account.name}"?`)) return;

  accounts = accounts.filter(item => item.id !== id);
  saveData();
  updateDashboard();
  showToast("Profile deleted.");
}

$("#clearSessionsButton").addEventListener("click", () => {
  if (!sessions.length) {
    showToast("No launch history to clear.");
    return;
  }

  if (!confirm("Clear all launch history?")) return;

  sessions = [];
  saveData();
  updateDashboard();
  showToast("Launch history cleared.");
});

$("#resetButton").addEventListener("click", () => {
  if (!confirm("This will delete all saved profiles and launch history from this browser. Continue?")) return;

  accounts = [];
  sessions = [];
  saveData();
  updateDashboard();
  navigate("home");
  showToast("Local system data reset.");
});

document.addEventListener("keydown", event => {
  if (event.key === "Escape") closeModal();
});

updateDate();
updateDashboard();
