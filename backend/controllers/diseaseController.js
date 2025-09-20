const db = require("../firebase");
const diseasesRef = db.collection("diseases");

// Add diseases
const addDiseases = async (req, res) => {
  try {
    const { patientId, diseases } = req.body;

    if (!patientId || !Array.isArray(diseases) || diseases.length === 0) {
      return res.status(400).json({ error: "patientId and diseases array are required" });
    }

    const diseaseDocRef = diseasesRef.doc(patientId);
    const existingDoc = await diseaseDocRef.get();

    let existingDiseases = [];
    if (existingDoc.exists) {
      existingDiseases = existingDoc.data().diseases || [];
    }

    // ✅ Normalize input (string OR object)
    const newDiseases = diseases.map((d) =>
      typeof d === "string"
        ? { name: d, chronic: true, diagnosedAt: new Date().toISOString() }
        : {
            name: d.name,
            chronic: d.chronic ?? true,
            diagnosedAt: d.diagnosedAt || new Date().toISOString(),
            notes: d.notes || "",
          }
    );

    const updatedDiseases = [...existingDiseases, ...newDiseases];

    await diseaseDocRef.set({ diseases: updatedDiseases });

    res.status(200).json({ message: "Diseases updated", diseases: updatedDiseases });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Get diseases
const getDiseases = async (req, res) => {
  try {
    const { patientId } = req.params;

    if (!patientId) {
      return res.status(400).json({ error: "patientId is required" });
    }

    const diseaseDocRef = diseasesRef.doc(patientId);
    const doc = await diseaseDocRef.get();

    if (!doc.exists) {
      return res.status(200).json({ diseases: [] });
    }

    const data = doc.data();
    // ✅ Always return an array of flat disease objects
    const diseases = Array.isArray(data.diseases) ? data.diseases : [];

    res.status(200).json({ diseases });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

module.exports = { addDiseases, getDiseases };
