const request = require('supertest');
const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');
const app = require('./app');
const User = require('./user');

// Timeout global de 2 minutos para dar margen a MongoMemoryServer al arrancar
jest.setTimeout(120000);

let mongoServer;

// Configuración de MongoDB en memoria antes de ejecutar los tests de integración
beforeAll(async () => {
  mongoServer = await MongoMemoryServer.create();
  const uri = mongoServer.getUri();
  await mongoose.connect(uri);
}, 120000);

// Limpieza de la colección después de cada prueba para mantener aislamiento
afterEach(async () => {
  if (mongoose.connection.readyState === 1) {
    await User.deleteMany();
  }
});

// Cierre seguro de conexión y detención del servidor en memoria al finalizar
afterAll(async () => {
  if (mongoose.connection.readyState === 1) {
    await mongoose.connection.dropDatabase();
    await mongoose.connection.close();
  }
  if (mongoServer) {
    await mongoServer.stop();
  }
}, 120000);

// --- 1. TESTS UNITARIOS ---
describe('GET /api/hello', () => {
  it('responds with Hello World', async () => {
    const response = await request(app).get('/api/hello');
    expect(response.statusCode).toBe(200);
    expect(response.body.message).toBe('Hello World');
  });
});

describe('POST /api/echo', () => {
  it('responds with the same message', async () => {
    const message = 'Test Message';
    const response = await request(app).post('/api/echo').send({ message });
    expect(response.statusCode).toBe(200);
    expect(response.body.message).toBe(message);
  });
});

// --- 2. TESTS DE INTEGRACIÓN CON MONGODB ---
describe('POST /api/users', () => {
  it('creates a new user', async () => {
    const newUser = { name: 'John Doe', email: 'john@example.com' };
    const response = await request(app).post('/api/users').send(newUser);
    expect(response.statusCode).toBe(201);
    expect(response.body.name).toBe(newUser.name);
  });
});

describe('GET /api/users', () => {
  it('fetches all users', async () => {
    await User.create({ name: 'Alice', email: 'alice@example.com' });
    const response = await request(app).get('/api/users');
    expect(response.statusCode).toBe(200);
    expect(response.body.length).toBe(1);
  });
});

// --- 3. TEST FUNCIONAL (Flujo completo: crear y consultar) ---
describe('User API Functional Test', () => {
  it('should create and fetch a user', async () => {
    const userData = { name: 'Juan', email: 'juan@example.com' };
    const createResponse = await request(app).post('/api/users').send(userData);
    expect(createResponse.statusCode).toBe(201);

    const fetchResponse = await request(app).get('/api/users');
    expect(fetchResponse.statusCode).toBe(200);
    expect(fetchResponse.body[0].email).toBe(userData.email);
  });
});

// --- 4. TDD (Test-Driven Development) ---
describe('TDD for Greeting Endpoint', () => {
  it('should return a greeting message', async () => {
    const response = await request(app).get('/api/greeting');
    expect(response.statusCode).toBe(200);
    expect(response.text).toBe('Greeting');
  });
});
