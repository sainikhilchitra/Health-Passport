import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import QrScanner from "qr-scanner";
import QrBarcodeScanner from "react-qr-barcode-scanner";

function DoctorHome() {
  const [qrResult, setQrResult] = useState("");
  const [patient, setPatient] = useState(null);
  const [diseases, setDiseases] = useState([]);
  const [visits, setVisits] = useState([]);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(false);
  const [newVisitData, setNewVisitData] = useState({ hospitalName: "" });
  const [scanMode, setScanMode] = useState(false);
  const [searchId, setSearchId] = useState("");
  const [newDiseases, setNewDiseases] = useState("");
  const [activeTab, setActiveTab] = useState("search");
  const [editingVisit, setEditingVisit] = useState(null);
  const [visitUpdates, setVisitUpdates] = useState({});
  const navigate = useNavigate();
  const doctorSession = JSON.parse(localStorage.getItem("doctorSession"));

  const updateDiseases = async () => {
    if (!newDiseases) return alert("Enter diseases, comma separated");

    const diseasesArray = newDiseases.split(",").map(d => d.trim()).filter(Boolean);
    if (diseasesArray.length === 0) return alert("No valid diseases entered");

    try {
      const res = await fetch("https://health-1-0.onrender.com/diseases", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ patientId: qrResult, diseases: diseasesArray }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to update diseases");

      alert("Diseases updated successfully");
      setDiseases(data.diseases);
      setNewDiseases("");
    } catch (err) {
      alert(err.message);
    }
  };

  const fetchPatientData = async (patientId) => {
    if (!patientId) return;
    setLoading(true);
    try {
      const diseaseRes = await fetch(`https://health-1-0.onrender.com/diseases/${patientId}`);
      const diseaseData = await diseaseRes.json();
      const visitRes = await fetch(`https://health-1-0.onrender.com/doctor/visits/${patientId}`);
      const visitData = await visitRes.json();

      setPatient({ patientId });
      setDiseases(diseaseData.diseases || []);
      setVisits(visitData.visits || []);
    } catch (err) {
      alert(err.message);
    } finally {
      setLoading(false);
    }
  };

  const fetchDoctorHistory = async () => {
    try {
      const res = await fetch(`https://health-1-0.onrender.com/doctor/history/${doctorSession.doctorId}`);
      const data = await res.json();
      setHistory(data.history || []);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchDoctorHistory();
  }, []);

  const startVisit = async () => {
    if (!newVisitData.hospitalName) return alert("Enter hospital name");
    try {
      const res = await fetch("https://health-1-0.onrender.com/doctor/visit/start", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          patientId: qrResult,
          doctorId: doctorSession.doctorId,
          hospitalName: newVisitData.hospitalName,
        }),
      });
      const data = await res.json();
      alert("Visit started: " + data.visit.visitingId);
      fetchPatientData(qrResult);
      fetchDoctorHistory();
    } catch (err) {
      alert(err.message);
    }
  };

  const updateVisit = async (visitId, updates) => {
    try {
      const res = await fetch("https://health-1-0.onrender.com/doctor/visit/update", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ visitingId: visitId, ...updates }),
      });
      const data = await res.json();
      alert(data.message);
      setEditingVisit(null);
      setVisitUpdates({});
      fetchPatientData(qrResult);
      fetchDoctorHistory();
    } catch (err) {
      alert(err.message);
    }
  };

  const handleQRResult = (result) => {
    if (!result) return;
    const patientId = result.split("|")[0];
    setQrResult(patientId);
    fetchPatientData(patientId);
    setScanMode(false);
  };

  const handleLogout = () => {
    localStorage.removeItem("doctorSession");
    navigate("/");
  };

  const formatFirestoreDate = (timestamp) => {
  if (!timestamp) return "N/A";

  // Firestore SDK format
  if (timestamp.seconds) {
    return new Date(timestamp.seconds * 1000).toLocaleString();
  }

  // JSON export format (with _seconds)
  if (timestamp._seconds) {
    return new Date(timestamp._seconds * 1000).toLocaleString();
  }

  // Fallback (if it's already a JS Date or ISO string)
  return new Date(timestamp).toLocaleString();
};

  return (
    <div style={styles.container}>
      <header style={styles.header}>
        <div style={styles.headerContent}>
          <div style={styles.logo}>
            <span style={styles.logoIcon}>⚕️</span>
            <h1 style={styles.logoText}>Health Passport</h1>
          </div>
          <div style={styles.doctorInfo}>
            <span>Doctor Id : {doctorSession?.doctorId}</span>
            <button onClick={handleLogout} style={styles.logoutButton}>
              Logout
            </button>
          </div>
        </div>
      </header>

      <div style={styles.content}>
        <div style={styles.tabContainer}>
          <button 
            style={activeTab === "search" ? {...styles.tabButton, ...styles.activeTab} : styles.tabButton}
            onClick={() => setActiveTab("search")}
          >
            Patient Search
          </button>
          <button 
            style={activeTab === "history" ? {...styles.tabButton, ...styles.activeTab} : styles.tabButton}
            onClick={() => setActiveTab("history")}
          >
            Visit History
          </button>
        </div>

        {activeTab === "search" && (
          <div style={styles.tabContent}>
            <h2 style={styles.sectionTitle}>Patient Search</h2>
            
            {!qrResult && (
              <div style={styles.searchSection}>
                <h3 style={styles.subTitle}>Find Patient</h3>
                <div style={styles.searchOptions}>
                  <button 
                    onClick={() => setScanMode(!scanMode)} 
                    style={styles.scanButton}
                  >
                    {scanMode ? "Hide Scanner" : "Scan QR Code"}
                  </button>
                  
                  <div style={styles.manualSearch}>
                    <input
                      type="text"
                      placeholder="Enter Patient ID"
                      value={searchId}
                      onChange={(e) => setSearchId(e.target.value)}
                      style={styles.input}
                    />
                    <button 
                      onClick={() => { setQrResult(searchId); fetchPatientData(searchId); }}
                      style={styles.primaryButton}
                    >
                      Search
                    </button>
                  </div>
                </div>

                {scanMode && (
                  <div style={styles.scannerContainer}>
                    <div style={styles.scanner}>
                      <QrBarcodeScanner onUpdate={(err, result) => result && handleQRResult(result.text)} />
                    </div>
                    <p style={styles.uploadText}>Or upload QR:</p>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={async (e) => {
                        const file = e.target.files[0];
                        if (!file) return;
                        const result = await QrScanner.scanImage(file, { returnDetailedScanResult: true });
                        handleQRResult(result.data);
                      }}
                      style={styles.fileInput}
                    />
                  </div>
                )}
              </div>
            )}

            {loading && (
              <div style={styles.loadingContainer}>
                <div style={styles.spinner}></div>
                <p>Loading patient data...</p>
              </div>
            )}

            {qrResult && patient && (
              <div style={styles.patientSection}>
                <div style={styles.patientHeader}>
                  <h3 style={styles.patientTitle}>Patient ID: {patient.patientId}</h3>
                  <button 
                    onClick={() => {
                      setQrResult("");
                      setPatient(null);
                      setSearchId("");
                    }} 
                    style={styles.secondaryButton}
                  >
                    Clear
                  </button>
                </div>

                <div style={styles.dataSections}>
                  <div style={styles.dataCard}>
                    <h4 style={styles.cardTitle}>Medical Conditions</h4>
                    {diseases.length > 0 ? (
                      <ul style={styles.diseaseList}>
                        {diseases.map((d, i) => (
                          <li key={i} style={styles.diseaseItem}>
                            {d.name} {d.chronic && <span style={styles.chronicBadge}>(Chronic)</span>}
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p style={styles.noData}>No diseases recorded</p>
                    )}
                    
                    <div style={styles.editDiseases}>
                      <h4 style={styles.cardTitle}>Update Medical Conditions</h4>
                      <input
                        type="text"
                        placeholder="Add diseases (comma separated)"
                        value={newDiseases}
                        onChange={(e) => setNewDiseases(e.target.value)}
                        style={styles.input}
                      />
                      <button onClick={updateDiseases} style={styles.primaryButton}>
                        Update Conditions
                      </button>
                    </div>
                  </div>

                  <div style={styles.dataCard}>
                    <h4 style={styles.cardTitle}>Visit History</h4>
                    {visits.length > 0 ? (
                      <div style={styles.visitsContainer}>
                        {visits.map((v) => (
                          <div key={v.visitingId} style={styles.visitCard}>
                            <div style={styles.visitHeader}>
                              <h5 style={styles.hospitalName}>{v.hospitalName}</h5>
                              <div style={styles.visitMeta}>
                                <span style={styles.visitDate}>{formatFirestoreDate(v.date)}</span>
                                <span style={v.status === 'completed' ? styles.statusCompleted : styles.statusOpen}>
                                  {v.status}
                                </span>
                              </div>
                            </div>
                            
                            <div style={styles.visitDetails}>
                              <p><strong>Visit ID:</strong> {v.visitingId}</p>
                              <p><strong>Diagnosis:</strong> {v.diagnosis || "Not specified"}</p>
                              <p><strong>Medications:</strong> {v.medicines?.join(", ") || "Not specified"}</p>
                              <p><strong>Notes:</strong> {v.description || "Not specified"}</p>
                            </div>

                            {v.status === "open" && (
                              <div style={styles.visitActions}>
                                <button 
                                  onClick={() => setEditingVisit(v.visitingId)} 
                                  style={styles.primaryButton}
                                >
                                  Update Visit
                                </button>
                                <button 
                                  onClick={() => updateVisit(v.visitingId, { status: "completed" })} 
                                  style={styles.secondaryButton}
                                >
                                  Complete Visit
                                </button>
                              </div>
                            )}

                            {editingVisit === v.visitingId && (
                              <div style={styles.editForm}>
                                <h5>Update Visit Details</h5>
                                <input
                                  type="text"
                                  placeholder="Diagnosis"
                                  defaultValue={v.diagnosis}
                                  onChange={(e) => setVisitUpdates({...visitUpdates, diagnosis: e.target.value})}
                                  style={styles.input}
                                />
                                <input
                                  type="text"
                                  placeholder="Medicines (comma separated)"
                                  defaultValue={v.medicines?.join(", ")}
                                  onChange={(e) => setVisitUpdates({...visitUpdates, medicines: e.target.value.split(",")})}
                                  style={styles.input}
                                />
                                <textarea
                                  placeholder="Description"
                                  defaultValue={v.description}
                                  onChange={(e) => setVisitUpdates({...visitUpdates, description: e.target.value})}
                                  style={styles.textarea}
                                />
                                <div style={styles.buttonGroup}>
                                  <button 
                                    onClick={() => updateVisit(v.visitingId, visitUpdates)} 
                                    style={styles.primaryButton}
                                  >
                                    Save Changes
                                  </button>
                                  <button 
                                    onClick={() => setEditingVisit(null)} 
                                    style={styles.secondaryButton}
                                  >
                                    Cancel
                                  </button>
                                </div>
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p style={styles.noData}>No visits recorded</p>
                    )}

                    <div style={styles.newVisitForm}>
                      <h4 style={styles.cardTitle}>Start New Visit</h4>
                      <input
                        type="text"
                        placeholder="Hospital Name"
                        value={newVisitData.hospitalName}
                        onChange={(e) => setNewVisitData({ hospitalName: e.target.value })}
                        style={styles.input}
                      />
                      <button 
                        onClick={startVisit} 
                        style={styles.primaryButton}
                        disabled={!newVisitData.hospitalName}
                      >
                        Start New Visit
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {activeTab === "history" && (
          <div style={styles.tabContent}>
            <h2 style={styles.sectionTitle}>My Patients History</h2>
            
            {history.length > 0 ? (
              <div style={styles.historyContainer}>
                {history.map((h) => (
                  <div key={h.visitingId} style={styles.historyCard}>
                    <div style={styles.historyHeader}>
                      <h4 style={styles.patientName}>{h.patientName} <span style={styles.patientId}></span></h4>
                      <span style={h.status === 'completed' ? styles.statusCompleted : styles.statusOpen}>
                        {h.status}
                      </span>
                    </div>
                    <div style={styles.historyDetails}>
                      <p><strong>Patient Id:</strong> {h.patientId}</p>
                      <p><strong>Hospital:</strong> {h.hospitalName}</p>
                      <p><strong>Date:</strong> {formatFirestoreDate(h.date)}</p>
                      <p><strong>Diagnosis:</strong> {h.diagnosis || "Not specified"}</p>
                      <p><strong>Medications:</strong> {h.medicines?.join(", ") || "Not specified"}</p>
                      <p><strong>Notes:</strong> {h.description || "Not specified"}</p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p style={styles.noData}>No past patients found</p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

const styles = {
  container: {
    minHeight: '100vh',
    background: 'linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%)',
    fontFamily: '"Segoe UI", Tahoma, Geneva, Verdana, sans-serif',
  },
  header: {
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    padding: '15px 0',
    boxShadow: '0 2px 10px rgba(0, 0, 0, 0.1)',
  },
  headerContent: {
    maxWidth: '1200px',
    margin: '0 auto',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '0 20px',
  },
  logo: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
  },
  logoIcon: {
    fontSize: '30px',
  },
  logoText: {
    color: '#2c3e50',
    fontSize: '1.5rem',
    margin: 0,
  },
  doctorInfo: {
    display: 'flex',
    alignItems: 'center',
    gap: '15px',
    color: '#2c3e50',
    fontWeight: '500',
  },
  logoutButton: {
    padding: '8px 16px',
    backgroundColor: '#e74c3c',
    color: 'white',
    border: 'none',
    borderRadius: '5px',
    cursor: 'pointer',
    fontWeight: '600',
  },
  content: {
    maxWidth: '1200px',
    margin: '30px auto',
    padding: '0 20px',
  },
  tabContainer: {
    display: 'flex',
    marginBottom: '30px',
    borderBottomWidth: '2px',
    borderBottomStyle: 'solid',
    borderBottomColor: '#ddd'
  },
  tabButton: {
    padding: '12px 25px',
    backgroundColor: 'transparent',
    border: 'none',
    cursor: 'pointer',
    fontSize: '1rem',
    fontWeight: '600',
    color: '#7f8c8d',
    transition: 'all 0.2s',
  },
  activeTab: {
    color: '#3498db',
    borderBottomWidth: '3px',
    borderBottomStyle: 'solid',
    borderBottomColor: '#3498db',
  },
  tabContent: {
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    borderRadius: '10px',
    padding: '25px',
    boxShadow: '0 5px 15px rgba(0, 0, 0, 0.05)',
  },
  sectionTitle: {
    color: '#2c3e50',
    fontSize: '1.5rem',
    margin: '0 0 25px 0',
    paddingBottom: '15px',
    borderBottomWidth: '2px',
    borderBottomStyle: 'solid',
    borderBottomColor: '#f1f1f1',
  },
  subTitle: {
    color: '#2c3e50',
    fontSize: '1.2rem',
    margin: '0 0 15px 0',
  },
  searchSection: {
    marginBottom: '30px',
  },
  searchOptions: {
    display: 'flex',
    flexDirection: 'column',
    gap: '15px',
    marginBottom: '20px',
  },
  scanButton: {
    padding: '12px 20px',
    backgroundColor: '#3498db',
    color: 'white',
    border: 'none',
    borderRadius: '8px',
    cursor: 'pointer',
    fontWeight: '600',
    fontSize: '16px',
    alignSelf: 'flex-start',
  },
  manualSearch: {
    display: 'flex',
    gap: '10px',
    alignItems: 'center',
  },
  input: {
    padding: '12px 15px',
    borderRadius: '8px',
    borderWidth: '1px',
    borderStyle: 'solid',
    borderColor: '#ddd',
    fontSize: '16px',
    flex: '1',
  },
  textarea: {
    width: '100%',
    padding: '12px 15px',
    borderRadius: '8px',
    borderWidth: '1px',
    borderStyle: 'solid',
    borderColor: '#ddd',
    fontSize: '16px',
    minHeight: '100px',
    resize: 'vertical',
    marginBottom: '15px',
  },
  primaryButton: {
    padding: '12px 20px',
    backgroundColor: '#3498db',
    color: 'white',
    border: 'none',
    borderRadius: '8px',
    cursor: 'pointer',
    fontWeight: '600',
    fontSize: '16px',
  },
  secondaryButton: {
    padding: '12px 20px',
    backgroundColor: '#95a5a6',
    color: 'white',
    border: 'none',
    borderRadius: '8px',
    cursor: 'pointer',
    fontWeight: '600',
    fontSize: '16px',
  },
  scannerContainer: {
    marginTop: '20px',
    padding: '20px',
    backgroundColor: '#f8f9fa',
    borderRadius: '10px',
    borderWidth: '1px',
    borderStyle: 'solid',
    borderColor: '#ddd',
  },
  scanner: {
    width: '100%',
    height: '250px',
    backgroundColor: '#e9ecef',
    borderRadius: '8px',
    overflow: 'hidden',
    marginBottom: '15px',
  },
  uploadText: {
    color: '#7f8c8d',
    margin: '0 0 10px 0',
  },
  fileInput: {
    marginBottom: '15px',
  },
  loadingContainer: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    padding: '40px 0',
    color: '#7f8c8d',
  },
  spinner: {
    borderWidth: '4px',
    borderStyle: 'solid',
    borderColor: 'rgba(0, 0, 0, 0.1)',
    borderLeftColor: '#3498db',
    borderRadius: '50%',
    width: '40px',
    height: '40px',
    animation: 'spin 1s linear infinite',
    marginBottom: '15px',
  },
  patientSection: {
    marginTop: '20px',
  },
  patientHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '25px',
    paddingBottom: '15px',
    borderBottomWidth: '2px',
    borderBottomStyle: 'solid',
    borderBottomColor: '#f1f1f1',
  },
  patientTitle: {
    color: '#2c3e50',
    margin: 0,
    fontSize: '1.3rem',
  },
  dataSections: {
    display: 'flex',
    flexDirection: 'column',
    gap: '25px',
  },
  dataCard: {
    backgroundColor: 'white',
    borderRadius: '10px',
    padding: '20px',
    boxShadow: '0 3px 10px rgba(0, 0, 0, 0.05)',
  },
  cardTitle: {
    color: '#2c3e50',
    margin: '0 0 15px 0',
    fontSize: '1.1rem',
  },
  diseaseList: {
    margin: '0 0 20px 0',
    padding: '0',
    listStyle: 'none',
  },
  diseaseItem: {
    padding: '10px 15px',
    backgroundColor: '#f8f9fa',
    borderRadius: '6px',
    marginBottom: '8px',
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
  },
  chronicBadge: {
    backgroundColor: '#ffeaa7',
    color: '#d35400',
    padding: '4px 8px',
    borderRadius: '12px',
    fontSize: '0.7rem',
    fontWeight: '600',
  },
  editDiseases: {
    marginTop: '20px',
    padding: '20px',
    backgroundColor: '#f8f9fa',
    borderRadius: '8px',
    borderWidth: '1px',
    borderStyle: 'solid',
    borderColor: '#e9ecef',
  },
  visitsContainer: {
    display: 'flex',
    flexDirection: 'column',
    gap: '15px',
  },
  visitCard: {
    backgroundColor: '#f8f9fa',
    borderRadius: '8px',
    padding: '15px',
  },
  visitHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '15px',
    flexWrap: 'wrap',
    gap: '10px',
  },
  hospitalName: {
    color: '#2c3e50',
    margin: 0,
  },
  visitMeta: {
    display: 'flex',
    alignItems: 'center',
    gap: '15px',
  },
  visitDate: {
    color: '#7f8c8d',
    fontSize: '0.9rem',
  },
  statusCompleted: {
    backgroundColor: '#2ecc71',
    color: 'white',
    padding: '4px 10px',
    borderRadius: '12px',
    fontSize: '0.8rem',
    fontWeight: '600',
  },
  statusOpen: {
    backgroundColor: '#f39c12',
    color: 'white',
    padding: '4px 10px',
    borderRadius: '12px',
    fontSize: '0.8rem',
    fontWeight: '600',
  },
  visitDetails: {
    marginBottom: '15px',
  },
  visitActions: {
    display: 'flex',
    gap: '10px',
  },
  editForm: {
    marginTop: '15px',
    padding: '15px',
    backgroundColor: 'white',
    borderRadius: '8px',
    borderWidth: '1px',
    borderStyle: 'solid',
    borderColor: '#ddd',
  },
  buttonGroup: {
    display: 'flex',
    gap: '10px',
  },
  newVisitForm: {
    marginTop: '25px',
    padding: '20px',
    backgroundColor: '#f8f9fa',
    borderRadius: '8px',
    borderWidth: '1px',
    borderStyle: 'solid',
    borderColor: '#e9ecef',
  },
  historyContainer: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(350px, 1fr))',
    gap: '20px',
  },
  historyCard: {
    backgroundColor: 'white',
    borderRadius: '8px',
    padding: '20px',
    boxShadow: '0 3px 10px rgba(0, 0, 0, 0.08)',
  },
  historyHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '15px',
    flexWrap: 'wrap',
    gap: '10px',
  },
  patientName: {
    color: '#2c3e50',
    margin: 0,
  },
  patientId: {
    color: '#7f8c8d',
    fontSize: '0.9rem',
    fontWeight: 'normal',
  },
  historyDetails: {
    color: '#2c3e50',
  },
  noData: {
    textAlign: 'center',
    color: '#7f8c8d',
    fontStyle: 'italic',
    padding: '30px 0',
  },
};

export default DoctorHome;