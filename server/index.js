require('dotenv').config();
const dns = require('dns');
dns.setDefaultResultOrder('ipv4first');
const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors({
    origin: '*',
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'x-gemini-api-key']
}));
app.use(express.json());

// Serve uploads statically
const uploadDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
}
app.use('/uploads', express.static(uploadDir));

// Basic health check
app.get('/', (req, res) => {
    res.send('DocuMinds API is running');
});

// Connect to MongoDB
const connectDB = require('./services/db');
connectDB();

// Init AI Services
const { initGemini } = require('./services/gemini');
const { initPinecone } = require('./services/pinecone');
initGemini();
initPinecone();

// Routes
app.use('/api/documents', require('./routes/documents'));
app.use('/api/chat', require('./routes/chat'));

const server = app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
});

// Graceful shutdown logic
const shutdown = () => {
    console.log('\nShutting down server gracefully...');
    server.close(() => {
        console.log('Server stopped.');
        mongoose.connection.close(false, () => {
            console.log('Database connection closed.');
            process.exit(0);
        });
    });

    // Force shutdown after timeout
    setTimeout(() => {
        console.warn('Could not close connections in time, forcing shutdown');
        process.exit(1);
    }, 5000);
};

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);

server.on('error', (e) => {
    if (e.code === 'EADDRINUSE') {
        console.error(`ERROR: Port ${PORT} is already in use.`);
        console.info(`Try running: Stop-Process -Id (Get-NetTCPConnection -LocalPort ${PORT}).OwningProcess -Force`);
        process.exit(1);
    } else {
        console.error('SERVER ERROR:', e);
        process.exit(1);
    }
});
