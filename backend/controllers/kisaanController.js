const { jobs, laborers } = require("../data/store");

// ── JOBS ──────────────────────────────────────────────────────

// GET /api/jobs
const getJobs = (req, res) => {
  const today = new Date().toISOString().split("T")[0];
  const active = jobs.filter((j) => j.date >= today);
  res.json({ success: true, data: active });
};

// POST /api/jobs
const postJob = (req, res) => {
  const { farmerName, farmerPhone, location, workType, workersNeeded, date, wage, details } = req.body;
  if (!farmerName || !farmerPhone || !location || !workType || !workersNeeded || !date || !wage) {
    return res.status(400).json({ success: false, message: "All required fields must be filled" });
  }
  const job = { id: Date.now(), farmerName, farmerPhone, location, workType, workersNeeded, date, wage, details: details || "", postedAt: new Date().toISOString() };
  jobs.push(job);
  res.status(201).json({ success: true, message: "Job posted", data: job });
};

// ── LABORERS ──────────────────────────────────────────────────

// GET /api/laborers
const getLaborers = (req, res) => {
  const today = new Date().toISOString().split("T")[0];
  const available = laborers.filter((l) => l.date === today);
  res.json({ success: true, data: available });
};

// POST /api/laborers
const registerLaborer = (req, res) => {
  const { name, phone, location, skills, date, wage } = req.body;
  if (!name || !phone || !location || !skills || !date || !wage) {
    return res.status(400).json({ success: false, message: "All required fields must be filled" });
  }
  if (!Array.isArray(skills) || skills.length === 0) {
    return res.status(400).json({ success: false, message: "Select at least one skill" });
  }
  const laborer = { id: Date.now(), name, phone, location, skills, date, wage, registeredAt: new Date().toISOString() };
  laborers.push(laborer);
  res.status(201).json({ success: true, message: "Laborer registered", data: laborer });
};

// ── STATS ─────────────────────────────────────────────────────

// GET /api/stats
const getStats = (req, res) => {
  const totalFarmers = new Set(jobs.map((j) => j.farmerPhone)).size;
  res.json({
    success: true,
    data: {
      totalFarmers,
      totalLaborers: laborers.length,
      totalJobs: jobs.length,
    },
  });
};

module.exports = { getJobs, postJob, getLaborers, registerLaborer, getStats };
