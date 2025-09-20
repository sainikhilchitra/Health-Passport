const db = require("../firebase");
const QRCode = require("qrcode");

const patientsRef = db.collection("patients");
const countersRef = db.collection("counters").doc("patients");
const diseasesRef = db.collection("diseases");

const createPatient = async (req, res) => {
  try {
    const { name, gender, phone, bloodGroup } = req.body;

    if (!name || !gender || !phone || !bloodGroup) {
      return res.status(400).json({ error: "All fields are required" });
    }

    let newPatientId = "";
    let qrUrl = "";

    await db.runTransaction(async (t) => {
      const counterDoc = await t.get(countersRef);
      const lastId = counterDoc.exists ? counterDoc.data().lastId : 0;
      newPatientId = `pat${lastId + 1}`;

      // Generate QR
      const qrData = `${newPatientId}|${name}|${phone}`;
      qrUrl = await QRCode.toDataURL(qrData);

      const patientData = {
        personalDetails: { name, gender, phone, bloodGroup },
        qrUrl,
        diseases: [],
        createdAt: new Date(),
        updatedAt: new Date()
      };

      t.set(patientsRef.doc(newPatientId), patientData);
      t.set(countersRef, { lastId: lastId + 1 });
    });

    res.status(201).json({
      message: "Patient created",
      patientId: newPatientId,
      qrUrl
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
const getPatientDiseases = async (req, res) => {
  try {
    const { patientId } = req.params;
    if (!patientId) return res.status(400).json({ error: "Patient ID required" });

    const doc = await diseasesRef.doc(patientId).get();
    if (!doc.exists) {
      return res.status(404).json({ diseases: [] }); // no diseases recorded yet
    }

    res.json({ diseases: doc.data().diseases || [] });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to fetch diseases" });
  }
}
module.exports = { createPatient ,getPatientDiseases};