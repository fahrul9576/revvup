import React, { useState, useEffect } from "react";
import {
  Routes,
  Route,
  Navigate,
  useNavigate,
} from "react-router-dom";

// =======================
// PAGES
// =======================
import LoginPage from "./LoginPage";
import SignupForm from "./SignupForm";
import Home from "./Home";
import SearchPage from "./SearchPage";
import ResultPage from "./ResultPage";
import CarDetailPage from "./CarDetailPage";
import TradeInForm from "./TradeInForm";
import TradeInResult from "./TradeInResult";
import AjukanJadwal from "./AjukanJadwal";
import AdminHome from "./AdminHome";
import AdminRoute from "./AdminRoute";

// =======================
// PROTECTED ROUTE
// =======================
function ProtectedRoute({
  isAuthenticated,
  children,
}) {
  return isAuthenticated ? (
    children
  ) : (
    <Navigate to="/login" replace />
  );
}

export default function App() {
  const navigate = useNavigate();

  // =======================
  // STATE
  // =======================
  const [isAuthenticated, setIsAuthenticated] =
    useState(false);

  const [user, setUser] = useState(null);

  // =======================
  // CHECK LOGIN
  // =======================
  useEffect(() => {
    const storedUser =
      localStorage.getItem("user");

    const token =
      localStorage.getItem("token");

    // Jika user dan token ada
    if (storedUser && token) {
      try {
        setUser(JSON.parse(storedUser));
      } catch (error) {
        localStorage.removeItem("user");
        localStorage.removeItem("token");
        setIsAuthenticated(false);
        return;
      }
      setIsAuthenticated(true);
    } else {
      setIsAuthenticated(false);
    }
  }, []);

  // =======================
  // LOGIN SUCCESS
  // =======================
  const handleLoginSuccess = (
    userData,
    token
  ) => {
    // simpan user
    localStorage.setItem(
      "user",
      JSON.stringify(userData)
    );

    // simpan JWT
    localStorage.setItem("token", token);

    // update state
    setUser(userData);
    setIsAuthenticated(true);

    // redirect sesuai role
    navigate(
      userData?.role === "admin"
        ? "/admin"
        : "/",
      { replace: true }
    );
  };

  // =======================
  // LOGOUT
  // =======================
  const handleLogout = () => {
    // hapus localStorage
    localStorage.removeItem("user");
    localStorage.removeItem("token");

    // reset state
    setUser(null);
    setIsAuthenticated(false);

    // redirect login
    navigate("/login", {
      replace: true,
    });
  };

  return (
    <Routes>

      {/* =======================
          AUTH ROUTES
      ======================= */}

      {/* LOGIN */}
      <Route
        path="/login"
        element={
          <LoginPage
            onSwitchToSignup={() =>
              navigate("/signup")
            }
            onLoginSuccess={
              handleLoginSuccess
            }
          />
        }
      />

      {/* SIGNUP */}
      <Route
        path="/signup"
        element={
          <SignupForm
            onSwitchToLogin={() =>
              navigate("/login")
            }
          />
        }
      />

      {/* =======================
          PROTECTED ROUTES
      ======================= */}

      {/* HOME */}
      <Route
        path="/"
        element={
          <ProtectedRoute
            isAuthenticated={
              isAuthenticated
            }
          >
            <Home
              user={user}
              onLogout={handleLogout}
            />
          </ProtectedRoute>
        }
      />

      {/* SEARCH */}
      <Route
        path="/search"
        element={
          <ProtectedRoute
            isAuthenticated={
              isAuthenticated
            }
          >
            <SearchPage
              user={user}
              onLogout={handleLogout}
            />
          </ProtectedRoute>
        }
      />

      {/* RESULT */}
      <Route
        path="/results"
        element={
          <ProtectedRoute
            isAuthenticated={
              isAuthenticated
            }
          >
            <ResultPage />
          </ProtectedRoute>
        }
      />

      {/* DETAIL MOBIL */}
      <Route
        path="/car/:id"
        element={
          <ProtectedRoute
            isAuthenticated={
              isAuthenticated
            }
          >
            <CarDetailPage />
          </ProtectedRoute>
        }
      />

      {/* TRADE IN */}
      <Route
        path="/tradein"
        element={
          <ProtectedRoute
            isAuthenticated={
              isAuthenticated
            }
          >
            <TradeInForm
              user={user}
              onLogout={handleLogout}
            />
          </ProtectedRoute>
        }
      />

      {/* HASIL TRADE IN */}
      <Route
        path="/tradein-result/:tradeinId"
        element={
          <ProtectedRoute
            isAuthenticated={
              isAuthenticated
            }
          >
            <TradeInResult />
          </ProtectedRoute>
        }
      />

      {/* AJUKAN JADWAL */}
      <Route
        path="/jadwal"
        element={
          <ProtectedRoute
            isAuthenticated={
              isAuthenticated
            }
          >
            <AjukanJadwal
              user={user}
              onLogout={handleLogout}
            />
          </ProtectedRoute>
        }
      />

      {/* ADMIN */}
      <Route
        path="/admin"
        element={
          <AdminRoute
            isAuthenticated={
              isAuthenticated
            }
            user={user}
          >
            <AdminHome
              user={user}
              onLogout={handleLogout}
            />
          </AdminRoute>
        }
      />

      {/* =======================
          FALLBACK ROUTE
      ======================= */}
      <Route
        path="*"
        element={
          <Navigate
            to={
              isAuthenticated
                ? user?.role === "admin"
                  ? "/admin"
                  : "/"
                : "/login"
            }
            replace
          />
        }
      />
    </Routes>
  );
}
