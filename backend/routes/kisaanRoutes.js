const express = require("express");
const router = express.Router();
const { getJobs, postJob, getLaborers, registerLaborer, getStats } = require("../controllers/kisaanController");

// Public stats
router.get("/stats", getStats);

// Jobs — open (no auth needed so farmers/laborers can use without account)
router.get("/jobs",      getJobs);
router.post("/jobs",     postJob);

// Laborers
router.get("/laborers",  getLaborers);
router.post("/laborers", registerLaborer);

module.exports = router;
