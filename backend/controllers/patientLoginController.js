const db = require("../firebase");

// ✅ Patient Login using QR
const patientLogin = async (req, res) => {
  try {
    const { qrData } = req.body; // QR data: "pat1|Name|Phone"

    if (!qrData) {
      return res.status(400).json({ error: "QR data is required" });
    }

    // Extract patientId from QR string
    const [patientId] = qrData.split("|");

    const patientDoc = await db.collection("patients").doc(patientId).get();
    if (!patientDoc.exists) {
      return res.status(404).json({ error: "Patient not found" });
    }

    res.status(200).json({
      message: "Login successful",
      patientId,
      patientDetails: patientDoc.data().personalDetails
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

module.exports = { patientLogin };