const jwt = require('jsonwebtoken');

// The JWT secret should match the one in .env
const JWT_SECRET = 'vuelavuela_super_secret_key_2025_change_in_production'; // From .env file

// Create a test admin token
const adminPayload = {
  id: 1,
  nombre: "Samuel",
  apellido: "Herrera", 
  correo: "samuelherreraosorio@gmail.com",
  tipo: "admin",  // This is the key field
  iat: Math.floor(Date.now() / 1000),
  exp: Math.floor(Date.now() / 1000) + (60 * 60) // 1 hour
};

const token = jwt.sign(adminPayload, JWT_SECRET);
console.log('Generated JWT token:');
console.log(token);

// Verify the token
try {
  const decoded = jwt.verify(token, JWT_SECRET);
  console.log('\nDecoded token:');
  console.log(JSON.stringify(decoded, null, 2));
} catch (error) {
  console.error('Token verification failed:', error.message);
}