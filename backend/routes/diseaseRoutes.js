const express = require("express");
const { addDiseases } = require("../controllers/diseaseController");
const router = express.Router();

router.post("/", addDiseases);

module.exports = router;