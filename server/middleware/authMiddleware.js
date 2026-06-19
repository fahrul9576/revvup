const jwt = require("jsonwebtoken");
require("dotenv").config();

const authMiddleware = (req, res, next) => {
  // Ambil token dari header Authorization
  const authHeader = req.headers.authorization;

  // Cek apakah token ada
  if (!authHeader) {
    return res.status(401).json({
      message: "Akses ditolak. Token tidak ditemukan",
    });
  }

  // Format token: Bearer TOKEN
  const token = authHeader.split(" ")[1];

  // Jika token kosong
  if (!token) {
    return res.status(401).json({
      message: "Token tidak valid",
    });
  }

  try {
    // Verifikasi token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Simpan data user hasil decode ke request
    req.user = decoded;

    // Lanjut ke endpoint berikutnya
    next();

  } catch (error) {
    console.error("❌ JWT Error:", error);

    return res.status(403).json({
      message: "Token tidak valid atau kadaluarsa",
    });
  }
};

module.exports = authMiddleware;