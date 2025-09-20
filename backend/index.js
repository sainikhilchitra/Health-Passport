const express = require("express");
const bodyParser = require("body-parser");
const cors = require("cors");
const path = require("path");
const patientRoutes = require("./routes/patientRoutes");
const diseaseRoutes = require("./routes/diseaseRoutes");
const patientLoginRoutes = require("./routes/patientLoginRoutes");
const doctorRoutes = require("./routes/doctorRoutes");
const doctorHomeRoutes = require("./routes/doctorHomeRoutes");

const app = express();
app.use(cors());
app.use(bodyParser.json());

// Serve frontend build
app.use(express.static(path.join(__dirname, "public"))); // React build goes here

// API routes
app.use("/", patientRoutes);
app.use("/diseases", diseaseRoutes);
app.use("/", patientLoginRoutes);
app.use("/", doctorRoutes); 
app.use("/doctor", doctorHomeRoutes);
// Fallback: serve React index.html for all other routes
app.use((req, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html"));
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));