const mongoose = require('mongoose')
const connectDb = async()=>{
    try{
        if(!process.env.MONGO_URI){
            throw new Error('MONGO_URI is not configured');
        }
        await mongoose.connect(process.env.MONGO_URI);
        console.log("connected to database");
        return mongoose.connection;
    }
    catch(err)
    {
        console.error('Failed to connect to MongoDB:', err.message);
        throw err;
    }
}

module.exports = connectDb;