
const express = require('express');
const helmet = require('helmet');
const cors = require('cors');

const userRoutes = require('./routes/userRoutes');
const trackRoutes = require('./routes/trackRoutes');
const foodRoutes = require('./routes/foodRoutes');

const app = express();

app.use(express.json());
app.use(helmet());
app.use(cors());

// Homepage route
app.get('/', (req, res) => {
    res.send('Welcome to Nutrify API! Server is running successfully.');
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
    res.status(err.status || 500).json({
        message: err.message || 'internal server error'
    });
});

module.exports = app;
