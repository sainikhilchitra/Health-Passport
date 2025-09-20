import React, { useState } from "react";
import { useNavigate } from "react-router-dom";

function RegisterPatient() {
  const [form, setForm] = useState({
    name: "",
    gender: "",
    phone: "",
    bloodGroup: ""
  });
  const [qrUrl, setQrUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch("https://health-1-0.onrender.com/register-patient", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      localStorage.setItem("patientSession", JSON.stringify({
     patientId: data.patientId, // Make sure backend sends patientId
     name: form.name
   }));

      // Show QR and auto-download
      setQrUrl(data.qrUrl);
      const link = document.createElement("a");
      link.href = data.qrUrl;
      link.download = `${form.name}_QR.png`;
      link.click();

      // Redirect back to diseases page after short delay
      setTimeout(() => {
        navigate("/diseases");
      }, 3000);
    } catch (err) {
      console.error(err);
      alert(err.message || "Error creating patient");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.container}>
      <div style={styles.content}>
        <div style={styles.logo}>
          <div style={styles.logoIcon}>⚕️</div>
          <h1 style={styles.title}>Health Passport</h1>
        </div>
        
        <div style={styles.registerBox}>
          <h2 style={styles.registerTitle}>Patient Registration</h2>
          <p style={styles.instruction}>Register a new patient account</p>

          <form onSubmit={handleSubmit} style={styles.form}>
            <div style={styles.inputGroup}>
              <label style={styles.label}>Full Name</label>
              <input
                name="name"
                placeholder="Enter patient's full name"
                value={form.name}
                onChange={handleChange}
                style={styles.input}
                required
              />
            </div>

            <div style={styles.inputGroup}>
              <label style={styles.label}>Gender</label>
              <select
                name="gender"
                value={form.gender}
                onChange={handleChange}
                style={styles.input}
                required
              >
                <option value="">Select Gender</option>
                <option value="Male">Male</option>
                <option value="Female">Female</option>
              </select>
            </div>

            <div style={styles.inputGroup}>
              <label style={styles.label}>Phone Number</label>
              <input
                name="phone"
                placeholder="Enter phone number"
                value={form.phone}
                onChange={handleChange}
                style={styles.input}
                required
              />
            </div>

            <div style={styles.inputGroup}>
              <label style={styles.label}>Blood Group</label>
              <input
                name="bloodGroup"
                placeholder="Enter blood group"
                value={form.bloodGroup}
                onChange={handleChange}
                style={styles.input}
                required
              />
            </div>

            <button 
              type="submit" 
              style={loading ? {...styles.submitButton, ...styles.submitButtonLoading} : styles.submitButton}
              disabled={loading}
            >
              {loading ? (
                <div style={styles.buttonLoadingContent}>
                  <div style={styles.buttonSpinner}></div>
                  <span>Registering...</span>
                </div>
              ) : (
                <div style={styles.buttonContent}>
                  <span style={styles.buttonIcon}>👤</span>
                  <span>Register Patient</span>
                </div>
              )}
            </button>
          </form>

          {qrUrl && (
            <div style={styles.qrContainer}>
              <div style={styles.successMessage}>
                <div style={styles.successIcon}>✅</div>
                <h3 style={styles.successTitle}>Registration Successful!</h3>
                <p style={styles.successText}>Patient QR code has been downloaded. You will be redirected shortly.</p>
              </div>
              
              <div style={styles.qrCode}>
                <h4 style={styles.qrTitle}>Patient QR Code</h4>
                <img src={qrUrl} alt="Patient QR" style={styles.qrImage} />
                <p style={styles.qrHint}>Scan this code to access patient information</p>
              </div>
            </div>
          )}

          <p style={styles.loginPrompt}>
            View patient records?{" "}
            <span
              style={styles.loginLink}
              onClick={() => navigate("/diseases")}
            >
              Go to dashboard
            </span>
          </p>
        </div>
      </div>
      
      {/* Add CSS for spinner animation */}
      <style>
        {`
          @keyframes spin {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
          }
        `}
      </style>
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
  registerBox: {
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    padding: '30px',
    borderRadius: '15px',
    boxShadow: '0 10px 25px rgba(0, 0, 0, 0.1)',
  },
  registerTitle: {
    color: '#2c3e50',
    fontSize: '1.8rem',
    margin: '0 0 10px 0',
  },
  instruction: {
    color: '#7f8c8d',
    fontSize: '1rem',
    margin: '0 0 25px 0',
  },
  form: {
    textAlign: 'left',
  },
  inputGroup: {
    marginBottom: '20px',
  },
  label: {
    display: 'block',
    marginBottom: '8px',
    color: '#2c3e50',
    fontWeight: '600',
    fontSize: '0.9rem',
  },
  input: {
    width: '100%',
    padding: '12px 15px',
    borderRadius: '8px',
    border: '1px solid #ddd',
    fontSize: '16px',
    boxSizing: 'border-box',
    transition: 'border-color 0.2s',
  },
  submitButton: {
    width: '100%',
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
    marginTop: '10px',
  },
  submitButtonLoading: {
    backgroundColor: '#95a5a6',
    cursor: 'not-allowed',
  },
  buttonContent: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '8px',
  },
  buttonLoadingContent: {
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    gap: '10px',
  },
  buttonIcon: {
    fontSize: '28px',
  },
  buttonSpinner: {
    border: '2px solid rgba(255, 255, 255, 0.3)',
    borderTop: '2px solid white',
    borderRadius: '50%',
    width: '20px',
    height: '20px',
    animation: 'spin 1s linear infinite',
  },
  qrContainer: {
    marginTop: '30px',
    padding: '20px',
    backgroundColor: '#f8f9fa',
    borderRadius: '10px',
    border: '1px solid #e9ecef',
  },
  successMessage: {
    marginBottom: '20px',
  },
  successIcon: {
    fontSize: '40px',
    marginBottom: '10px',
  },
  successTitle: {
    color: '#27ae60',
    margin: '0 0 10px 0',
  },
  successText: {
    color: '#7f8c8d',
    margin: '0',
    fontSize: '0.9rem',
  },
  qrCode: {
    marginTop: '20px',
  },
  qrTitle: {
    color: '#2c3e50',
    margin: '0 0 15px 0',
    fontSize: '1.1rem',
  },
  qrImage: {
    width: '200px',
    height: '200px',
    border: '1px solid #ddd',
    borderRadius: '8px',
    padding: '10px',
    backgroundColor: 'white',
  },
  qrHint: {
    color: '#7f8c8d',
    fontSize: '0.8rem',
    margin: '10px 0 0 0',
  },
  loginPrompt: {
    color: '#7f8c8d',
    fontSize: '0.9rem',
    margin: '25px 0 0 0',
  },
  loginLink: {
    color: '#3498db',
    cursor: 'pointer',
    fontWeight: '600',
    textDecoration: 'underline',
  },
};

export default RegisterPatient;