const express = require('express');
const path = require('path');
const { PORT } = require('./config/constants');

const app = express();

// Middleware
app.use(express.json());

// CORS para desarrollo
app.use((req, res, next) => {
    res.header('Access-Control-Allow-Origin', '*');
    res.header('Access-Control-Allow-Headers', 'Content-Type');
    res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE');
    next();
});

// Servir archivos estáticos
app.use(express.static(path.join(__dirname, '../public')));

// Routes
const productsRouter = require('./routes/products');
const simulateRouter = require('./routes/simulate');
const configRouter = require('./routes/config');

app.use('/api/products', productsRouter);
app.use('/api/simulate', simulateRouter);
app.use('/api/config', configRouter);

// Health check
app.get('/health', (req, res) => {
    res.json({ 
        status: 'ok', 
        timestamp: new Date().toISOString() 
    });
});

// 404 handler
app.use((req, res) => {
    res.status(404).json({ error: 'Endpoint no encontrado' });
});

// Error handler
app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).json({ error: 'Error interno del servidor' });
});

// Start server (solo en desarrollo local)
if (require.main === module) {
    app.listen(PORT, () => {
        console.log(`\n🚀 Calculadora de Préstamos corriendo en http://localhost:${PORT}\n`);
        console.log('📊 Endpoints disponibles:');
        console.log('   GET  /api/products');
        console.log('   GET  /api/products/:productId');
        console.log('   GET  /api/products/:productId/options');
        console.log('   POST /api/simulate');
        console.log('\n🔧 Endpoints de configuración:');
        console.log('   GET  /api/config/products');
        console.log('   GET  /api/config/amounts');
        console.log('   GET  /api/config/terms');
        console.log('   GET  /api/config/fees');
        console.log('   GET  /api/config/fee-configs\n');
    });
}

module.exports = app;
