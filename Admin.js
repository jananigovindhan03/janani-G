const mongoose = require('mongoose');
const Sequelize = require('sequelize'); // PostgreSQL/SQL

const adminSchema = new mongoose.Schema({
  username: { type: String, required: true, unique: true },
  password: { type: String, required: true }
});

module.exports = mongoose.model('Admin', adminSchema);
