const { Sequelize } = require("sequelize");
require("dotenv").config();

// ===============================
// KONFIGURASI KONEKSI DATABASE
// ===============================
const sequelize = new Sequelize(
  process.env.DB_NAME,
  process.env.DB_USER,
  process.env.DB_PASS,
  {
    host: process.env.DB_HOST,
    port: process.env.DB_PORT,
    dialect: "mysql",

    logging: false, // matikan log SQL di terminal

    pool: {
      max: 5,
      min: 0,
      acquire: 30000,
      idle: 10000,
    },
  }
);

// ===============================
// TEST KONEKSI DATABASE
// ===============================
async function connectDB() {
  try {
    await sequelize.authenticate();

    console.log("✅ Database berhasil terkoneksi menggunakan Sequelize");
  } catch (error) {
    console.error("❌ Gagal koneksi database:", error);
  }
}

connectDB();

// ===============================
// EXPORT SEQUELIZE
// ===============================
module.exports = sequelize;