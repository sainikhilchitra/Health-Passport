const QRCode = require("qrcode");
const db = require("../firebase");

const doctorsRef = db.collection("doctors");
const countersRef = db.collection("counters");

// ✅ Register Doctor
exports.registerDoctor = async (req, res) => {
  try {
    const { name, phone, specialization } = req.body;

    if (!name || !phone || !specialization) {
      return res.status(400).json({ error: "All fields are required" });
    }

    // 🔹 Counter logic for sequential doctorId
    const counterDoc = countersRef.doc("doctors");
    const counterSnapshot = await counterDoc.get();

    let newDoctorId;
    if (!counterSnapshot.exists) {
      newDoctorId = 1;
      await counterDoc.set({ count: 1 });
    } else {
      const current = counterSnapshot.data().count || 0;
      newDoctorId = current + 1;
      await counterDoc.update({ count: newDoctorId });
    }

    const doctorId = `doc${newDoctorId}`;

    // 🔹 Create doctor doc in Firestore
    await doctorsRef.doc(doctorId).set({
      doctorId,
      name,
      phone,
      specialization,
    });

    // 🔹 Generate QR (doctorId|name|phone)
    const qrData = `${doctorId}|${name}|${phone}`;
    const qrCode = await QRCode.toDataURL(qrData);

    res.json({ doctorId, qrCode, doctor: { doctorId, name, phone, specialization } });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Doctor registration failed" });
  }
};

// ✅ Doctor Login
exports.doctorLogin = async (req, res) => {
  try {
    const { qrData } = req.body;
    if (!qrData) return res.status(400).json({ error: "QR data required" });

    const [doctorId] = qrData.split("|");

    const doctorDoc = await doctorsRef.doc(doctorId).get();
    if (!doctorDoc.exists) {
      return res.status(404).json({ error: "Doctor not found" });
    }

    const doctor = doctorDoc.data();

    res.json({ doctorId: doctor.doctorId, doctorDetails: doctor });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Doctor login failed" });
  }
};
