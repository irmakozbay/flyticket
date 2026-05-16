const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Ticket = sequelize.define('Ticket', {
  ticket_id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  passenger_name: {
    type: DataTypes.STRING,
    allowNull: false
  },
  passenger_surname: {
    type: DataTypes.STRING,
    allowNull: false
  },
  passenger_email: {
    type: DataTypes.STRING,
    allowNull: false
  },
  flight_id: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  seat_number: {
    type: DataTypes.STRING,
    allowNull: true
  }
}, {
  tableName: 'tickets',
  timestamps: false
});

module.exports = Ticket;