const express = require("express");
const router = express.Router();
const { startVisit, updateVisit, getPatientVisits,getDoctorHistory } = require("../controllers/doctorHomeController");

router.post("/visit/start", startVisit);
router.post("/visit/update", updateVisit);
router.get("/visits/:patientId", getPatientVisits);
router.get("/history/:doctorId", getDoctorHistory)
module.exports = router;