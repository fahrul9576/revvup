import React, { useState } from "react";
import API from "./api";
import "./LoginPage.css";

const LoginPage = ({ onSwitchToSignup, onLoginSuccess }) => {
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  // Toggle show/hide password
  const togglePasswordVisibility = () => {
    setShowPassword(!showPassword);
  };

  // Handle Login
  const handleLogin = async () => {
    // Validasi input
    if (!email || !password) {
      alert("Email dan password wajib diisi");
      return;
    }

    setLoading(true);

    try {
      // =========================
      // REQUEST LOGIN KE BACKEND
      // =========================
      const res = await API.post("/login", {
        email,
        password,
      });

      const data = res.data;

      // =========================
      // LOGIN BERHASIL
      // =========================
      alert("Login berhasil! 🙌");

      // Simpan token JWT
      localStorage.setItem("token", data.token);

      // Simpan data user
      localStorage.setItem(
        "user",
        JSON.stringify(data.user)
      );

      // Simpan ke App.js
      onLoginSuccess(data.user, data.token);

    } catch (err) {
      console.error("❌ Error login:", err);

      // Error dari backend
      if (err.response) {
        alert(
          "Login gagal: " + err.response.data.message
        );
      } else {
        alert("Tidak bisa terhubung ke server");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="login-page"
      style={{
        backgroundImage: `url(${process.env.PUBLIC_URL}/LoginBaru1.jpeg)`,
        backgroundSize: "cover",
        backgroundPosition: "center",
        backgroundRepeat: "no-repeat",
        backgroundAttachment: "fixed",
        height: "100vh",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
      }}
    >
      <div className="login-form">
        <h1>REVVUPCARS</h1>

        <p>Login into your Account</p>

        {/* EMAIL */}
        <div className="input-group">
          <input
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) =>
              setEmail(e.target.value)
            }
          />
        </div>

        {/* PASSWORD */}
        <div className="input-group password-group">
          <input
            type={
              showPassword ? "text" : "password"
            }
            placeholder="Password"
            value={password}
            onChange={(e) =>
              setPassword(e.target.value)
            }
          />

          <span
            className="toggle-password"
            onClick={togglePasswordVisibility}
          >
            {showPassword ? "🙈" : "👁️"}
          </span>
        </div>

        {/* BUTTON LOGIN */}
        <button
          onClick={handleLogin}
          disabled={loading}
        >
          {loading ? "Logging in..." : "Login"}
        </button>

        {/* LINK REGISTER */}
        <p className="register-link">
          Don't have an account?{" "}
          <a
            href="#"
            onClick={(e) => {
              e.preventDefault();
              onSwitchToSignup();
            }}
          >
            Create Account
          </a>
        </p>
      </div>
    </div>
  );
};

export default LoginPage; 
