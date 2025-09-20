import React, { useState } from "react";
import { useNavigate } from "react-router-dom";

function Diseases() {
  const [diseaseInput, setDiseaseInput] = useState("");
  const [diseasesList, setDiseasesList] = useState([]);
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();
  const patientSession = JSON.parse(localStorage.getItem("patientSession"));
  const patientId = patientSession?.patientId;

  const handleAddDisease = () => {
    if (diseaseInput.trim()) {
      setDiseasesList([...diseasesList, { name: diseaseInput.trim(), chronic: false }]);
      setDiseaseInput("");
    }
  };

  const handleRemoveDisease = (index) => {
    const updatedList = [...diseasesList];
    updatedList.splice(index, 1);
    setDiseasesList(updatedList);
  };

  const toggleChronic = (index) => {
    const updatedList = [...diseasesList];
    updatedList[index] = {
      ...updatedList[index],
      chronic: !updatedList[index].chronic
    };
    setDiseasesList(updatedList);
  };

  const handleSubmit = async () => {
    console.log("Patient ID:", patientId);
console.log("Diseases List:", diseasesList);

    if (!patientId) {
      alert("Please log in again.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("https://health-1-0.onrender.com/diseases", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ patientId, diseases: diseasesList })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      alert("Diseases stored successfully!");
      setDiseasesList([]);

      // Redirect to patient login after success
      navigate("/patient-login");
    } catch (err) {
      console.error(err);
      alert(err.message || "Error storing diseases");
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("patientSession");
    navigate("/patient-login");
  };

  return (
    <div style={styles.container}>
      <div style={styles.content}>
        <div style={styles.logo}>
          <div style={styles.logoIcon}>⚕️</div>
          <h1 style={styles.title}>Health Passport</h1>
        </div>
        
        <div style={styles.diseaseBox}>
          <div style={styles.header}>
            <h2 style={styles.subtitle}>Medical Conditions</h2>
            <div style={styles.patientInfo}>
              <p style={styles.patientName}>For: {patientSession?.name}</p>
              <button onClick={handleLogout} style={styles.logoutButton}>
                Logout
              </button>
            </div>
          </div>
          
          <p style={styles.instruction}>Add your medical conditions below:</p>
          
          <div style={styles.inputSection}>
            <input
              placeholder="Enter a medical condition"
              value={diseaseInput}
              onChange={(e) => setDiseaseInput(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleAddDisease()}
              style={styles.input}
            />
            <button 
              onClick={handleAddDisease} 
              style={styles.addButton}
              disabled={!diseaseInput.trim()}
            >
              Add Condition
            </button>
          </div>

          {diseasesList.length > 0 ? (
            <div style={styles.diseaseList}>
              <h3 style={styles.listTitle}>Your Medical Conditions</h3>
              {diseasesList.map((d, i) => (
                <div key={i} style={styles.diseaseItem}>
                  <span style={styles.diseaseName}>{d.name}</span>
                  <div style={styles.itemActions}>
                    <button 
                      onClick={() => toggleChronic(i)} 
                      style={d.chronic ? styles.chronicButtonActive : styles.chronicButton}
                    >
                      {d.chronic ? "Chronic ✓" : "Mark as Chronic"}
                    </button>
                    <button 
                      onClick={() => handleRemoveDisease(i)} 
                      style={styles.removeButton}
                    >
                      Remove
                    </button>
                  </div>
                </div>
              ))}
              
              <button 
                onClick={handleSubmit} 
                style={styles.submitButton}
                disabled={loading}
              >
                {loading ? (
                  <div style={styles.buttonLoading}>
                    <div style={styles.spinner}></div>
                    <span>Submitting...</span>
                  </div>
                ) : (
                  "Save Medical Conditions"
                )}
              </button>
            </div>
          ) : (
            <div style={styles.emptyState}>
              <div style={styles.emptyIcon}>📋</div>
              <p style={styles.emptyText}>No medical conditions added yet</p>
              <p style={styles.emptySubtext}>Add your conditions using the input above</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

const styles = {
  container: {
    minHeight: '100vh',
    background: 'linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%)',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '20px',
    fontFamily: '"Segoe UI", Tahoma, Geneva, Verdana, sans-serif',
  },
  content: {
    textAlign: 'center',
    maxWidth: '600px',
    width: '100%',
  },
  logo: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    marginBottom: '20px',
  },
  logoIcon: {
    fontSize: '50px',
    marginBottom: '10px',
  },
  title: {
    color: '#2c3e50',
    fontSize: '2.2rem',
    margin: '0 0 20px 0',
    fontWeight: '700',
  },
  diseaseBox: {
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    padding: '30px',
    borderRadius: '15px',
    boxShadow: '0 10px 25px rgba(0, 0, 0, 0.1)',
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '20px',
    paddingBottom: '20px',
    borderBottom: '2px solid #f1f1f1',
    flexWrap: 'wrap',
    gap: '15px',
  },
  subtitle: {
    color: '#2c3e50',
    fontSize: '1.8rem',
    margin: 0,
  },
  patientInfo: {
    display: 'flex',
    alignItems: 'center',
    gap: '15px',
    flexWrap: 'wrap',
  },
  patientName: {
    color: '#7f8c8d',
    margin: 0,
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
    fontSize: '14px',
  },
  instruction: {
    color: '#7f8c8d',
    fontSize: '1rem',
    margin: '0 0 25px 0',
  },
  inputSection: {
    display: 'flex',
    gap: '10px',
    marginBottom: '30px',
    flexWrap: 'wrap',
  },
  input: {
    flex: '1',
    padding: '15px',
    borderRadius: '8px',
    border: '1px solid #ddd',
    fontSize: '16px',
    minWidth: '200px',
  },
  addButton: {
    padding: '15px 20px',
    backgroundColor: '#3498db',
    color: 'white',
    border: 'none',
    borderRadius: '8px',
    cursor: 'pointer',
    fontWeight: '600',
    fontSize: '16px',
    whiteSpace: 'nowrap',
  },
  diseaseList: {
    textAlign: 'left',
  },
  listTitle: {
    color: '#2c3e50',
    fontSize: '1.2rem',
    margin: '0 0 15px 0',
    paddingBottom: '10px',
    borderBottom: '1px solid #f1f1f1',
  },
  diseaseItem: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '15px',
    backgroundColor: '#f8f9fa',
    borderRadius: '8px',
    marginBottom: '10px',
    flexWrap: 'wrap',
    gap: '10px',
  },
  diseaseName: {
    color: '#2c3e50',
    fontWeight: '500',
    fontSize: '16px',
  },
  itemActions: {
    display: 'flex',
    gap: '10px',
    flexWrap: 'wrap',
  },
  chronicButton: {
    padding: '8px 12px',
    backgroundColor: '#ffeaa7',
    color: '#d35400',
    border: 'none',
    borderRadius: '5px',
    cursor: 'pointer',
    fontWeight: '600',
    fontSize: '14px',
  },
  chronicButtonActive: {
    padding: '8px 12px',
    backgroundColor: '#f39c12',
    color: 'white',
    border: 'none',
    borderRadius: '5px',
    cursor: 'pointer',
    fontWeight: '600',
    fontSize: '14px',
  },
  removeButton: {
    padding: '8px 12px',
    backgroundColor: '#e74c3c',
    color: 'white',
    border: 'none',
    borderRadius: '5px',
    cursor: 'pointer',
    fontWeight: '600',
    fontSize: '14px',
  },
  submitButton: {
    width: '100%',
    padding: '15px',
    backgroundColor: '#2ecc71',
    color: 'white',
    border: 'none',
    borderRadius: '8px',
    cursor: 'pointer',
    fontWeight: '600',
    fontSize: '16px',
    marginTop: '20px',
    transition: 'background-color 0.2s',
  },
  buttonLoading: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '10px',
  },
  spinner: {
    border: '2px solid rgba(255, 255, 255, 0.3)',
    borderTop: '2px solid white',
    borderRadius: '50%',
    width: '20px',
    height: '20px',
    animation: 'spin 1s linear infinite',
  },
  emptyState: {
    textAlign: 'center',
    padding: '40px 20px',
    color: '#7f8c8d',
  },
  emptyIcon: {
    fontSize: '50px',
    marginBottom: '15px',
    opacity: '0.5',
  },
  emptyText: {
    fontSize: '1.1rem',
    margin: '0 0 10px 0',
    fontWeight: '500',
  },
  emptySubtext: {
    margin: 0,
    fontSize: '0.9rem',
  },
};

export default Diseases;