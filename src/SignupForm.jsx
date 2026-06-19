import React, { useState } from "react";
import api from "./api";
import "./SignupForm1.css";

export default function SignupForm({ onSwitchToLogin }) {
  const [name, setName] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  // Toggle password
  const togglePassword = () => {
    setShowPassword(!showPassword);
  };

  // Handle Signup
  const handleSignup = async (e) => {
    e.preventDefault();

    // Validasi sederhana
    if (!name || !email || !password || !paymentMethod) {
      alert("Semua field wajib diisi");
      return;
    }

    setLoading(true);

    try {
      const response = await api.post("/register", {
        name,
        email,
        password,
        paymentMethod,
      });

      alert(response.data.message || "Registrasi berhasil!");

      // Reset form
      setName("");
      setEmail("");
      setPassword("");
      setPaymentMethod("");

      // Pindah ke login
      onSwitchToLogin();
    } catch (error) {
      console.error("❌ Error register:", error);

      if (error.response) {
        alert(error.response.data.message);
      } else {
        alert("Server tidak dapat dihubungi");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="signup-container"
      style={{
        backgroundImage: `url(${process.env.PUBLIC_URL}/LoginBaru.jpeg)`,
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
      <div className="signup-card">
        <h1 className="title">
          REVVUPCARS
        </h1>

        <p className="subtitle">
          Start with create an account
        </p>

        <form className="form" onSubmit={handleSignup}>
          
          {/* NAME */}
          <div className="form-group">
            <input
              type="text"
              placeholder="Name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />

            {/* PAYMENT METHOD */}
            <input
              type="text"
              placeholder="Payment Method"
              value={paymentMethod}
              onChange={(e) => setPaymentMethod(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            
            {/* EMAIL */}
            <input
              type="email"
              placeholder="Email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />

            {/* PASSWORD */}
            <div className="password-wrapper">
              <input
                type={showPassword ? "text" : "password"}
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />

              <span
                className="eye-icon"
                onClick={togglePassword}
              >
                {showPassword ? "🙈" : "👁️"}
              </span>
            </div>
          </div>

          {/* BUTTON */}
          <button
            type="submit"
            className="signup-btn"
            disabled={loading}
          >
            {loading ? "Loading..." : "Signup"}
          </button>
        </form>

        {/* LINK LOGIN */}
        <p className="login-text">
          Already have an account?{" "}
          <a
            href="#"
            onClick={(e) => {
              e.preventDefault();
              onSwitchToLogin();
            }}
          >
            Login
          </a>
        </p>
      </div>
    </div>
  );
}
