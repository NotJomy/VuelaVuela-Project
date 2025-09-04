const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const userRoutes = require('./routes/users');

const app = express();

// Middlewares
app.use(cors());
app.use(morgan('combined'));
app.use(express.json());

// Routes
app.use('/api', userRoutes);

// Ruta de prueba
app.get('/', (req, res) => {
  res.json({ message: 'API CRUD con Node.js y PostgreSQL' });
});

// Manejo de errores 404 - CORREGIDO
app.use((req, res, next) => {
  res.status(404).json({ 
    success: false,
    message: 'Ruta no encontrada' 
  });
});

// Manejo de errores global
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({
    success: false,
    message: 'Error interno del servidor',
    error: process.env.NODE_ENV === 'development' ? err.message : {}
  });
});

module.exports = app;