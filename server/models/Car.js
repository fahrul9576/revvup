const { DataTypes } = require("sequelize");
const sequelize = require("../db");

const Car = sequelize.define(
  "Car",
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },

    name: {
      type: DataTypes.STRING,
      allowNull: false,
    },

    type: {
      type: DataTypes.STRING,
    },

    price: {
      type: DataTypes.INTEGER,
    },

    utility: {
      type: DataTypes.TEXT,
    },

    description: {
      type: DataTypes.TEXT,
    },

    image: {
      type: DataTypes.STRING,
    },

    rating: {
      type: DataTypes.FLOAT,
      defaultValue: 4.5,
    },

    colors: {
      type: DataTypes.TEXT,
    },
  },
  {
    tableName: "cars",
    timestamps: false,
  }
);

module.exports = Car;