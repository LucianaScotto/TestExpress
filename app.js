// Importación de Express y del modelo User
const express = require('express');
const User = require('./user');

const app = express();

// Middleware para interpretar cuerpos de solicitud en formato JSON
app.use(express.json());

// 1. Endpoint GET /api/hello (Test unitario)
app.get('/api/hello', (req, res) => {
  res.status(200).json({ message: 'Hello World' });
});

// 2. Endpoint POST /api/echo (Test unitario)
app.post('/api/echo', (req, res) => {
  const { message } = req.body;
  res.status(200).json({ message });
});

// 3. Endpoint POST /api/users: Crea un usuario en MongoDB (Test de integración)
app.post('/api/users', async (req, res) => {
  const { name, email } = req.body;
  try {
    const user = new User({ name, email });
    await user.save();
    res.status(201).json(user);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// 4. Endpoint GET /api/users: Lista todos los usuarios almacenados (Test de integración)
app.get('/api/users', async (req, res) => {
  const users = await User.find();
  res.status(200).json(users);
});

// 5. Endpoint GET /api/greeting: Implementado aplicando ciclo TDD
app.get('/api/greeting', (req, res) => {
  res.status(200).send('Greeting');
});

// Exportamos app sin levantar el puerto aquí para que Supertest pueda probarla
module.exports = app;
