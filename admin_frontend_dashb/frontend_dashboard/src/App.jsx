// src/App.jsx
import { useState, useEffect } from "react";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
  useNavigate,
  useLocation,
} from "react-router-dom";
import LoginForm from "./components/login/LoginForm";
import CreatePassword from "./components/login/CreatePassword";
import Dashboard from "./components/Dashboard";
import SuperAdminUserManagement from "./components/admin/SuperAdminUserManagement";
import ContentManagement from "./components/contentmanagement/ContentManagement";
import Navbar from "./components/Navbar";
import UserActivityDashboard from "./components/UserActivityDashboard";
import CategoryDashboard from "./components/CategoryDashboard";

function AppContent() {
  const [loggedInEmail, setLoggedInEmail] = useState("");
  const [userRole, setUserRole] = useState("");
  const [activeMenu, setActiveMenu] = useState("dashboard");
  const [activeContentSection, setActiveContentSection] = useState("affirmations");

  const navigate = useNavigate();
  const location = useLocation();

  // Restore session from localStorage on mount/refresh
  useEffect(() => {
    const email = localStorage.getItem("email");
    const role = localStorage.getItem("role");

    if (email && role) {
      setLoggedInEmail(email);
      setUserRole(role);

      // Optional: restore last active menu if you want (currently defaults to dashboard)
      setActiveMenu("dashboard");
    }
  }, []);

  // Sync activeMenu based on current route (so refresh keeps correct view)
  useEffect(() => {
    const path = location.pathname;

    if (path.startsWith("/user-management")) {
      setActiveMenu("user-management");
    } else if (path.startsWith("/content-management")) {
      setActiveMenu("content-management");
    } else if (path.startsWith("/user-activity")) {
      setActiveMenu("dashboard"); // or create a new menu item if needed
    } else if (path.startsWith("/category-dashboard")) {
      setActiveMenu("dashboard"); // category dashboards are part of analytics
    } else if (path.startsWith("/dashboard") || path === "/") {
      setActiveMenu("dashboard");
    }
  }, [location.pathname]);

  const handleLoginSuccess = (email, role) => {
    setLoggedInEmail(email);
    setUserRole(role);
    localStorage.setItem("email", email);
    localStorage.setItem("role", role);
    setActiveMenu("dashboard");
    navigate("/dashboard");
  };

  const handleLogout = () => {
    setLoggedInEmail("");
    setUserRole("");
    setActiveMenu("dashboard");
    setActiveContentSection("affirmations");

    localStorage.removeItem("email");
    localStorage.removeItem("role");
    localStorage.removeItem("userId");
    localStorage.removeItem("userEmail");
    localStorage.removeItem("userRole");

    navigate("/login");
  };

  const handleMenuSelect = (menu, contentSection = null) => {
    setActiveMenu(menu);
    if (contentSection) {
      setActiveContentSection(contentSection);
    }

    // Navigate based on menu
    switch (menu) {
      case "dashboard":
        navigate("/dashboard");
        break;
      case "user-management":
        navigate("/user-management");
        break;
      case "content-management":
        navigate("/content-management");
        break;
      default:
        navigate("/dashboard");
    }
  };

  const isLoggedIn = !!loggedInEmail && !!userRole;

  return (
    <div className="flex flex-col min-h-screen bg-gray-50">
      {/* Navbar only when logged in */}
      {isLoggedIn && (
        <Navbar
          email={loggedInEmail}
          role={userRole}
          activeMenu={activeMenu}
          onLogout={handleLogout}
          onSelectMenu={handleMenuSelect}
        />
      )}

      <div className="flex-grow">
        <Routes>
          {/* Public Routes */}
          <Route
            path="/login"
            element={
              isLoggedIn ? (
                <Navigate to="/dashboard" replace />
              ) : (
                <LoginForm onLoginSuccess={handleLoginSuccess} />
              )
            }
          />
          <Route path="/create-password" element={<CreatePassword />} />

          {/* Protected Routes - All require login */}
          <Route
            path="/dashboard"
            element={
              isLoggedIn ? (
                <Dashboard email={loggedInEmail} role={userRole} />
              ) : (
                <Navigate to="/login" replace />
              )
            }
          />

          <Route
            path="/user-management"
            element={
              isLoggedIn &&
              (userRole === "admin" || userRole === "superadmin") ? (
                <SuperAdminUserManagement />
              ) : (
                <Navigate to="/dashboard" replace />
              )
            }
          />

          <Route
            path="/content-management"
            element={
              isLoggedIn ? <ContentManagement /> : <Navigate to="/login" replace />
            }
          />

          <Route
            path="/user-activity/:userId"
            element={
              isLoggedIn ? (
                <UserActivityDashboard />
              ) : (
                <Navigate to="/login" replace />
              )
            }
          />

          {/* NEW: Category Dashboard Route */}
          <Route
            path="/category-dashboard/:category/:userId"
            element={
              isLoggedIn ? (
                <CategoryDashboard />
              ) : (
                <Navigate to="/login" replace />
              )
            }
          />

          {/* Root redirect */}
          <Route
            path="/"
            element={<Navigate to={isLoggedIn ? "/dashboard" : "/login"} replace />}
          />

          {/* Catch-all */}
          <Route
            path="*"
            element={<Navigate to={isLoggedIn ? "/dashboard" : "/login"} replace />}
          />
        </Routes>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <Router>
      <AppContent />
    </Router>
  );
}