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
        if (err.syscall === 'querySrv') {
            console.error(
                'MongoDB Atlas DNS lookup failed. Check whether outbound DNS is allowed and whether the MONGO_URI cluster hostname is correct.'
            );
        } else if (err.name === 'MongooseServerSelectionError') {
            console.error(
                'Check that your MongoDB Atlas cluster is available, this machine IP is allowed in Atlas Network Access, and outbound TCP port 27017 is not blocked.'
            );
        }
        throw err;
    }
}

module.exports = connectDb;