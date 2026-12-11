const express = require('express');
const helmet = require('helmet');
const cors = require('cors');

//getting routes configuration
const userRoutes = require('./routes/userRoutes');
const trackRoutes = require('./routes/trackRoutes');
const foodRoutes = require('./routes/foodRoutes');

//creating server
const app = express()

//Applying middleware and securit to all routes
app.use(express.json());
app.use(helmet());
app.use(cors());

//routes
app.use("/api/users",userRoutes);
app.use("/api/tracks",trackRoutes);
app.use("/api/foods",foodRoutes);

app.use((req,res)=>{
    res.status(404).json({message:"route not found"});
});

app.use((err,req,res,next)=>{
    console.error(err);
    res.status(err.status || 500).json({message:err.message || "internal server error"});
});

module.exports = app;