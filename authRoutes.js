const express = require('express');
const router = express.Router();
const { register, login } = require('../controllers/authController');

router.post('/customer/register', register);
router.post('/customer/login', login);
router.post('/admin/login', login); // same handler, role checked from DB

module.exports = router;
