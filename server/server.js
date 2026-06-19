const express = require("express");
const cors = require("cors");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const multer = require("multer");
const path = require("path");
const { Op } = require("sequelize");
require("dotenv").config();


const sequelize = require("./db");

const User = require("./models/User");
const Car = require("./models/Car");
const SearchLog = require("./models/SearchLog");
const TradeIn = require("./models/TradeIn");
const UserSchedule = require("./models/UserSchedule");


const authMiddleware = require("./middleware/authMiddleware");
const adminMiddleware = require("./middleware/adminMiddleware");


const app = express();

const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());
app.use("/uploads", express.static(path.join(__dirname, "uploads")));


const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, path.join(__dirname, "uploads"));
  },
  filename: (req, file, cb) => {
    const safeName = file.originalname.replace(/[^a-zA-Z0-9._-]/g, "_");
    cb(null, `${Date.now()}_${safeName}`);
  },
});

const upload = multer({
  storage,
  limits: {
    fileSize: 10 * 1024 * 1024,
  },
});


sequelize
  .authenticate()
  .then(() => {
    console.log("✅ Database connected using Sequelize");
  })
  .catch((err) => {
    console.error("❌ Database connection failed:", err);
  });


app.get("/", (req, res) => {
  res.json({
    message: "Backend berjalan menggunakan Express + Sequelize 🚀",
  });
});

// =======================
// REGISTER
// =======================
app.post("/register", async (req, res) => {
  try {
    const {
      name,
      email,
      password,
      paymentMethod,
    } = req.body;

    // Validasi input
    if (
      !name ||
      !email ||
      !password ||
      !paymentMethod
    ) {
      return res.status(400).json({
        message: "Semua field wajib diisi",
      });
    }

    // Cek email
    const existingUser = await User.findOne({
      where: { email },
    });

    if (existingUser) {
      return res.status(400).json({
        message: "Email sudah terdaftar",
      });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(
      password,
      10
    );

    // Simpan user
    await User.create({
      name,
      email,
      password: hashedPassword,
      payment_method: paymentMethod,
      role: "user",
    });

    res.status(201).json({
      message: "Registrasi berhasil",
    });
  } catch (error) {
    console.error("❌ Register Error:", error);

    res.status(500).json({
      message: "Terjadi kesalahan server",
    });
  }
});

// =======================
// LOGIN
// =======================
app.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    // Validasi
    if (!email || !password) {
      return res.status(400).json({
        message: "Email dan password wajib diisi",
      });
    }

    // Cari user
    const user = await User.findOne({
      where: { email },
    });

    // User tidak ditemukan
    if (!user) {
      return res.status(401).json({
        message: "Email tidak ditemukan",
      });
    }

    // Cek password
    const isMatch = await bcrypt.compare(
      password,
      user.password
    );

    if (!isMatch) {
      return res.status(401).json({
        message: "Password salah",
      });
    }

    // Generate JWT
    const token = jwt.sign(
      {
        id: user.id,
        email: user.email,
        role: user.role,
      },
      process.env.JWT_SECRET,
      {
        expiresIn: "1d",
      }
    );

    // Hilangkan password
    const userData = {
      id: user.id,
      name: user.name,
      email: user.email,
      payment_method: user.payment_method,
      role: user.role,
    };

    // Response
    res.status(200).json({
      message: "Login berhasil",
      token,
      user: userData,
    });
  } catch (error) {
    console.error("❌ Login Error:", error);

    res.status(500).json({
      message: "Terjadi kesalahan server",
    });
  }
});

// =======================
// GET DATA MOBIL
// =======================
app.get(
  "/cars",
  authMiddleware,
  async (req, res) => {
    try {
      const cars = await Car.findAll();

      res.status(200).json(cars);
    } catch (error) {
      console.error("❌ Error get cars:", error);

      res.status(500).json({
        message: "Gagal mengambil data mobil",
      });
    }
  }
);

// =======================
// GET DETAIL MOBIL
// =======================
app.get(
  "/cars/:id",
  authMiddleware,
  async (req, res) => {
    try {
      const car = await Car.findByPk(req.params.id);

      if (!car) {
        return res.status(404).json({
          message: "Mobil tidak ditemukan",
        });
      }

      res.status(200).json(car);
    } catch (error) {
      console.error("âŒ Error get car detail:", error);

      res.status(500).json({
        message: "Gagal mengambil detail mobil",
      });
    }
  }
);

// =======================
// SEARCH MOBIL
// =======================
app.post(
  "/search",
  authMiddleware,
  async (req, res) => {
    try {
      const {
        userId,
        carType,
        minPrice,
        maxPrice,
        utility,
      } = req.body;

      const where = {};

      if (carType) {
        where.type = carType;
      }

      if (minPrice !== null || maxPrice !== null) {
        where.price = {};

        if (minPrice !== null) {
          where.price[Op.gte] = Number(minPrice);
        }

        if (maxPrice !== null) {
          where.price[Op.lte] = Number(maxPrice);
        }
      }

      if (utility) {
        where.utility = {
          [Op.like]: `%${utility}%`,
        };
      }

      await SearchLog.create({
        user_id: userId || req.user.id,
        type: carType,
        min_price: minPrice,
        max_price: maxPrice,
        utility,
      });

      const cars = await Car.findAll({ where });

      res.status(200).json(cars);
    } catch (error) {
      console.error("âŒ Search Error:", error);

      res.status(500).json({
        message: "Gagal melakukan pencarian",
      });
    }
  }
);

// =======================
// SIMPAN TRADE-IN
// =======================
app.post(
  "/tradein",
  authMiddleware,
  upload.single("carImage"),
  async (req, res) => {
    try {
      const {
        initialPrice,
        minBudget,
        maxBudget,
        description,
      } = req.body;

      if (
        !req.file ||
        !initialPrice ||
        !minBudget ||
        !maxBudget ||
        !description
      ) {
        return res.status(400).json({
          message: "Semua data trade-in wajib diisi",
        });
      }

      const tradein = await TradeIn.create({
        initial_price: Number(initialPrice),
        min_budget: Number(minBudget),
        max_budget: Number(maxBudget),
        description,
        car_image: req.file.filename,
      });

      res.status(201).json({
        message: "Trade-in berhasil disimpan",
        tradein,
      });
    } catch (error) {
      console.error("âŒ Trade-in Error:", error);

      res.status(500).json({
        message: "Gagal menyimpan trade-in",
      });
    }
  }
);

// =======================
// GET TRADE-IN
// =======================
app.get(
  "/tradein/:id",
  authMiddleware,
  async (req, res) => {
    try {
      const tradein = await TradeIn.findByPk(req.params.id);

      if (!tradein) {
        return res.status(404).json({
          message: "Data trade-in tidak ditemukan",
        });
      }

      res.status(200).json({ tradein });
    } catch (error) {
      console.error("âŒ Get Trade-in Error:", error);

      res.status(500).json({
        message: "Gagal mengambil trade-in",
      });
    }
  }
);

// =======================
// REKOMENDASI TRADE-IN
// =======================
app.get(
  "/tradein/:id/suggestions",
  authMiddleware,
  async (req, res) => {
    try {
      const tradein = await TradeIn.findByPk(req.params.id);

      if (!tradein) {
        return res.status(404).json({
          message: "Data trade-in tidak ditemukan",
        });
      }

      const recommendedCars = await Car.findAll({
        where: {
          price: {
            [Op.between]: [
              tradein.min_budget,
              tradein.max_budget,
            ],
          },
        },
      });

      res.status(200).json({ recommendedCars });
    } catch (error) {
      console.error("âŒ Suggestions Error:", error);

      res.status(500).json({
        message: "Gagal mengambil rekomendasi mobil",
      });
    }
  }
);

// =======================
// GET JADWAL
// =======================
app.get(
  "/api/schedules",
  authMiddleware,
  async (req, res) => {
    try {
      const schedules = await UserSchedule.findAll();

      const mappedSchedules = schedules.map((item) => ({
        id: item.id,
        userId: item.user_id,
        date: item.schedule_date,
        carId: item.car_id,
      }));

      res.status(200).json(mappedSchedules);
    } catch (error) {
      console.error("âŒ Get schedules Error:", error);

      res.status(500).json({
        message: "Gagal mengambil jadwal",
      });
    }
  }
);

// =======================
// SIMPAN JADWAL
// =======================
app.post(
  "/api/schedules",
  authMiddleware,
  async (req, res) => {
    try {
      const { date, userId, carId } = req.body;

      if (!date || !userId) {
        return res.status(400).json({
          message: "Tanggal dan user wajib diisi",
        });
      }

      const existingSchedule = await UserSchedule.findOne({
        where: {
          schedule_date: date,
        },
      });

      if (existingSchedule) {
        return res.status(400).json({
          message: "Tanggal ini sudah diajukan",
        });
      }

      const schedule = await UserSchedule.create({
        user_id: userId,
        schedule_date: date,
        car_id: carId || null,
      });

      res.status(201).json({
        message: "Jadwal berhasil diajukan",
        schedule: {
          id: schedule.id,
          userId: schedule.user_id,
          date: schedule.schedule_date,
          carId: schedule.car_id,
        },
      });
    } catch (error) {
      console.error("âŒ Create schedule Error:", error);

      res.status(500).json({
        message: "Gagal menyimpan jadwal",
      });
    }
  }
);

// =======================
// ADMIN: DASHBOARD SUMMARY
// =======================
app.get(
  "/admin/summary",
  authMiddleware,
  adminMiddleware,
  async (req, res) => {
    try {
      const [
        totalUsers,
        totalCars,
        totalTradeIns,
        totalSchedules,
      ] = await Promise.all([
        User.count(),
        Car.count(),
        TradeIn.count(),
        UserSchedule.count(),
      ]);

      res.status(200).json({
        totalUsers,
        totalCars,
        totalTradeIns,
        totalSchedules,
      });
    } catch (error) {
      console.error("Admin summary error:", error);

      res.status(500).json({
        message: "Gagal mengambil ringkasan admin",
      });
    }
  }
);

// =======================
// ADMIN: GET USERS
// =======================
app.get(
  "/admin/users",
  authMiddleware,
  adminMiddleware,
  async (req, res) => {
    try {
      const users = await User.findAll({
        attributes: [
          "id",
          "name",
          "email",
          "payment_method",
          "role",
        ],
      });

      res.status(200).json(users);
    } catch (error) {
      console.error("Admin get users error:", error);

      res.status(500).json({
        message: "Gagal mengambil data user",
      });
    }
  }
);

// =======================
// ADMIN: GET CARS
// =======================
app.get(
  "/admin/cars",
  authMiddleware,
  adminMiddleware,
  async (req, res) => {
    try {
      const cars = await Car.findAll();

      res.status(200).json(cars);
    } catch (error) {
      console.error("Admin get cars error:", error);

      res.status(500).json({
        message: "Gagal mengambil data mobil admin",
      });
    }
  }
);

// =======================
// ADMIN: GET TRADE-INS
// =======================
app.get(
  "/admin/tradeins",
  authMiddleware,
  adminMiddleware,
  async (req, res) => {
    try {
      const tradeins = await TradeIn.findAll();

      res.status(200).json(tradeins);
    } catch (error) {
      console.error("Admin get trade-ins error:", error);

      res.status(500).json({
        message: "Gagal mengambil data trade-in",
      });
    }
  }
);

// =======================
// ADMIN: GET SCHEDULES
// =======================
app.get(
  "/admin/schedules",
  authMiddleware,
  adminMiddleware,
  async (req, res) => {
    try {
      const schedules = await UserSchedule.findAll();

      const mappedSchedules = schedules.map((item) => ({
        id: item.id,
        userId: item.user_id,
        date: item.schedule_date,
        carId: item.car_id,
      }));

      res.status(200).json(mappedSchedules);
    } catch (error) {
      console.error("Admin get schedules error:", error);

      res.status(500).json({
        message: "Gagal mengambil data jadwal",
      });
    }
  }
);

// =======================
// TEST PROTECTED ROUTE
// =======================
app.get(
  "/profile",
  authMiddleware,
  async (req, res) => {
    res.json({
      message: "Akses berhasil",
      user: req.user,
    });
  }
);

// =======================
// START SERVER
// =======================
app.listen(PORT, () => {
  console.log(
    `🚀 Server berjalan di http://localhost:${PORT}`
  );
});
