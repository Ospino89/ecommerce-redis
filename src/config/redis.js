// src/config/redis.js
const redis = require('redis');

// Configuración del cliente usando variables de entorno o valores por defecto
const client = redis.createClient({
    url: `redis://${process.env.REDIS_HOST || 'localhost'}:${process.env.REDIS_PORT || 6379}`
});

// Manejo de errores de conexión
client.on('error', (err) => {
    console.error('❌ Error de conexión a Redis:', err);
});

client.on('connect', () => {
    console.log('✅ Conectando a Redis...');
});

client.on('ready', () => {
    console.log('🚀 Redis está listo y conectado.');
});

// Función asíncrona para conectar al iniciar
(async () => {
    try {
        await client.connect();
    } catch (error) {
        console.error('Fallo al conectar a Redis:', error);
    }
})();

module.exports = client;