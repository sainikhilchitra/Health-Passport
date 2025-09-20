const express = require("express");
const { createPatient,getPatientDiseases } = require("../controllers/patientController");
const router = express.Router();

router.post("/register-patient", createPatient);
router.get("/diseases/:patientId", getPatientDiseases);
module.exports = router;