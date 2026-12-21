const ACCOUNT_KEY = "preditor_roblox_accounts_v2";
const LAUNCH_KEY = "preditor_roblox_launches_v2";
const MAX_ACCOUNTS = 3;
const ROBLOX_URL = "https://www.roblox.com/home";

let accounts = load(ACCOUNT_KEY);
let launches = load(LAUNCH_KEY);
let editingId = null;

function load(key) {
  try {
    const data = JSON.parse(localStorage.getItem(key) || "[]");
    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
}

function save() {
  localStorage.setItem(ACCOUNT_KEY, JSON.stringify(accounts));
  localStorage.setItem(LAUNCH_KEY, JSON.stringify(launches));
}

function toast(message) {
  const el = document.getElementById("toast");
  el.textContent = message;
  el.classList.add("show");
  clearTimeout(toast.timer);
  toast.timer = setTimeout(() => el.classList.remove("show"), 2600);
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

function showPage(page) {
  document.querySelectorAll(".page").forEach(section => {
    section.classList.toggle("active", section.id === page);
  });

  document.querySelectorAll(".nav-item").forEach(button => {
    button.classList.toggle("active", button.dataset.page === page);
  });

  document.getElementById("pageName").textContent = page.toUpperCase();
  document.getElementById("sidebar").classList.remove("open");
  window.scrollTo({ top: 0, behavior: "smooth" });

  render();
}

document.querySelectorAll(".nav-item").forEach(button => {
  button.addEventListener("click", () => showPage(button.dataset.page));
});

document.querySelectorAll("[data-go]").forEach(button => {
  button.addEventListener("click", () => showPage(button.dataset.go));
});

document.getElementById("menuBtn").addEventListener("click", () => {
  document.getElementById("sidebar").classList.toggle("open");
});

document.addEventListener("click", event => {
  const sidebar = document.getElementById("sidebar");
  const menu = document.getElementById("menuBtn");

  if (
    window.innerWidth <= 850 &&
    sidebar.classList.contains("open") &&
    !sidebar.contains(event.target) &&
    !menu.contains(event.target)
  ) {
    sidebar.classList.remove("open");
  }
});

function openModal(account = null) {
  editingId = account ? account.id : null;

  document.getElementById("modalTitle").textContent =
    account ? "Edit account." : "Add account.";

  document.getElementById("profileName").value = account?.name || "";
  document.getElementById("robloxUsername").value = account?.username || "";
  document.getElementById("profileNote").value = account?.note || "";

  document.getElementById("accountModal").classList.add("open");
}

function closeModal() {
  document.getElementById("accountModal").classList.remove("open");
  document.getElementById("accountForm").reset();
  editingId = null;
}

document.getElementById("addAccountBtn").addEventListener("click", () => {
  if (accounts.length >= MAX_ACCOUNTS) {
    toast("Maximum of 3 profiles reached.");
    return;
  }
  openModal();
});

document.getElementById("closeModal").addEventListener("click", closeModal);

document.getElementById("accountModal").addEventListener("click", event => {
  if (event.target.id === "accountModal") closeModal();
});

document.getElementById("accountForm").addEventListener("submit", event => {
  event.preventDefault();

  const name = document.getElementById("profileName").value.trim();
  const username = document.getElementById("robloxUsername").value.trim();
  const note = document.getElementById("profileNote").value.trim();

  if (!/^[A-Za-z0-9_]{3,20}$/.test(username)) {
    toast("Enter a valid Roblox username.");
    return;
  }

  if (editingId) {
    accounts = accounts.map(account =>
      account.id === editingId
        ? { ...account, name, username, note }
        : account
    );
    toast("Profile updated.");
  } else {
    if (accounts.length >= MAX_ACCOUNTS) {
      toast("Maximum of 3 profiles reached.");
      return;
    }

    accounts.unshift({
      id: crypto.randomUUID
        ? crypto.randomUUID()
        : String(Date.now()),
      name,
      username,
      note,
      createdAt: new Date().toISOString()
    });

    toast("Account saved.");
  }

  save();
  closeModal();
  render();
});

function deleteAccount(id) {
  if (!confirm("Delete this saved profile?")) return;

  accounts = accounts.filter(account => account.id !== id);
  save();
  render();
  toast("Profile deleted.");
}

function launchAccount(id) {
  const account = accounts.find(item => item.id === id);
  if (!account) return;

  launches.unshift({
    id: Date.now(),
    name: account.name,
    username: account.username,
    time: new Date().toISOString()
  });

  launches = launches.slice(0, 50);
  save();
  render();

  // Opens Roblox. This does not switch Roblox accounts.
  window.open(ROBLOX_URL, "_blank", "noopener,noreferrer");

  toast("Roblox launch requested.");
}

function accountMarkup(account) {
  const name = escapeHTML(account.name);
  const username = escapeHTML(account.username);
  const note = escapeHTML(account.note || "No personal note");

  return `
    <article class="account-card">
      <div class="account-main">
        <div class="avatar">${name.charAt(0).toUpperCase()}</div>
        <div>
          <h3>${name}</h3>
          <p>@${username}</p>
          <p>${note}</p>
        </div>
      </div>

      <div class="account-actions">
        <button class="small-btn launch" data-action="launch" data-id="${account.id}">LAUNCH ↗</button>
        <button class="small-btn" data-action="edit" data-id="${account.id}">EDIT</button>
        <button class="small-btn delete" data-action="delete" data-id="${account.id}">DELETE</button>
      </div>
    </article>
  `;
}

function renderAccounts() {
  const query = document.getElementById("accountSearch").value
    .trim()
    .toLowerCase();

  const filtered = accounts.filter(account =>
    `${account.name} ${account.username}`.toLowerCase().includes(query)
  );

  const html = filtered.length
    ? filtered.map(accountMarkup).join("")
    : `<div class="empty-state">NO MATCHING ACCOUNTS FOUND.</div>`;

  document.getElementById("accountsList").innerHTML = html;

  document.getElementById("recentAccounts").innerHTML = accounts.length
    ? accounts.slice(0, 3).map(accountMarkup).join("")
    : `<div class="empty-state">NO ACCOUNTS ADDED YET.</div>`;
}

function renderSessions() {
  const list = document.getElementById("sessionList");

  list.innerHTML = launches.length
    ? launches.map(item => `
      <div class="session-entry">
        <div>
          <strong>${escapeHTML(item.name)}</strong><br>
          <small>@${escapeHTML(item.username)}</small>
        </div>
        <small>${new Date(item.time).toLocaleString()}</small>
      </div>
    `).join("")
    : `<div class="empty-state">NO LAUNCH ACTIVITY YET.</div>`;
}

function renderDashboard() {
  document.getElementById("accountCount").textContent =
    String(accounts.length).padStart(2, "0");

  document.getElementById("launchCount").textContent =
    String(launches.length).padStart(2, "0");

  document.getElementById("dateLabel").textContent =
    new Date().toLocaleDateString(undefined, {
      day: "2-digit",
      month: "short",
      year: "numeric"
    }).toUpperCase();
}

function render() {
  renderDashboard();
  renderAccounts();
  renderSessions();
}

document.addEventListener("click", event => {
  const button = event.target.closest("[data-action]");
  if (!button) return;

  const id = button.dataset.id;
  const action = button.dataset.action;
  const account = accounts.find(item => item.id === id);

  if (action === "launch") launchAccount(id);
  if (action === "edit" && account) openModal(account);
  if (action === "delete") deleteAccount(id);
});

document.getElementById("accountSearch").addEventListener("input", renderAccounts);

document.getElementById("resetBtn").addEventListener("click", () => {
  if (!confirm("Permanently delete all saved profiles and launch history from this browser?")) return;

  accounts = [];
  launches = [];
  save();
  render();
  toast("Local data reset.");
});

render();
