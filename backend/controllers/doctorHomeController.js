const db = require("../firebase");

const visitingsRef = db.collection("visitings");
const countersRef = db.collection("counters");

// ✅ Start a Visit
exports.startVisit = async (req, res) => {
  try {
    const { patientId, doctorId, hospitalName } = req.body;
    if (!patientId || !doctorId || !hospitalName) {
      return res.status(400).json({ error: "patientId, doctorId, hospitalName required" });
    }

    // 🔹 Counter for visitingId
    const counterDoc = countersRef.doc("visitings");
    const counterSnapshot = await counterDoc.get();

    let newVisitingId;
    if (!counterSnapshot.exists) {
      newVisitingId = 1;
      await counterDoc.set({ count: 1 });
    } else {
      const current = counterSnapshot.data().count || 0;
      newVisitingId = current + 1;
      await counterDoc.update({ count: newVisitingId });
    }

    const visitingId = `vis${newVisitingId}`;

    const visitData = {
      visitingId,
      patientId,
      doctorId,
      hospitalName,
      date: new Date(),
      diagnosis: "",
      tests: [],
      medicines: [],
      description: "",
      status: "open"
    };

    await visitingsRef.doc(visitingId).set(visitData);

    res.json({ message: "Visit started", visit: visitData });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to start visit" });
  }
};

// ✅ Update Visit (only if open)
exports.updateVisit = async (req, res) => {
  try {
    const { visitingId, diagnosis, tests, medicines, description, status } = req.body;
    if (!visitingId) return res.status(400).json({ error: "visitingId required" });

    const visitRef = visitingsRef.doc(visitingId);
    const visitDoc = await visitRef.get();

    if (!visitDoc.exists) return res.status(404).json({ error: "Visit not found" });

    if (visitDoc.data().status === "closed") {
      return res.status(400).json({ error: "Visit already closed" });
    }

    await visitRef.update({
      ...(diagnosis && { diagnosis }),
      ...(tests && { tests }),
      ...(medicines && { medicines }),
      ...(description && { description }),
      ...(status && { status })
    });

    res.json({ message: "Visit updated" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to update visit" });
  }
};

// ✅ Fetch Patient's Visits
exports.getPatientVisits = async (req, res) => {
  try {
    const { patientId } = req.params;
    const snapshot = await visitingsRef.where("patientId", "==", patientId).get();

    if (snapshot.empty) return res.json({ visits: [] });

    const visits = snapshot.docs.map(doc => doc.data());
    res.json({ visits });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to fetch visits" });
  }
};
exports.getDoctorHistory = async (req, res) => {
  const { doctorId } = req.params;
  try {
    const visitsSnap = await db.collection("visitings").where("doctorId", "==", doctorId).get();
    const history = visitsSnap.docs.map((doc) => doc.data());
    res.json({ history });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};