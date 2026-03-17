const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Load Routes
const authRoutes = require('./routes/auth');
const courseRoutes = require('./routes/course');
const scheduleRoutes = require('./routes/schedule');
const adminRoutes = require('./routes/admin');

// Routes Middleware
app.use('/api/auth', authRoutes);
app.use('/api/course', courseRoutes);
app.use('/api/schedule', scheduleRoutes);
app.use('/api/admin', adminRoutes);

app.get('/', (req, res) => {
  res.send('Student Stress Releaser API is running...');
});

// Database Connection
mongoose.connect(process.env.MONGO_URI)
.then(() => console.log('MongoDB connected successfully'))
.catch(err => console.error('MongoDB connection error:', err));

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
