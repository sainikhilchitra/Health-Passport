import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
function Home() {
  const [patientSession, setPatientSession] = useState(null);
  const [diseases, setDiseases] = useState([]);
  const [visitings, setVisitings] = useState([]);
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState("diseases");
  const navigate = useNavigate();
  // 🔹 Utility function to safely format Firestore timestamps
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

  useEffect(() => {
    const session = JSON.parse(localStorage.getItem("patientSession"));
    setPatientSession(session);

    if (session?.patientId) {
      fetchPatientData(session.patientId);
    }
  }, []);

  const fetchPatientData = async (patientId) => {
    setLoading(true);
    try {
      // Fetch diseases
      const diseaseRes = await fetch(`https://health-1-0.onrender.com/diseases/${patientId}`);
      const diseaseData = await diseaseRes.json();
      setDiseases(diseaseData.diseases || []);

      // Fetch visitings
      const visitRes = await fetch(`https://health-1-0.onrender.com/doctor/visits/${patientId}`);
      const visitData = await visitRes.json();
      setVisitings(visitData.visits || []);
    } catch (err) {
      console.error(err);
      alert("Failed to fetch patient data");
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("patientSession");
    navigate("/");
  };

  if (!patientSession) return <div style={styles.loadingContainer}>Loading session...</div>;

  return (
    <div style={styles.container}>
      {/* Header */}
      <header style={styles.header}>
        <div style={styles.headerContent}>
          <div style={styles.logo}>
            <span style={styles.logoIcon}>⚕️</span>
            <h1 style={styles.logoText}>Health Passport</h1>
          </div>
          <button onClick={handleLogout} style={styles.logoutButton}>
            Logout
          </button>
        </div>
      </header>

      {/* Welcome Section */}
      <div style={styles.welcomeSection}>
        <h2 style={styles.welcomeTitle}>Welcome, Patient!</h2>
        <p style={styles.welcomeSubtitle}>Your health information at a glance</p>
        <div style={styles.patientId}>Patient ID: {patientSession.patientId}</div>
      </div>

      {/* Navigation Tabs */}
      <div style={styles.tabContainer}>
        <button 
          style={activeTab === "diseases" ? {...styles.tabButton, ...styles.activeTab} : styles.tabButton}
          onClick={() => setActiveTab("diseases")}
        >
          Medical Conditions
        </button>
        <button 
          style={activeTab === "visits" ? {...styles.tabButton, ...styles.activeTab} : styles.tabButton}
          onClick={() => setActiveTab("visits")}
        >
          Visit History
        </button>
      </div>

      {/* Content */}
      <div style={styles.content}>
        {loading ? (
          <div style={styles.loadingContainer}>
            <div style={styles.spinner}></div>
            <p>Loading your health data...</p>
          </div>
        ) : (
          <>
            {/* Diseases Tab */}
            {activeTab === "diseases" && (
              <div style={styles.tabContent}>
                <h3 style={styles.sectionTitle}>Your Medical Conditions</h3>
                {diseases.length > 0 ? (
                  <div style={styles.cardsContainer}>
                    {diseases.map((d, i) => (
                      <div key={i} style={styles.card}>
                        <div style={styles.cardHeader}>
                          <h4 style={styles.diseaseName}>{d.name}</h4>
                          {d.chronic && <span style={styles.chronicBadge}>Chronic</span>}
                        </div>
                        <div style={styles.cardContent}>
                          <p style={styles.diagnosisDate}>
                            Diagnosed: {formatFirestoreDate(d.diagnosedAt)}
                          </p>
                          {d.notes && <p style={styles.notes}>{d.notes}</p>}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div style={styles.emptyState}>
                    <div style={styles.emptyIcon}>📋</div>
                    <p>No medical conditions recorded yet.</p>
                  </div>
                )}
              </div>
            )}

            {/* Visits Tab */}
            {activeTab === "visits" && (
              <div style={styles.tabContent}>
                <h3 style={styles.sectionTitle}>Your Medical Visits</h3>
                {visitings.length > 0 ? (
                  <div style={styles.visitsContainer}>
                    {visitings.map((v) => (
                      <div key={v.visitingId} style={styles.visitCard}>
                        <div style={styles.visitHeader}>
                          <h4 style={styles.hospitalName}>{v.hospitalName}</h4>
                          <div style={styles.visitMeta}>
                            <span style={styles.visitDate}>{formatFirestoreDate(v.date)}</span>
                            <span style={v.status === 'completed' ? styles.statusCompleted : styles.statusPending}>
                              {v.status}
                            </span>
                          </div>
                        </div>
                        
                        <div style={styles.visitDetails}>
                          <div style={styles.detailRow}>
                            <span style={styles.detailLabel}>Diagnosis:</span>
                            <span style={styles.detailValue}>{v.diagnosis || "N/A"}</span>
                          </div>
                          
                          {v.medicines && v.medicines.length > 0 && (
                            <div style={styles.detailRow}>
                              <span style={styles.detailLabel}>Medications:</span>
                              <span style={styles.detailValue}>{v.medicines.join(", ")}</span>
                            </div>
                          )}
                          
                          {v.description && (
                            <div style={styles.detailRow}>
                              <span style={styles.detailLabel}>Notes:</span>
                              <span style={styles.detailValue}>{v.description}</span>
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div style={styles.emptyState}>
                    <div style={styles.emptyIcon}>🏥</div>
                    <p>No medical visits recorded yet.</p>
                  </div>
                )}
              </div>
            )}
          </>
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
    maxWidth: '1000px',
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
  logoutButton: {
    padding: '8px 16px',
    backgroundColor: '#e74c3c',
    color: 'white',
    border: 'none',
    borderRadius: '5px',
    cursor: 'pointer',
    fontWeight: '600',
    transition: 'background-color 0.2s',
  },
  welcomeSection: {
    maxWidth: '1000px',
    margin: '30px auto',
    padding: '20px',
    textAlign: 'center',
  },
  welcomeTitle: {
    color: '#2c3e50',
    fontSize: '2rem',
    margin: '0 0 10px 0',
  },
  welcomeSubtitle: {
    color: '#7f8c8d',
    fontSize: '1.1rem',
    margin: '0 0 15px 0',
  },
  patientId: {
    display: 'inline-block',
    padding: '8px 15px',
    backgroundColor: '#e8f4f8',
    color: '#3498db',
    borderRadius: '20px',
    fontWeight: '600',
    fontSize: '0.9rem',
  },
  tabContainer: {
    maxWidth: '1000px',
    margin: '0 auto 20px auto',
    display: 'flex',
    borderBottom: '2px solid #ddd',
    padding: '0 20px',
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
    borderBottom: '3px solid #3498db',
  },
  content: {
    maxWidth: '1000px',
    margin: '0 auto',
    padding: '0 20px 40px 20px',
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
    borderBottom: '2px solid #f1f1f1',
  },
  cardsContainer: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
    gap: '20px',
  },
  card: {
    backgroundColor: 'white',
    borderRadius: '10px',
    boxShadow: '0 3px 10px rgba(0, 0, 0, 0.08)',
    overflow: 'hidden',
    transition: 'transform 0.2s',
  },
  cardHeader: {
    padding: '15px 20px',
    backgroundColor: '#f8f9fa',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  diseaseName: {
    margin: 0,
    color: '#2c3e50',
    fontSize: '1.1rem',
  },
  chronicBadge: {
    backgroundColor: '#ffeaa7',
    color: '#d35400',
    padding: '4px 10px',
    borderRadius: '20px',
    fontSize: '0.8rem',
    fontWeight: '600',
  },
  cardContent: {
    padding: '20px',
  },
  diagnosisDate: {
    margin: '0 0 10px 0',
    color: '#7f8c8d',
    fontSize: '0.9rem',
  },
  notes: {
    margin: 0,
    color: '#2c3e50',
    fontStyle: 'italic',
  },
  visitsContainer: {
    display: 'flex',
    flexDirection: 'column',
    gap: '20px',
  },
  visitCard: {
    backgroundColor: 'white',
    borderRadius: '10px',
    boxShadow: '0 3px 10px rgba(0, 0, 0, 0.08)',
    overflow: 'hidden',
  },
  visitHeader: {
    padding: '15px 20px',
    backgroundColor: '#f8f9fa',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
  },
  hospitalName: {
    margin: 0,
    color: '#2c3e50',
    fontSize: '1.1rem',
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
    borderRadius: '20px',
    fontSize: '0.8rem',
    fontWeight: '600',
  },
  statusPending: {
    backgroundColor: '#f39c12',
    color: 'white',
    padding: '4px 10px',
    borderRadius: '20px',
    fontSize: '0.8rem',
    fontWeight: '600',
  },
  visitDetails: {
    padding: '20px',
  },
  detailRow: {
    display: 'flex',
    marginBottom: '15px',
    gap: '10px',
  },
  detailLabel: {
    fontWeight: '600',
    color: '#2c3e50',
    minWidth: '100px',
  },
  detailValue: {
    color: '#2c3e50',
    flex: 1,
  },
  emptyState: {
    textAlign: 'center',
    padding: '40px 20px',
    color: '#7f8c8d',
  },
  emptyIcon: {
    fontSize: '50px',
    marginBottom: '15px',
    opacity: 0.5,
  },
  loadingContainer: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: '50vh',
    color: '#7f8c8d',
  },
  spinner: {
    border: '4px solid rgba(0, 0, 0, 0.1)',
    borderLeft: '4px solid #3498db',
    borderRadius: '50%',
    width: '40px',
    height: '40px',
    animation: 'spin 1s linear infinite',
    marginBottom: '15px',
  },
};

export default Home;