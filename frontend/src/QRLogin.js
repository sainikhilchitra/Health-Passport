import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import QrScanner from "qr-scanner";
import QrBarcodeScanner from "react-qr-barcode-scanner";

function QRLogin() {
  const [qrResult, setQrResult] = useState("");
  const [loading, setLoading] = useState(false);
  const [mode, setMode] = useState(""); // "camera" or "upload"
  const navigate = useNavigate();

  // 🔹 Handles login with backend
  const handleLogin = async (qrData) => {
    try {
      setLoading(true);
      const res = await fetch("https://health-1-0.onrender.com/patient-login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ qrData }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      // Store patient session
      localStorage.setItem(
        "patientSession",
        JSON.stringify({
          patientId: data.patientId,
          details: data.patientDetails,
        })
      );

      // Redirect to home page
      navigate("/home");
    } catch (err) {
      console.error(err);
      alert(err.message || "Login failed");
    } finally {
      setLoading(false);
    }
  };

  // 🔹 Handle QR Upload from file
  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    try {
      const result = await QrScanner.scanImage(file);
      if (result) {
        setQrResult(result);
        handleLogin(result);
      } else {
        alert("No QR code found in image");
      }
    } catch (err) {
      console.error("QR scan error:", err);
      alert("Failed to scan QR from image");
    }
  };

  return (
    <div style={styles.container}>
      <div style={styles.content}>
        <div style={styles.logo}>
          <div style={styles.logoIcon}>⚕️</div>
          <h1 style={styles.title}>Health Passport</h1>
        </div>
        
        <div style={styles.loginBox}>
          <h2 style={styles.loginTitle}>Patient Login</h2>
          
          {!mode && (
            <>
              <p style={styles.instruction}>Please choose a login method:</p>
              <div style={styles.buttonContainer}>
                <button
                  onClick={() => setMode("camera")}
                  style={styles.cameraButton}
                >
                  <div style={styles.buttonContent}>
                    <span style={styles.buttonIcon}>📷</span>
                    <span>Scan with Camera</span>
                  </div>
                </button>
                <button
                  onClick={() => setMode("upload")}
                  style={styles.uploadButton}
                >
                  <div style={styles.buttonContent}>
                    <span style={styles.buttonIcon}>📁</span>
                    <span>Upload QR Image</span>
                  </div>
                </button>
              </div>
              
              <p style={styles.registerText}>
                Don't have an account?{" "}
                <span
                  style={styles.registerLink}
                  onClick={() => navigate("/register-patient")}
                >
                  Click here to Register
                </span>
              </p>
            </>
          )}

          {/* Camera Scanner */}
          {mode === "camera" && (
            <div style={styles.scannerContainer}>
              <h3 style={styles.scannerTitle}>Scan QR with Camera</h3>
              <div style={styles.scanner}>
                <QrBarcodeScanner
                  onUpdate={(err, result) => {
                    if (result) {
                      const qrText = result.text;
                      setQrResult(qrText);
                      handleLogin(qrText);
                    }
                  }}
                />
              </div>
              <button
                onClick={() => setMode("")}
                style={styles.backButton}
              >
                Back to Options
              </button>
            </div>
          )}

          {/* File Upload */}
          {mode === "upload" && (
            <div style={styles.uploadContainer}>
              <h3 style={styles.uploadTitle}>Upload QR Image</h3>
              <label htmlFor="qr-upload" style={styles.uploadLabel}>
                <div style={styles.uploadArea}>
                  <div style={styles.uploadIcon}>📁</div>
                  <p>Click to select a QR code image</p>
                  <p style={styles.uploadHint}>Supported formats: JPG, PNG</p>
                </div>
              </label>
              <input 
                id="qr-upload"
                type="file" 
                accept="image/*" 
                onChange={handleFileUpload}
                style={styles.fileInput}
              />
              <button
                onClick={() => setMode("")}
                style={styles.backButton}
              >
                Back to Options
              </button>
            </div>
          )}

          {loading && (
            <div style={styles.loadingContainer}>
              <div style={styles.spinner}></div>
              <p style={styles.loadingText}>Logging in...</p>
            </div>
          )}
          
          {qrResult && (
            <div style={styles.resultContainer}>
              <p style={styles.resultText}>Scanned QR code successfully!</p>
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
    maxWidth: '500px',
    width: '100%',
  },
  logo: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    marginBottom: '10px',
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
  loginBox: {
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    padding: '30px',
    borderRadius: '15px',
    boxShadow: '0 10px 25px rgba(0, 0, 0, 0.1)',
  },
  loginTitle: {
    color: '#2c3e50',
    fontSize: '1.8rem',
    margin: '0 0 15px 0',
  },
  instruction: {
    color: '#7f8c8d',
    fontSize: '1rem',
    margin: '0 0 25px 0',
  },
  buttonContainer: {
    display: 'flex',
    flexDirection: 'column',
    gap: '15px',
    margin: '20px 0',
  },
  buttonContent: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '8px',
  },
  buttonIcon: {
    fontSize: '28px',
  },
  cameraButton: {
    padding: '15px',
    fontSize: '16px',
    cursor: 'pointer',
    borderRadius: '10px',
    border: 'none',
    backgroundColor: '#3498db',
    color: 'white',
    fontWeight: '600',
    boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)',
    transition: 'all 0.2s ease',
  },
  uploadButton: {
    padding: '15px',
    fontSize: '16px',
    cursor: 'pointer',
    borderRadius: '10px',
    border: 'none',
    backgroundColor: '#2ecc71',
    color: 'white',
    fontWeight: '600',
    boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)',
    transition: 'all 0.2s ease',
  },
  registerText: {
    color: '#7f8c8d',
    fontSize: '0.9rem',
    margin: '25px 0 0 0',
  },
  registerLink: {
    color: '#3498db',
    cursor: 'pointer',
    fontWeight: '600',
    textDecoration: 'underline',
  },
  scannerContainer: {
    marginTop: '15px',
  },
  scannerTitle: {
    color: '#2c3e50',
    fontSize: '1.2rem',
    margin: '0 0 15px 0',
  },
  scanner: {
    width: '100%',
    height: '250px',
    backgroundColor: '#f8f9fa',
    borderRadius: '10px',
    overflow: 'hidden',
    marginBottom: '20px',
  },
  uploadContainer: {
    marginTop: '15px',
  },
  uploadTitle: {
    color: '#2c3e50',
    fontSize: '1.2rem',
    margin: '0 0 15px 0',
  },
  uploadLabel: {
    display: 'block',
    cursor: 'pointer',
    marginBottom: '20px',
  },
  uploadArea: {
    border: '2px dashed #3498db',
    borderRadius: '10px',
    padding: '30px',
    backgroundColor: '#f8f9fa',
    transition: 'all 0.2s ease',
  },
  uploadIcon: {
    fontSize: '40px',
    marginBottom: '10px',
  },
  uploadHint: {
    fontSize: '0.8rem',
    color: '#7f8c8d',
    margin: '5px 0 0 0',
  },
  fileInput: {
    display: 'none',
  },
  backButton: {
    padding: '10px 20px',
    fontSize: '14px',
    cursor: 'pointer',
    borderRadius: '8px',
    border: 'none',
    backgroundColor: '#95a5a6',
    color: 'white',
    fontWeight: '600',
    transition: 'all 0.2s ease',
  },
  loadingContainer: {
    marginTop: '20px',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
  },
  spinner: {
    border: '4px solid rgba(0, 0, 0, 0.1)',
    borderLeft: '4px solid #3498db',
    borderRadius: '50%',
    width: '30px',
    height: '30px',
    animation: 'spin 1s linear infinite',
    marginBottom: '10px',
  },
  loadingText: {
    color: '#7f8c8d',
    margin: '0',
  },
  resultContainer: {
    marginTop: '20px',
    padding: '15px',
    backgroundColor: '#e8f5e9',
    borderRadius: '8px',
    border: '1px solid #c8e6c9',
  },
  resultText: {
    color: '#2e7d32',
    margin: '0',
    fontWeight: '500',
  },
};

// Add hover effects using JavaScript events
const addHoverEffects = () => {
  // These would be implemented with onMouseEnter/onMouseLeave in a real application
  // For this example, we'll just note the intended hover styles
  const hoverStyles = {
    cameraButton: {
      backgroundColor: '#2980b9',
      transform: 'translateY(-2px)',
    },
    uploadButton: {
      backgroundColor: '#27ae60',
      transform: 'translateY(-2px)',
    },
    backButton: {
      backgroundColor: '#7f8c8d',
      transform: 'translateY(-2px)',
    },
    uploadArea: {
      backgroundColor: '#e3f2fd',
      borderColor: '#2980b9',
    }
  };
};

export default QRLogin;