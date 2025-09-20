import LandingPage from "./LandingPage";
import QRLogin from "./QRLogin";
import Home from "./Home";
import RegisterPatient from "./RegisterPatient";
import Diseases from "./Diseases";
import DoctorLogin from "./DoctorLogin";
import DoctorRegister from "./DoctorRegister";
import DoctorHome from "./DoctorHome";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/patient-login" element={<QRLogin />} />
        <Route path="/register-patient" element={<RegisterPatient />} />
        <Route path="/home" element={<Home />} />
        <Route path="/diseases" element={<Diseases />} />
        <Route path='/doctor' element={<DoctorHome/>} />
        <Route path='/doctor-login' element={<DoctorLogin />} />
        <Route path='/doctor-register' element={<DoctorRegister />} />
      </Routes>
    </Router>
  );
}

export default App;