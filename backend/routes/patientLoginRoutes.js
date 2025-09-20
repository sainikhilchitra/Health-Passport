const express = require("express");
const { patientLogin } = require("../controllers/patientLoginController");
const router = express.Router();

// ✅ POST: actual login with QR
router.post("/patient-login", patientLogin);

// ✅ GET: simple check (useful in browser or for health check)
router.get("/", (req, res) => {
  res.json({ message: "Patient login endpoint is live. Use POST with QR data." });
});

module.exports = router;