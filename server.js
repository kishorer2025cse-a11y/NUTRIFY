const app = require('./app');
const connectDb = require('./config/db')
require('dotenv').config();

const startServer = async()=>{
    try{
        await connectDb();
        const port = process.env.PORT || 3000;
        app.listen(port,()=>{
            console.log(`Server is running on port ${port}`);
        });
    }
    catch(err){
        process.exitCode = 1;
    }
}

startServer()