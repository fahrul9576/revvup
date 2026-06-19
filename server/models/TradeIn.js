const { DataTypes } = require("sequelize");
const sequelize = require("../db");

const TradeIn = sequelize.define("TradeIn", {
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true,
  },

  initial_price: {
    type: DataTypes.INTEGER,
  },

  min_budget: {
    type: DataTypes.INTEGER,
  },

  max_budget: {
    type: DataTypes.INTEGER,
  },

  description: {
    type: DataTypes.TEXT,
  },

  car_image: {
    type: DataTypes.STRING,
  },
}, {
  tableName: "tradeins",
  timestamps: false,
});

module.exports = TradeIn;