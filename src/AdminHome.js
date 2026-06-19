import React, { useEffect, useState } from "react";
import Sidebar from "./component/Navbar";
import api from "./api";
import "./AdminHome.css";

const formatPrice = (value) =>
  Number(value || 0).toLocaleString("id-ID");

export default function AdminHome({ user, onLogout }) {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [summary, setSummary] = useState(null);
  const [cars, setCars] = useState([]);
  const [users, setUsers] = useState([]);
  const [tradeIns, setTradeIns] = useState([]);
  const [schedules, setSchedules] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const toggleSidebar = () => {
    setSidebarOpen((prev) => !prev);
  };

  useEffect(() => {
    const fetchAdminData = async () => {
      try {
        setLoading(true);
        setError("");

        const [
          summaryResponse,
          carsResponse,
          usersResponse,
          tradeInsResponse,
          schedulesResponse,
        ] = await Promise.all([
          api.get("/admin/summary"),
          api.get("/admin/cars"),
          api.get("/admin/users"),
          api.get("/admin/tradeins"),
          api.get("/admin/schedules"),
        ]);

        setSummary(summaryResponse.data);
        setCars(Array.isArray(carsResponse.data) ? carsResponse.data : []);
        setUsers(Array.isArray(usersResponse.data) ? usersResponse.data : []);
        setTradeIns(
          Array.isArray(tradeInsResponse.data) ? tradeInsResponse.data : []
        );
        setSchedules(
          Array.isArray(schedulesResponse.data) ? schedulesResponse.data : []
        );
      } catch (err) {
        console.error("Gagal mengambil data admin:", err);
        setError(
          err.response?.data?.message ||
            "Gagal mengambil data dashboard admin"
        );
      } finally {
        setLoading(false);
      }
    };

    fetchAdminData();
  }, []);

  return (
    <div className="admin-page">
      <Sidebar
        isOpen={sidebarOpen}
        toggleSidebar={toggleSidebar}
        onLogout={onLogout}
      />

      <main
        className="admin-main"
        style={{
          marginLeft: sidebarOpen ? "250px" : "0px",
          transition: "margin-left 0.3s ease",
        }}
      >
        <div className="admin-topbar">
          <div>
            <h1>Dashboard Admin</h1>
            <p>Kelola data utama sistem REVVUPCARS</p>
          </div>

          <div className="admin-user">
            {user?.name || "Admin"}
          </div>
        </div>

        {loading ? (
          <div className="admin-state">Memuat data admin...</div>
        ) : error ? (
          <div className="admin-state error">{error}</div>
        ) : (
          <>
            <section className="summary-grid">
              <div className="summary-card">
                <span>Total User</span>
                <strong>{summary?.totalUsers || 0}</strong>
              </div>
              <div className="summary-card">
                <span>Total Mobil</span>
                <strong>{summary?.totalCars || 0}</strong>
              </div>
              <div className="summary-card">
                <span>Trade-In</span>
                <strong>{summary?.totalTradeIns || 0}</strong>
              </div>
              <div className="summary-card">
                <span>Jadwal</span>
                <strong>{summary?.totalSchedules || 0}</strong>
              </div>
            </section>

            <section className="admin-section" id="cars">
              <div className="section-heading">
                <h2>Data Mobil</h2>
                <span>{cars.length} data</span>
              </div>

              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>Nama</th>
                      <th>Tipe</th>
                      <th>Harga</th>
                      <th>Rating</th>
                    </tr>
                  </thead>
                  <tbody>
                    {cars.map((car) => (
                      <tr key={car.id}>
                        <td>{car.name}</td>
                        <td>{car.type || "-"}</td>
                        <td>Rp {formatPrice(car.price)}</td>
                        <td>{car.rating || "-"}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            <section className="admin-columns">
              <div className="admin-section" id="users">
                <div className="section-heading">
                  <h2>Data User</h2>
                  <span>{users.length} data</span>
                </div>

                <div className="table-wrap">
                  <table>
                    <thead>
                      <tr>
                        <th>Nama</th>
                        <th>Email</th>
                        <th>Role</th>
                      </tr>
                    </thead>
                    <tbody>
                      {users.map((item) => (
                        <tr key={item.id}>
                          <td>{item.name}</td>
                          <td>{item.email}</td>
                          <td>{item.role}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="admin-section" id="schedules">
                <div className="section-heading">
                  <h2>Data Jadwal</h2>
                  <span>{schedules.length} data</span>
                </div>

                <div className="table-wrap">
                  <table>
                    <thead>
                      <tr>
                        <th>User ID</th>
                        <th>Mobil ID</th>
                        <th>Tanggal</th>
                      </tr>
                    </thead>
                    <tbody>
                      {schedules.map((item) => (
                        <tr key={item.id}>
                          <td>{item.userId}</td>
                          <td>{item.carId || "-"}</td>
                          <td>{item.date}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </section>

            <section className="admin-section" id="tradeins">
              <div className="section-heading">
                <h2>Data Trade-In</h2>
                <span>{tradeIns.length} data</span>
              </div>

              <div className="tradein-list">
                {tradeIns.length === 0 ? (
                  <p className="empty-text">Belum ada data trade-in.</p>
                ) : (
                  tradeIns.map((item) => (
                    <div className="tradein-item" key={item.id}>
                      <strong>Trade-In #{item.id}</strong>
                      <span>Harga Awal: Rp {formatPrice(item.initial_price)}</span>
                      <span>
                        Budget: Rp {formatPrice(item.min_budget)} - Rp{" "}
                        {formatPrice(item.max_budget)}
                      </span>
                      <p>{item.description || "-"}</p>
                    </div>
                  ))
                )}
              </div>
            </section>
          </>
        )}
      </main>
    </div>
  );
}
