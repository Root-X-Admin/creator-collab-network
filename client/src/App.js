// client/src/App.js
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import LandingPage from "./pages/LandingPage";
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import Dashboard from "./pages/Dashboard";
import ProtectedRoute from "./components/ProtectedRoute";
import AppNavbar from "./components/AppNavbar";
import ProfilePage from "./pages/ProfilePage";
import CollabCenter from "./pages/CollabCenter";
import CollabChatPage from "./pages/CollabChatPage";
import MessagesPage from "./pages/MessagesPage";

function App() {
  return (
    <Router>
      <AppNavbar />
      {/* main content area, with top padding to clear the fixed navbar */}
      <main className="app-main-content">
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
            path="/collabs"
            element={
              <ProtectedRoute>
                <CollabCenter />
              </ProtectedRoute>
            }
          />

          <Route
            path="/collabs/:collabId/chat"
            element={
              <ProtectedRoute>
                <CollabChatPage />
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
            path="/messages"
            element={
              <ProtectedRoute>
                <MessagesPage />
              </ProtectedRoute>
            }
          />
        </Routes>
      </main>
    </Router>
  );
}

export default App;
