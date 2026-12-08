
import "./App.css";
import { BrowserRouter, Routes, Navigate, Route } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import ProtectedRoute from "./components/auth/ProtectedRoute";
import HomePage from "./pages/HomePage";
import LoginPage from "./pages/Loginpage";
import SignupPage from "./pages/Signuppage";
import FeedPage from "./pages/FeedPage";
function App() {

  return (
     <AuthProvider>
       <BrowserRouter>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/signup" element={<SignupPage />} />
        <Route path="/feed" element={<ProtectedRoute> <FeedPage/> </ProtectedRoute>} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
     </AuthProvider>
  );

}

export default App;
