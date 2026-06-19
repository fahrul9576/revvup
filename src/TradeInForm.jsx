import React, { useState, useEffect } from "react";
import Sidebar from "./component/Navbar";
import { useNavigate } from "react-router-dom";
import api from "./api";
import "./TradeInForm.css";

export default function TradeInForm() {
  const navigate = useNavigate();

  const [carImageFile, setCarImageFile] = useState(null);
  const [initialPriceRaw, setInitialPriceRaw] = useState("");
  const [minBudget, setMinBudget] = useState("");
  const [maxBudget, setMaxBudget] = useState("");
  const [description, setDescription] = useState("");

  const [isPreview, setIsPreview] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [user, setUser] = useState(null);

  useEffect(() => {
    const token = localStorage.getItem("token");

    if (!token) {
      alert("Silakan login terlebih dahulu");
      navigate("/login");
      return;
    }

    const savedUser = localStorage.getItem("user");

    if (savedUser) {
      setUser(JSON.parse(savedUser));
    }
  }, [navigate]);

  const toggleSidebar = () => {
    setSidebarOpen(!sidebarOpen);
  };

  const handleImageChange = (e) => {
    setCarImageFile(e.target.files[0] || null);
  };

  const handleInitialPriceChange = (e) => {
    setInitialPriceRaw(
      e.target.value.replace(/\D/g, "")
    );
  };

  const handleReview = () => {
    if (
      !carImageFile ||
      !initialPriceRaw ||
      !minBudget ||
      !maxBudget ||
      !description
    ) {
      alert("Harap lengkapi semua data");
      return;
    }

    if (parseInt(minBudget) > parseInt(maxBudget)) {
      alert(
        "Minimum budget tidak boleh lebih besar dari maksimum budget"
      );
      return;
    }

    setIsPreview(true);
  };

  const handleBack = () => {
    setIsPreview(false);
  };

  const handleSubmit = async () => {
    try {
      const formData = new FormData();

      formData.append("carImage", carImageFile);
      formData.append("initialPrice", initialPriceRaw);
      formData.append("minBudget", minBudget);
      formData.append("maxBudget", maxBudget);
      formData.append("description", description);

      const res = await api.post(
        "/tradein",
        formData,
        {
          headers: {
            "Content-Type":
              "multipart/form-data",
          },
        }
      );

      alert("Trade-in berhasil disimpan");

      navigate(
        `/tradein-result/${res.data.tradein.id}`
      );
    } catch (err) {
      console.error(
        "❌ Error submit tradein:",
        err
      );

      if (err.response?.status === 401) {
        alert(
          "Session habis, silakan login kembali"
        );

        localStorage.removeItem("token");
        localStorage.removeItem("user");

        navigate("/login");
      } else {
        alert("Gagal menyimpan trade-in");
      }
    }
  };

  const priceOptions = [
    "",
    "50000000",
    "100000000",
    "150000000",
    "200000000",
    "250000000",
    "300000000",
    "400000000",
    "500000000",
  ];

  return (
    <div className="search-container1">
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
        }}
      >
        <div className="topbar">
          <p>
            Hello,{" "}
            {user ? user.name : "Guest"} 👤
          </p>
        </div>

        <div className="tradein-container">
          {isPreview ? (
            <div className="tradein-preview-container">
              <h2>Pratinjau Mobil Anda</h2>

              <p>
                <strong>
                  Nama File Gambar:
                </strong>{" "}
                {carImageFile?.name}
              </p>

              {carImageFile && (
                <img
                  src={URL.createObjectURL(
                    carImageFile
                  )}
                  alt="Preview Mobil"
                  className="preview-image"
                />
              )}

              <p>
                <strong>Harga Awal:</strong>
                Rp{" "}
                {parseInt(
                  initialPriceRaw
                ).toLocaleString("id-ID")}
              </p>

              <p>
                <strong>Budget:</strong>
                Rp{" "}
                {parseInt(
                  minBudget
                ).toLocaleString("id-ID")}
                {" - "}
                Rp{" "}
                {parseInt(
                  maxBudget
                ).toLocaleString("id-ID")}
              </p>

              <p>
                <strong>
                  Deskripsi Mobil:
                </strong>
              </p>

              <p>{description}</p>

              <div
                style={{
                  marginTop: "20px",
                  display: "flex",
                  gap: "10px",
                }}
              >
                <button onClick={handleBack}>
                  Kembali
                </button>

                <button onClick={handleSubmit}>
                  Submit Trade-In
                </button>
              </div>
            </div>
          ) : (
            <>
              <h2 className="tradein-title">
                Form Trade-In Mobil
              </h2>

              <div className="tradein-group upload-file">
                <label>
                  Upload Gambar Mobil
                </label>

                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageChange}
                />

                {carImageFile && (
                  <img
                    src={URL.createObjectURL(
                      carImageFile
                    )}
                    alt="Preview"
                    className="preview-image"
                  />
                )}
              </div>

              <div className="tradein-group">
                <label>
                  Harga Awal Mobil
                </label>

                <input
                  type="text"
                  placeholder="Masukkan harga awal kendaraan"
                  value={initialPriceRaw}
                  onChange={
                    handleInitialPriceChange
                  }
                />
              </div>

              <div className="tradein-group">
                <h3>Price Range</h3>

                <div className="tradein-price-range">
                  <select
                    value={minBudget}
                    onChange={(e) =>
                      setMinBudget(
                        e.target.value
                      )
                    }
                  >
                    <option value="">
                      Minimum Price
                    </option>

                    {priceOptions.map(
                      (price, idx) => (
                        <option
                          key={idx}
                          value={price}
                        >
                          {price
                            ? `Rp ${parseInt(
                                price
                              ).toLocaleString(
                                "id-ID"
                              )}`
                            : ""}
                        </option>
                      )
                    )}
                  </select>

                  <span>To</span>

                  <select
                    value={maxBudget}
                    onChange={(e) =>
                      setMaxBudget(
                        e.target.value
                      )
                    }
                  >
                    <option value="">
                     Maximum Price
                    </option>

                    {priceOptions.map(
                      (price, idx) => (
                        <option
                          key={idx}
                          value={price}
                        >
                          {price
                            ? `Rp ${parseInt(
                                price
                              ).toLocaleString(
                                "id-ID"
                              )}`
                            : ""}
                        </option>
                      )
                    )}
                  </select>
                </div>
              </div>

              <div className="tradein-group">
                <label>
                  Deskripsi Mobil
                </label>

                <textarea
                  placeholder="Jelaskan deskripsi kendaraan"
                  value={description}
                  onChange={(e) =>
                    setDescription(
                      e.target.value
                    )
                  }
                ></textarea>
              </div>

              <button
                className="tradein-review-button"
                onClick={handleReview}
              >
                Review
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
