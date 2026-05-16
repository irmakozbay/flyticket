const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Flight = sequelize.define('Flight', {
  flight_id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  from_city: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  to_city: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  departure_time: {
    type: DataTypes.DATE,
    allowNull: false
  },
  arrival_time: {
    type: DataTypes.DATE,
    allowNull: false
  },
  price: {
    type: DataTypes.FLOAT,
    allowNull: false
  },
  seats_total: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  seats_available: {
    type: DataTypes.INTEGER,
    allowNull: false
  }
}, {
  tableName: 'flights',
  timestamps: false
});

module.exports = Flight;