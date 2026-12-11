
require('dotenv').config();

const app = require('./app');
const connectDb = require('./config/db');

const startServer = async () => {
    try {
        await connectDb();

        const port = process.env.PORT || 3000;

        app.listen(port, () => {
            console.log(`Server is running on port ${port}`);
        });
    }
    catch (err) {
        console.log(err);
        process.exit(1);
    }
};

startServer();
