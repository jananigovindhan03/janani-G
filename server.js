require('dotenv').config();
// 🔧 Import Required Modules
const express = require('express');
const { Sequelize, DataTypes } = require('sequelize');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
require('dotenv').config();

// 🛠 Setup Express App
const app = express();
app.use(express.json());

// 🌐 Connect to PostgreSQL via Sequelize
const sequelize = new Sequelize(process.env.DATABASE_URL, {
  dialect: 'postgres',
  logging: false
});

// 👤 User Model
const User = sequelize.define('User', {
  email: { type: DataTypes.STRING, unique: true, allowNull: false },
  password: { type: DataTypes.STRING, allowNull: false },
  first_name: DataTypes.STRING,
  last_name: DataTypes.STRING,
  role: { type: DataTypes.ENUM('admin', 'customer'), defaultValue: 'customer' },
  active: { type: DataTypes.BOOLEAN, defaultValue: true }
});

// 📦 Product Model
const Product = sequelize.define('Product', {
  name: { type: DataTypes.STRING, allowNull: false },
  description: DataTypes.TEXT,
  price: {
    type: DataTypes.FLOAT,
    allowNull: false,
    validate: { min: 0.01 }
  },
  stock_quantity: {
    type: DataTypes.INTEGER,
    allowNull: false,
    validate: { min: 0 }
  }
});

// 🔐 Auth Middleware
const auth = (req, res, next) => {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) return res.status(401).json({ message: 'Missing token' });
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;
    next();
  } catch {
    res.status(403).json({ message: 'Invalid token' });
  }
};

// 🛡 Role Check Middleware
const roleCheck = (role) => {
  return (req, res, next) => {
    if (req.user.role !== role) {
      return res.status(403).json({ message: 'Access denied' });
    }
    next();
  };
};

// 🚪 Login Route (for testing)
app.post('/api/auth/login', async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ where: { email } });
  if (!user || !await bcrypt.compare(password, user.password)) {
    return res.status(401).json({ message: 'Invalid credentials' });
  }
  const token = jwt.sign({ id: user.id, role: user.role }, process.env.JWT_SECRET, { expiresIn: '1d' });
  res.json({ token });
});

// 🧠 Product Controller (inside server.js for now)
app.get('/api/products', async (req, res) => {
  const products = await Product.findAll();
  res.json(products);
});

app.get('/api/products/:id', async (req, res) => {
  const product = await Product.findByPk(req.params.id);
  if (!product) return res.status(404).json({ message: 'Not found' });
  res.json(product);
});

app.post('/api/products', auth, roleCheck('admin'), async (req, res) => {
  try {
    const { name, description, price, stock_quantity } = req.body;
    const product = await Product.create({ name, description, price, stock_quantity });
    res.status(201).json(product);
  } catch (err) {
    res.status(400).json({ message: 'Invalid input', error: err.message });
  }
});

app.put('/api/products/:id', auth, roleCheck('admin'), async (req, res) => {
  const product = await Product.findByPk(req.params.id);
  if (!product) return res.status(404).json({ message: 'Not found' });
  try {
    await product.update(req.body);
    res.json(product);
  } catch (err) {
    res.status(400).json({ message: 'Update failed', error: err.message });
  }
});

app.delete('/api/products/:id', auth, roleCheck('admin'), async (req, res) => {
  const product = await Product.findByPk(req.params.id);
  if (!product) return res.status(404).json({ message: 'Not found' });
  await product.destroy();
  res.json({ message: 'Product deleted' });
});

// ✅ Sync DB and Seed Admin
sequelize.sync({ alter: true }).then(async () => {
  const existing = await User.findOne({ where: { email: 'admin@example.com' } });
  if (!existing) {
    await User.create({
      email: 'admin@example.com',
      password: await bcrypt.hash('admin123', 10),
      first_name: 'Admin',
      last_name: 'User',
      role: 'admin'
    });
    console.log('✅ Admin user created');
  }

  app.listen(5000, () => console.log('🚀 Server running at http://localhost:5000'));
});
// ✅ Start the Server
const PORT = process.env.PORT || 5001;

sequelize.authenticate()
  .then(() => {
    console.log('✅ Database connected successfully!');
    app.listen(PORT, () => {
      console.log(`✅ Server running on port ${PORT}`);
    });
  })
  .catch((err) => {
    console.error('❌ Unable to connect to the database:', err);
  });

