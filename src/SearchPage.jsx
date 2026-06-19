import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Sidebar from "./component/Navbar";
import api from "./api";
import "./SearchPage.css";

const carTypes = [
  { label: "SUV", icon: "🚙" },
  { label: "Sedan", icon: "🚗" },
  { label: "Coupe", icon: "🚘" },
  { label: "Convertible", icon: "🏎️" },
  { label: "Van", icon: "🚐" },
  { label: "Truck", icon: "🚚" },
];

export default function SearchPage() {
  const [sidebarOpen, setSidebarOpen] = useState(
    window.innerWidth > 768
  );

  const [selectedType, setSelectedType] = useState(null);
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [utility, setUtility] = useState("");
  const [user, setUser] = useState(null);
  const [userToggled, setUserToggled] = useState(false);

  const navigate = useNavigate();

  useEffect(() => {
    const savedUser = localStorage.getItem("user");

    if (savedUser) {
      setUser(JSON.parse(savedUser));
    }

    const handleResize = () => {
      if (!userToggled) {
        setSidebarOpen(window.innerWidth > 768);
      }
    };

    window.addEventListener("resize", handleResize);

    return () =>
      window.removeEventListener(
        "resize",
        handleResize
      );
  }, [userToggled]);

  const toggleSidebar = () => {
    setSidebarOpen((prev) => !prev);
    setUserToggled(true);
  };

  const handleSearch = async () => {
    if (!user) {
      alert("⚠️ Anda belum login.");
      return;
    }

    try {
      const searchData = {
        userId: user.id,
        carType: selectedType || null,
        minPrice: minPrice
          ? parseFloat(minPrice)
          : null,
        maxPrice: maxPrice
          ? parseFloat(maxPrice)
          : null,
        utility:
          utility.trim() !== ""
            ? utility
            : null,
      };

      // Request menggunakan Axios + JWT
      const response = await api.post(
        "/search",
        searchData
      );

      const cars = Array.isArray(response.data)
        ? response.data
        : [];

      if (cars.length === 0) {
        alert("⚠️ Tidak ada hasil ditemukan.");
      }

      navigate("/results", {
        state: {
          results: cars,
        },
      });
    } catch (error) {
      console.error("Search error:", error);

      alert(
        error.response?.data?.message ||
          "❌ Gagal melakukan pencarian"
      );
    }
  };

  return (
    <div className="search-container">
      <Sidebar
        isOpen={sidebarOpen}
        toggleSidebar={toggleSidebar}
      />

      <div
        className="search-content"
        style={{
          marginLeft: sidebarOpen
            ? "250px"
            : "0px",
          transition: "margin-left 0.3s ease",
        }}
      >
        <div className="topbar">
          <p>
            Hello, {user ? user.name : "Guest"} 👤
          </p>
        </div>

        <h1>Find Most Fit Car</h1>

        {/* CAR TYPE */}
        <div className="section">
          <h3>Car Type</h3>

          <div className="search-page">
            <div className="car-types">
              {carTypes.map((type) => (
                <button
                  key={type.label}
                  onClick={() =>
                    setSelectedType(type.label)
                  }
                  className={`car-type-btn ${
                    selectedType === type.label
                      ? "selected"
                      : ""
                  }`}
                >
                  <div className="car-icon">
                    {type.icon}
                  </div>

                  <div className="car-label">
                    {type.label}
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* PRICE */}
        <div className="section">
          <h3>Price Range</h3>

          <div className="price-range">
            <input
              type="number"
              placeholder="Minimum Price"
              value={minPrice}
              onChange={(e) =>
                setMinPrice(e.target.value)
              }
            />

            <input
              type="number"
              placeholder="Maximum Price"
              value={maxPrice}
              onChange={(e) =>
                setMaxPrice(e.target.value)
              }
            />
          </div>
        </div>

        {/* UTILITY */}
        <div className="section">
          <h3>Utility</h3>

          <textarea
            value={utility}
            onChange={(e) =>
              setUtility(e.target.value)
            }
            placeholder="Describe how the vehicle will be used."
          />
        </div>

        {/* BUTTON */}
        <button
          onClick={handleSearch}
          className="search-button"
        >
          Search
        </button>
      </div>
    </div>
  );
}
