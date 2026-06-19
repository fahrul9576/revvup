import React, { useState, useEffect, useCallback } from "react";
import Sidebar from "./component/Navbar";
import { Link, useNavigate } from "react-router-dom";
import api from "./api";
import "./Home.css";

const carTypes = [
  { label: "All", icon: "🌐" },
  { label: "SUV", icon: "🚙" },
  { label: "Sedan", icon: "🚗" },
  { label: "Coupe", icon: "🚘" },
  { label: "Convertible", icon: "🏎️" },
  { label: "Van", icon: "🚐" },
  { label: "Truck", icon: "🚚" },
];

export default function Home() {
  const [cars, setCars] = useState([]);
  const [selectedType, setSelectedType] = useState("All");
  const [sidebarOpen, setSidebarOpen] = useState(
    window.innerWidth > 768
  );
  const [user, setUser] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");

  const navigate = useNavigate();

  // Toggle sidebar
  const toggleSidebar = () => {
    setSidebarOpen(!sidebarOpen);
  };

  // Load data mobil
  // Function fetch cars
  const fetchCars = useCallback(async () => {
    try {
      const response = await api.get("/cars");

      setCars(response.data);
    } catch (error) {
      console.error("❌ Error fetch cars:", error);

      // Token invalid / expired
      if (error.response?.status === 401) {
        alert("Session habis, silakan login kembali");

        localStorage.removeItem("token");
        localStorage.removeItem("user");

        navigate("/login");
      }
    }
  }, [navigate]);

  useEffect(() => {
    // Cek token login
    const token = localStorage.getItem("token");

    if (!token) {
      alert("Silakan login terlebih dahulu");
      navigate("/login");
      return;
    }

    // Ambil data user
    const storedUser = JSON.parse(
      localStorage.getItem("user")
    );

    if (storedUser) {
      setUser(storedUser);
    }

    // Fetch data mobil
    fetchCars();
  }, [fetchCars, navigate]);

  // Search
  const handleSearchChange = (e) => {
    setSearchTerm(e.target.value);
  };

  // Filter mobil
  const filteredCars = cars.filter((car) => {
    const matchesType =
      selectedType === "All" ||
      car.type === selectedType;

    const matchesSearch = car.name
      .toLowerCase()
      .includes(searchTerm.toLowerCase());

    return matchesType && matchesSearch;
  });

  return (
    <div className="home-page">
      {/* Sidebar */}
      <Sidebar
        isOpen={sidebarOpen}
        toggleSidebar={toggleSidebar}
      />

      {/* Main */}
      <main
        className="home-main"
        style={{
          marginLeft: sidebarOpen ? "250px" : "0px",
          transition: "margin-left 0.3s ease",
        }}
      >
        {/* Topbar */}
        <div className="topbar">
          <p>
            Hello, {user ? user.name : "Guest"} 👤
          </p>
        </div>

        {/* Search */}
        <div className="search-filter-bar">
          <div className="search-input-wrapper">
            <span className="search-icon">🔍</span>

            <input
              type="text"
              placeholder="Search for any possible car on the market"
              className="search-input"
              value={searchTerm}
              onChange={handleSearchChange}
            />
          </div>
        </div>

        {/* Filter Tipe */}
        <div className="car-types-wrapper">
          <div className="car-types">
            {carTypes.map((type) => (
              <button
                key={type.label}
                className={`car-type-btn ${
                  selectedType === type.label
                    ? "selected"
                    : ""
                }`}
                onClick={() =>
                  setSelectedType(type.label)
                }
              >
                <span className="icon">
                  {type.icon}
                </span>

                {type.label}
              </button>
            ))}
          </div>
        </div>

        {/* Title */}
        <h2 className="section-title">
          Popular Cars
        </h2>

        {/* Card Mobil */}
        <div className="card-container">
          {filteredCars.length === 0 ? (
            <div className="empty-message">
              No cars found.
            </div>
          ) : (
            filteredCars.map((car) => (
              <div
                key={car.id}
                className="car-card"
              >
                <div className="card-image-wrapper">
                  <img
                    src={
                      car.image ||
                      "/default-car.png"
                    }
                    alt={car.name}
                    className="card-image"
                  />

                  <div className="rating-badge">
                    {car.rating || "N/A"} ⭐
                  </div>
                </div>

                <div className="card-body">
                  <h2>{car.name}</h2>

                  <p className="description">
                    {car.description}
                  </p>

                  <p className="price">
                    Rp.{" "}
                    {Number(
                      car.price
                    ).toLocaleString("id-ID")}
                  </p>

                  {/* Detail */}
                  <Link
                    to={`/car/${car.id}`}
                    state={{ car }}
                    className="detail-link"
                  >
                    View Detail
                  </Link>
                </div>
              </div>
            ))
          )}
        </div>
      </main>
    </div>
  );
}
