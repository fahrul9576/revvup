import React, { useState, useEffect, useCallback } from "react";
import {
  useParams,
  Link,
  useNavigate,
} from "react-router-dom";

import Sidebar from "./component/Navbar";
import api from "./api";

import "./CarDetailPage.css";

export default function CarDetailPage() {
  const { id } = useParams();

  const navigate = useNavigate();

  const [car, setCar] = useState(null);

  const [loading, setLoading] = useState(true);

  const [sidebarOpen, setSidebarOpen] =
    useState(false);

  const toggleSidebar = () =>
    setSidebarOpen(!sidebarOpen);

  const user = JSON.parse(
    localStorage.getItem("user")
  );

  const fetchCarDetail = useCallback(async () => {
    try {
      const response = await api.get(
        `/cars/${id}`
      );

      setCar(response.data);
    } catch (error) {
      console.error(
        "❌ Error detail mobil:",
        error
      );

      if (error.response?.status === 401) {
        alert(
          "Session habis, silakan login kembali"
        );

        localStorage.removeItem("token");
        localStorage.removeItem("user");

        navigate("/login");
      }

      else if (error.response?.status === 404) {
        alert("Mobil tidak ditemukan");

        navigate("/");
      }
    } finally {
      setLoading(false);
    }
  }, [id, navigate]);

  useEffect(() => {
    const token = localStorage.getItem("token");

    if (!token) {
      alert("Silakan login terlebih dahulu");

      navigate("/login");

      return;
    }

    fetchCarDetail();
  }, [fetchCarDetail, navigate]);

  if (loading) {
    return (
      <div style={{ padding: 20 }}>
        Loading...
      </div>
    );
  }

  // =========================
  // JIKA DATA TIDAK ADA
  // =========================
  if (!car) {
    return (
      <>
        <Sidebar
          isOpen={sidebarOpen}
          toggleSidebar={toggleSidebar}
        />

        <div
          style={{
            marginLeft: sidebarOpen
              ? "250px"
              : "80px",
            padding: 20,
          }}
        >
          <h2>
            Mobil dengan ID {id} tidak
            ditemukan.
          </h2>

          <p>
            Data tidak tersedia.
          </p>

          <Link to="/">
            ← Kembali ke Home
          </Link>
        </div>
      </>
    );
  }

  // =========================
  // PARSE COLORS
  // =========================
  let colors = [];

  try {
    colors = car.colors
      ? JSON.parse(car.colors)
      : [];
  } catch (error) {
    colors = [];
  }

  return (
    <>
      {/* Sidebar */}
      <Sidebar
        isOpen={sidebarOpen}
        toggleSidebar={toggleSidebar}
      />

      {/* Main */}
      <div
        className="main-content1"
        style={{
          marginLeft: sidebarOpen
            ? "250px"
            : "0px",
          transition:
            "margin-left 0.3s ease",
        }}
      >
        {/* Topbar */}
        <div className="topbar">
          <p>
            Hello,{" "}
            {user ? user.name : "Guest"} 👤
          </p>
        </div>

        {/* Detail Mobil */}
        <div className="car-info-wrapper">
          {/* Gambar */}
          <img
            src={
              car.image ||
              "/default-car.png"
            }
            alt={car.name}
            className="car-image"
          />

          {/* Detail */}
          <div className="car-details">
            <h1>{car.name}</h1>

            <p className="description">
              {car.description}
            </p>

            {/* Colors */}
            <div className="available-color">
              <h4>Available Color</h4>

              <div className="color-options">
                {colors.length === 0 ? (
                  <p>
                    Tidak ada warna
                    tersedia
                  </p>
                ) : (
                  colors.map(
                    (color, index) => (
                      <div
                        key={index}
                        className="color-circle"
                        style={{
                          backgroundColor:
                            color,
                        }}
                        title={color}
                      ></div>
                    )
                  )
                )}
              </div>
            </div>

            {/* Harga */}
            <div className="price-section">
              <div className="new-price">
                Rp.
                {Number(
                  car.price
                ).toLocaleString("id-ID")}
              </div>
            </div>

            {/* Button Jadwal */}
            <button
              className="tradein-button"
              onClick={() =>
                navigate("/jadwal", {
                  state: {
                    carId: car.id,
                  },
                })
              }
            >
              Ajukan Jadwal
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
