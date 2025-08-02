const { DataTypes } = require('sequelize');
const sequelize = require('../config/db');

const User = sequelize.define('User', {
  email: { type: DataTypes.STRING, unique: true, allowNull: false },
  password: { type: DataTypes.STRING, allowNull: false },
  first_name: DataTypes.STRING,
  last_name: DataTypes.STRING,
  role: { type: DataTypes.ENUM('admin', 'customer'), defaultValue: 'customer' },
  active: { type: DataTypes.BOOLEAN, defaultValue: true }
});

module.exports = User;
