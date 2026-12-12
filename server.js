const dns = require('dns');
dns.setServers(['8.8.8.8', '8.8.4.4']);

require('dotenv').config();

const app = require('./app');
const connectDb = require('./config/db');
const seedAdmin = require('./config/seedAdmin');

const startServer = async () => {
    try {
        await connectDb();
        await seedAdmin();

        const port = process.env.PORT || 3000;

        app.listen(port, () => {
            console.log(`Server is running on port ${port}`);
        });
    }
    catch (err) {
        console.error('Server startup failed:', err.message);
        process.exit(1);
    }
};

startServer();
