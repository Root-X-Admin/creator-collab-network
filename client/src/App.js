import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import LandingPage from "./pages/LandingPage";
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import Dashboard from "./pages/Dashboard";
import ProtectedRoute from "./components/ProtectedRoute";
import AppNavbar from "./components/AppNavbar";
import ProfilePage from "./pages/ProfilePage";
import CollabCenter from "./pages/CollabCenter";
import CollabChatPage from "./pages/CollabChatPage"; // ✅ new

function App() {
  return (
    <Router>
      <div className="app-shell">
        <AppNavbar />
        <main className="app-main">
          <Routes>
            <Route path="/" element={<LandingPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />

            <Route
              path="/dashboard"
              element={
                <ProtectedRoute>
                  <Dashboard />
                </ProtectedRoute>
              }
            />

            <Route
              path="/profile/:userId"
              element={
                <ProtectedRoute>
                  <ProfilePage />
                </ProtectedRoute>
              }
            />

            <Route
              path="/collabs"
              element={
                <ProtectedRoute>
                  <CollabCenter />
                </ProtectedRoute>
              }
            />

            {/* Chat for a specific collaboration */}
            <Route
              path="/collabs/:collabId/chat"
              element={
                <ProtectedRoute>
                  <CollabChatPage />
                </ProtectedRoute>
              }
            />
          </Routes>
        </main>
      </div>
    </Router>
  );
}

export default App;
