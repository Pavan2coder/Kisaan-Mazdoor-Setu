// ── Config ────────────────────────────────────────────────────
const API_BASE = "http://localhost:5000/api";

// ── Language ──────────────────────────────────────────────────
let currentLanguage = "en";

const translations = {
  en: { plowing: "Plowing", sowing: "Sowing", weeding: "Weeding", harvesting: "Harvesting", irrigation: "Irrigation", other: "Other" },
  te: { plowing: "దున్నుట", sowing: "విత్తనాలు వేయుట", weeding: "కలుపు తీయుట", harvesting: "కోత", irrigation: "నీటిపారుదల", other: "ఇతర" },
};

function toggleLanguage() {
  currentLanguage = currentLanguage === "en" ? "te" : "en";
  updateLanguage();
}

function updateLanguage() {
  document.querySelectorAll("[data-en][data-te]").forEach((el) => {
    const text = el.getAttribute(`data-${currentLanguage}`);
    if (el.tagName === "INPUT" || el.tagName === "TEXTAREA") el.placeholder = text;
    else el.textContent = text;
  });
  document.getElementById("lang-btn-text").textContent = currentLanguage === "en" ? "తెలుగు" : "English";
  displayLaborers();
  displayJobs();
}

// ── API helpers ───────────────────────────────────────────────
async function apiFetch(path, options = {}) {
  const token = sessionStorage.getItem("token");
  const headers = { "Content-Type": "application/json", ...(token ? { Authorization: `Bearer ${token}` } : {}), ...options.headers };
  const res = await fetch(`${API_BASE}${path}`, { ...options, headers });
  return res.json();
}

// ── Auth ──────────────────────────────────────────────────────
async function farmerLogin(event) {
  event.preventDefault();
  const phone = document.getElementById("farmer-login-phone").value;
  const name  = document.getElementById("farmer-login-name").value;
  const errorEl = document.getElementById("farmer-phone-error");

  if (!/^\d{10}$/.test(phone)) {
    errorEl.textContent = currentLanguage === "en"
      ? "Please enter a valid 10-digit phone number."
      : "దయచేసి చెల్లుబాటు అయ్యే 10-అంకెల ఫోన్ నంబర్‌ను నమోదు చేయండి.";
    document.getElementById("farmer-login-phone").focus();
    return;
  }
  errorEl.textContent = "";

  // Use phone as email for backend (no email field in UI)
  const email    = `${phone}@kisaan.app`;
  const password = phone; // phone doubles as password for simplicity

  // Try login first, signup if not found
  let data = await apiFetch("/auth/login", { method: "POST", body: JSON.stringify({ email, password }) });
  if (!data.success) {
    data = await apiFetch("/auth/signup", { method: "POST", body: JSON.stringify({ name, email, password }) });
  }

  if (!data.token) return alert(data.message || "Login failed");

  sessionStorage.setItem("token", data.token);
  sessionStorage.setItem("currentUser", JSON.stringify({ type: "farmer", name, phone }));

  document.getElementById("farmer-name").value  = name;
  document.getElementById("farmer-phone").value = phone;
  showSection("farmer");
}

async function laborerLogin(event) {
  event.preventDefault();
  const phone = document.getElementById("laborer-login-phone").value;
  const name  = document.getElementById("laborer-login-name").value;
  const errorEl = document.getElementById("laborer-phone-error");

  if (!/^\d{10}$/.test(phone)) {
    errorEl.textContent = currentLanguage === "en"
      ? "Please enter a valid 10-digit phone number."
      : "దయచేసి చెల్లుబాటు అయ్యే 10-అంకెల ఫోన్ నంబర్‌ను నమోదు చేయండి.";
    document.getElementById("laborer-login-phone").focus();
    return;
  }
  errorEl.textContent = "";

  const email    = `${phone}@kisaan.app`;
  const password = phone;

  let data = await apiFetch("/auth/login", { method: "POST", body: JSON.stringify({ email, password }) });
  if (!data.success) {
    data = await apiFetch("/auth/signup", { method: "POST", body: JSON.stringify({ name, email, password }) });
  }

  if (!data.token) return alert(data.message || "Login failed");

  sessionStorage.setItem("token", data.token);
  sessionStorage.setItem("currentUser", JSON.stringify({ type: "laborer", name, phone }));

  document.getElementById("laborer-name").value  = name;
  document.getElementById("laborer-phone").value = phone;
  showSection("laborer");
}

// ── Navigation ────────────────────────────────────────────────
function showSection(section) {
  document.querySelectorAll(".main-section").forEach((s) => s.classList.add("hidden"));
  if (section === "farmer-login")  document.getElementById("farmer-login").classList.remove("hidden");
  else if (section === "laborer-login") document.getElementById("laborer-login").classList.remove("hidden");
  else if (section === "farmer")   { document.getElementById("farmer-section").classList.remove("hidden"); displayLaborers(); }
  else if (section === "laborer")  { document.getElementById("laborer-section").classList.remove("hidden"); displayJobs(); }
}

// ── Jobs ──────────────────────────────────────────────────────
async function postJob(event) {
  event.preventDefault();
  const body = {
    farmerName:    document.getElementById("farmer-name").value,
    farmerPhone:   document.getElementById("farmer-phone").value,
    location:      document.getElementById("job-location").value,
    workType:      document.getElementById("work-type").value,
    workersNeeded: document.getElementById("workers-needed").value,
    date:          document.getElementById("work-date").value,
    wage:          document.getElementById("daily-wage").value,
    details:       document.getElementById("job-details").value,
  };

  const data = await apiFetch("/jobs", { method: "POST", body: JSON.stringify(body) });
  if (!data.success) return alert(data.message || "Failed to post job");

  showSuccessMessage("farmer-section", currentLanguage === "en" ? "Job posted successfully!" : "ఉద్యోగం విజయవంతంగా పోస్ట్ చేయబడింది!");
  document.getElementById("job-form").reset();
  displayJobs();
}

async function displayJobs() {
  const container = document.getElementById("available-jobs");
  const data = await apiFetch("/jobs");
  if (!data.success || data.data.length === 0) {
    container.innerHTML = `<p class="empty-state">${currentLanguage === "en" ? "No jobs posted yet. Check back later." : "ఇంకా ఉద్యోగాలు పోస్ట్ చేయలేదు."}</p>`;
    return;
  }
  container.innerHTML = data.data.map((job) => jobCard(job)).join("");
}

function jobCard(job) {
  return `
    <div class="job-card">
      <h4>${translations[currentLanguage][job.workType] || job.workType}</h4>
      <div class="job-info">
        <div class="info-item"><span class="info-label">${currentLanguage === "en" ? "Farmer:" : "రైతు:"}</span><span class="info-value">${job.farmerName}</span></div>
        <div class="info-item"><span class="info-label">${currentLanguage === "en" ? "Location:" : "స్థానం:"}</span><span class="info-value">${job.location}</span></div>
        <div class="info-item"><span class="info-label">${currentLanguage === "en" ? "Workers Needed:" : "అవసరమైన కార్మికులు:"}</span><span class="info-value">${job.workersNeeded}</span></div>
        <div class="info-item"><span class="info-label">${currentLanguage === "en" ? "Date:" : "తేదీ:"}</span><span class="info-value">${formatDate(job.date)}</span></div>
        <div class="info-item"><span class="info-label">${currentLanguage === "en" ? "Daily Wage:" : "రోజువారీ వేతనం:"}</span><span class="info-value">₹${job.wage}</span></div>
      </div>
      ${job.details ? `<p style="margin-top:0.5rem;color:var(--text-light)"><strong>${currentLanguage === "en" ? "Details:" : "వివరాలు:"}</strong> ${job.details}</p>` : ""}
      <button class="contact-btn" onclick="contactPerson('${job.farmerPhone}','${job.farmerName}')">
        📞 ${currentLanguage === "en" ? "Contact Farmer" : "రైతును సంప్రదించండి"}: ${job.farmerPhone}
      </button>
    </div>`;
}

// ── Laborers ──────────────────────────────────────────────────
async function registerLaborer(event) {
  event.preventDefault();
  const skills = Array.from(document.querySelectorAll("#laborer-form input[type='checkbox']:checked")).map((cb) => cb.value);
  if (skills.length === 0) return alert(currentLanguage === "en" ? "Please select at least one skill!" : "దయచేసి కనీసం ఒక నైపుణ్యాన్ని ఎంచుకోండి!");

  const body = {
    name:     document.getElementById("laborer-name").value,
    phone:    document.getElementById("laborer-phone").value,
    location: document.getElementById("laborer-location").value,
    skills,
    date:     document.getElementById("available-date").value,
    wage:     document.getElementById("expected-wage").value,
  };

  const data = await apiFetch("/laborers", { method: "POST", body: JSON.stringify(body) });
  if (!data.success) return alert(data.message || "Registration failed");

  showSuccessMessage("laborer-section", currentLanguage === "en" ? "Registration successful!" : "నమోదు విజయవంతమైంది!");
  document.getElementById("laborer-form").reset();
  displayLaborers();
}

async function displayLaborers() {
  const container = document.getElementById("available-laborers");
  const data = await apiFetch("/laborers");
  if (!data.success || data.data.length === 0) {
    container.innerHTML = `<p class="empty-state">${currentLanguage === "en" ? "No laborers available yet. Check back later." : "ఇంకా కార్మికులు అందుబాటులో లేరు."}</p>`;
    return;
  }
  container.innerHTML = data.data.map((l) => laborerCard(l)).join("");
}

function laborerCard(l) {
  return `
    <div class="laborer-card">
      <h4>${l.name}</h4>
      <div class="laborer-info">
        <div class="info-item"><span class="info-label">${currentLanguage === "en" ? "Location:" : "స్థానం:"}</span><span class="info-value">${l.location}</span></div>
        <div class="info-item"><span class="info-label">${currentLanguage === "en" ? "Skills:" : "నైపుణ్యాలు:"}</span><span class="info-value">${l.skills.map((s) => translations[currentLanguage][s] || s).join(", ")}</span></div>
        <div class="info-item"><span class="info-label">${currentLanguage === "en" ? "Expected Wage:" : "ఆశించిన వేతనం:"}</span><span class="info-value">₹${l.wage}</span></div>
      </div>
      <button class="contact-btn" onclick="contactPerson('${l.phone}','${l.name}')">
        📞 ${currentLanguage === "en" ? "Contact" : "సంప్రదించండి"}: ${l.phone}
      </button>
    </div>`;
}

// ── Stats ─────────────────────────────────────────────────────
async function updateStats() {
  const data = await apiFetch("/stats");
  if (!data.success) return;
  const { totalFarmers, totalLaborers, totalJobs } = data.data;
  document.getElementById("total-farmers").textContent    = totalFarmers;
  document.getElementById("total-laborers").textContent   = totalLaborers;
  document.getElementById("total-jobs").textContent       = totalJobs;
  document.getElementById("total-connections").textContent = parseInt(sessionStorage.getItem("connections") || "0");
}

function showStatsModal() {
  document.getElementById("stats-modal").classList.remove("hidden");
  updateStats();
  animateNumbers();
}

function closeStatsModal() {
  document.getElementById("stats-modal").classList.add("hidden");
}

function animateNumbers() {
  document.querySelectorAll(".stat-number").forEach((num) => {
    const target = parseInt(num.textContent) || 0;
    let current = 0;
    const inc = target / 50;
    const t = setInterval(() => {
      current += inc;
      if (current >= target) { num.textContent = target; clearInterval(t); }
      else num.textContent = Math.floor(current);
    }, 20);
  });
}

// ── Filter ────────────────────────────────────────────────────
async function filterLaborers() {
  const search = document.getElementById("laborer-search").value.toLowerCase();
  const skill  = document.getElementById("skill-filter").value;
  const data   = await apiFetch("/laborers");
  if (!data.success) return;
  let filtered = data.data;
  if (search) filtered = filtered.filter((l) => l.name.toLowerCase().includes(search) || l.location.toLowerCase().includes(search));
  if (skill)  filtered = filtered.filter((l) => l.skills.includes(skill));
  const container = document.getElementById("available-laborers");
  container.innerHTML = filtered.length ? filtered.map(laborerCard).join("") : `<p class="empty-state">${currentLanguage === "en" ? "No laborers found." : "కార్మికులు కనుగొనబడలేదు."}</p>`;
}

async function filterJobs() {
  const search = document.getElementById("job-search").value.toLowerCase();
  const work   = document.getElementById("work-filter").value;
  const data   = await apiFetch("/jobs");
  if (!data.success) return;
  let filtered = data.data;
  if (search) filtered = filtered.filter((j) => j.location.toLowerCase().includes(search) || j.workType.toLowerCase().includes(search));
  if (work)   filtered = filtered.filter((j) => j.workType === work);
  const container = document.getElementById("available-jobs");
  container.innerHTML = filtered.length ? filtered.map(jobCard).join("") : `<p class="empty-state">${currentLanguage === "en" ? "No jobs found." : "ఉద్యోగాలు కనుగొనబడలేదు."}</p>`;
}

// ── Utilities ─────────────────────────────────────────────────
function contactPerson(phone, name) {
  let c = parseInt(sessionStorage.getItem("connections") || "0") + 1;
  sessionStorage.setItem("connections", c);
  showNotification(`📞 Connecting with ${name}...`, `📞 ${name}తో కనెక్ట్ అవుతోంది...`);
  setTimeout(() => { window.location.href = `tel:${phone}`; }, 500);
}

function showSuccessMessage(sectionId, message) {
  const div = document.createElement("div");
  div.className = "success-message";
  div.textContent = message;
  const section = document.getElementById(sectionId);
  section.insertBefore(div, section.firstChild);
  setTimeout(() => div.remove(), 5000);
}

function showNotification(msgEn, msgTe) {
  const toast = document.createElement("div");
  toast.className = "notification-toast";
  toast.innerHTML = `<span class="toast-icon">✨</span><span>${currentLanguage === "en" ? msgEn : msgTe}</span>`;
  document.body.appendChild(toast);
  setTimeout(() => { toast.style.animation = "toastSlideIn 0.5s ease reverse"; setTimeout(() => toast.remove(), 500); }, 3000);
}

function formatDate(dateString) {
  const d = new Date(dateString);
  return `${d.getDate()}/${d.getMonth() + 1}/${d.getFullYear()}`;
}

// ── Init ──────────────────────────────────────────────────────
document.addEventListener("DOMContentLoaded", () => {
  setTimeout(() => document.getElementById("loading-screen").classList.add("hidden"), 2000);

  const today = new Date().toISOString().split("T")[0];
  document.querySelectorAll("input[type='date']").forEach((input) => {
    input.setAttribute("min", today);
    if (!input.value) input.value = today;
  });

  document.getElementById("stats-badge").addEventListener("click", showStatsModal);

  setTimeout(() => showNotification("🎉 Welcome to Kisaan Mazdoor Setu!", "స్వాగతం!"), 2500);
});
