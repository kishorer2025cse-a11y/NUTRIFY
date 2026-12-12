const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const mongoose = require('mongoose');

const userRoutes = require('./routes/userRoutes');
const trackRoutes = require('./routes/trackRoutes');
const foodRoutes = require('./routes/foodRoutes');

const app = express();

// Trust first proxy (needed on Render for rate limiting and client IP detection)
app.set('trust proxy', 1);

const allowedOrigins = (process.env.CORS_ORIGIN || process.env.FRONTEND_URL || '')
    .split(',')
    .map((origin) => origin.trim().replace(/\/+$/, ''))
    .filter(Boolean);

const defaultDevOrigins = ['http://localhost:5173', 'http://127.0.0.1:5173', 'http://localhost:4173'];

app.use(express.json());
app.use(helmet());
app.use(
    cors({
        origin: (origin, callback) => {
            if (!origin) {
                return callback(null, true);
            }
            const normalized = origin.replace(/\/+$/, '');
            if (allowedOrigins.length === 0 || allowedOrigins.includes('*')) {
                return callback(null, true);
            }
            if (allowedOrigins.includes(normalized) || defaultDevOrigins.includes(normalized)) {
                return callback(null, true);
            }
            return callback(new Error(`CORS origin not allowed: ${origin}`));
        },
        credentials: true
    })
);

// Homepage & health routes
app.get('/', (req, res) => {
    res.send('Welcome to Nutrify API! Server is running successfully.');
});

app.get('/api/health', (req, res) => {
    res.status(200).json({
        status: 'ok',
        database: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected'
    });
});

// API routes
app.use('/api/users', userRoutes);
app.use('/api/tracks', trackRoutes);
app.use('/api/foods', foodRoutes);

// 404 route
app.use((req, res) => {
    res.status(404).json({ message: 'route not found' });
});

// Error handling
app.use((err, req, res, next) => {
    console.error(err);
    const status = err.message?.startsWith('CORS origin not allowed') ? 403 : (err.status || 500);
    res.status(status).json({
        message: err.message || 'internal server error'
    });
});

module.exports = app;
