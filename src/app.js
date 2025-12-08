const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3005;

// Middleware
app.use(cors());
app.use(express.json());

// Простое логирование middleware
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.originalUrl}`);
  next();
});

// Подключение к MongoDB
mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/library')
  .then(() => console.log('Connected to MongoDB'))
  .catch(err => console.error('MongoDB connection error:', err));

// Базовые роуты для проверки
app.get('/', (req, res) => {
  res.json({ message: 'Library API is running!' });
});

// Роуты для книг (временно)
app.get('/api/books', (req, res) => {
  res.json({ message: 'Books endpoint' });
});

// Роуты для пользователей (временно)
app.get('/api/users', (req, res) => {
  res.json({ message: 'Users endpoint' });
});

// Обработка 404
app.use((req, res) => {
  res.status(404).json({ error: 'Route not found' });
});

// Обработка ошибок
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Internal server error' });
});

// Запуск сервера
app.listen(PORT, () => {
  console.log(`Server is running on http://127.0.0.1:${PORT}`);
});