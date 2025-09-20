const express = require("express");
const router = express.Router();
const { registerDoctor, doctorLogin } = require("../controllers/doctorController");


router.post("/doctor-register", registerDoctor);
router.post("/doctor-login", doctorLogin);

module.exports = router;