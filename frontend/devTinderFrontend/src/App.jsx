
import "./App.css";
import { BrowserRouter, Routes, Navigate, Route } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import ProtectedRoute from "./components/auth/ProtectedRoute";
import HomePage from "./pages/HomePage";
import LoginPage from "./pages/Loginpage";
import SignupPage from "./pages/Signuppage";
import FeedPage from "./pages/FeedPage";
import ProfilePage from "./pages/ProfilePage";
import ConnectionsPage from "./pages/ConnectionPage";
import ChatPage from "./pages/ChatPage";
function App() {

  return (
     <AuthProvider>
       <BrowserRouter>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/signup" element={<SignupPage />} />
        <Route path="/feed" element={<ProtectedRoute> <FeedPage/> </ProtectedRoute>} />
        <Route path="/profile" element={<ProtectedRoute> <ProfilePage/> </ProtectedRoute>} />
        <Route path="/connections" element={<ProtectedRoute> <ConnectionsPage/> </ProtectedRoute>} />
        <Route path="/chat" element={<ProtectedRoute> <ChatPage/> </ProtectedRoute>} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
     </AuthProvider>
  );

}

export default App;
