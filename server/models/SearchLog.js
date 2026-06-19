const { DataTypes } = require("sequelize");
const sequelize = require("../db");

const SearchLog = sequelize.define("SearchLog", {
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true,
  },

  user_id: {
    type: DataTypes.INTEGER,
  },

  type: {
    type: DataTypes.STRING,
  },

  min_price: {
    type: DataTypes.INTEGER,
  },

  max_price: {
    type: DataTypes.INTEGER,
  },

  utility: {
    type: DataTypes.TEXT,
  },

  created_at: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW,
  },
}, {
  tableName: "search_logs",
  timestamps: false,
});

module.exports = SearchLog;