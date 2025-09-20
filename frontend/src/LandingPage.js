import React from "react";
import { useNavigate } from "react-router-dom";

function LandingPage() {
  const navigate = useNavigate();

  return (
    <div style={styles.container}>
      <div style={styles.content}>
        <div style={styles.logo}>
          <div style={styles.logoIcon}>⚕️</div>
          <h1 style={styles.title}>Health Passport</h1>
        </div>
        
        <p style={styles.subtitle}>Your medical records, securely in one place</p>
        <p style={styles.description}>Please choose your role to continue:</p>

        <div style={styles.buttonContainer}>
          <button
            onClick={() => navigate("/patient-login")}
            style={styles.patientButton}
          >
            <div style={styles.buttonContent}>
              <span style={styles.buttonIcon}>👤</span>
              <span>Patient Login</span>
            </div>
          </button>

          <button
            onClick={() => navigate("/doctor-login")}
            style={styles.doctorButton}
          >
            <div style={styles.buttonContent}>
              <span style={styles.buttonIcon}>👨‍⚕️</span>
              <span>Doctor Login</span>
            </div>
          </button>
        </div>
        
        <div style={styles.features}>
          <div style={styles.feature}>
            <span style={styles.featureIcon}>🔒</span>
            <h3>Secure</h3>
            <p>Your health data is encrypted and protected</p>
          </div>
          <div style={styles.feature}>
            <span style={styles.featureIcon}>💾</span>
            <h3>Accessible</h3>
            <p>Access your records anytime, anywhere</p>
          </div>
          <div style={styles.feature}>
            <span style={styles.featureIcon}>🔄</span>
            <h3>Connected</h3>
            <p>Share with healthcare providers seamlessly</p>
          </div>
        </div>
      </div>
      
      <footer style={styles.footer}>
        <p>© 2023 Health Passport. All rights reserved.</p>
      </footer>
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
    justifyContent: 'space-between',
    padding: '20px',
    fontFamily: '"Segoe UI", Tahoma, Geneva, Verdana, sans-serif',
  },
  content: {
    textAlign: 'center',
    maxWidth: '800px',
    width: '100%',
    padding: '40px 20px',
  },
  logo: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    marginBottom: '20px',
  },
  logoIcon: {
    fontSize: '60px',
    marginBottom: '10px',
  },
  title: {
    color: '#2c3e50',
    fontSize: '2.8rem',
    margin: '0 0 10px 0',
    fontWeight: '700',
  },
  subtitle: {
    color: '#34495e',
    fontSize: '1.5rem',
    margin: '0 0 10px 0',
    fontWeight: '500',
  },
  description: {
    color: '#7f8c8d',
    fontSize: '1.1rem',
    margin: '30px 0',
  },
  buttonContainer: {
    display: 'flex',
    justifyContent: 'center',
    flexWrap: 'wrap',
    gap: '25px',
    margin: '40px 0',
  },
  buttonContent: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '10px',
  },
  buttonIcon: {
    fontSize: '30px',
  },
  patientButton: {
    padding: '20px 30px',
    fontSize: '18px',
    cursor: 'pointer',
    borderRadius: '12px',
    border: 'none',
    backgroundColor: '#3498db',
    color: 'white',
    fontWeight: '600',
    minWidth: '180px',
    boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)',
    transition: 'all 0.3s ease',
  },
  doctorButton: {
    padding: '20px 30px',
    fontSize: '18px',
    cursor: 'pointer',
    borderRadius: '12px',
    border: 'none',
    backgroundColor: '#2ecc71',
    color: 'white',
    fontWeight: '600',
    minWidth: '180px',
    boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)',
    transition: 'all 0.3s ease',
  },
  features: {
    display: 'flex',
    justifyContent: 'space-around',
    flexWrap: 'wrap',
    gap: '20px',
    marginTop: '60px',
  },
  feature: {
    flex: '1',
    minWidth: '200px',
    padding: '20px',
    backgroundColor: 'rgba(255, 255, 255, 0.7)',
    borderRadius: '12px',
    boxShadow: '0 4px 6px rgba(0, 0, 0, 0.05)',
  },
  featureIcon: {
    fontSize: '40px',
    marginBottom: '15px',
  },
  footer: {
    marginTop: '40px',
    color: '#7f8c8d',
    fontSize: '0.9rem',
  },
};

// Add hover effects
styles.patientButton[':hover'] = {
  transform: 'translateY(-3px)',
  boxShadow: '0 7px 14px rgba(0, 0, 0, 0.15)',
};

styles.doctorButton[':hover'] = {
  transform: 'translateY(-3px)',
  boxShadow: '0 7px 14px rgba(0, 0, 0, 0.15)',
};

export default LandingPage;