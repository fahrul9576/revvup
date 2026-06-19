const { DataTypes } = require("sequelize");
const sequelize = require("../db");

const UserSchedule = sequelize.define("UserSchedule", {
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true,
  },

  user_id: {
    type: DataTypes.INTEGER,
  },

  schedule_date: {
    type: DataTypes.DATEONLY,
  },

  car_id: {
    type: DataTypes.INTEGER,
  },
}, {
  tableName: "user_schedules",
  timestamps: false,
});

module.exports = UserSchedule;