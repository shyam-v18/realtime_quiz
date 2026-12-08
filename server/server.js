import http from 'http';
import app from './app.js';
import env from './config/env.js';
import { connectDB } from './config/db.js';
import { initSocket } from './sockets/index.js';
import { seedAdmins } from './controllers/authController.js';

async function start() {
    try {
        await connectDB(env.MONGO_URI);
        await seedAdmins(); // <-- Add this

        const server = http.createServer(app);
        const io = initSocket(server);




        server.listen(env.PORT, () => {
            console.log(`🚀 Server on http://localhost:${env.PORT}`);
            console.log(`🔌 Socket.IO ready`);
        });

        // graceful shutdown (optional but nice for dev)
        const shutdown = async () => {
            io.close();
            server.close(() => process.exit(0));
        };
        process.on('SIGINT', shutdown);
        process.on('SIGTERM', shutdown);
    } catch (err) {
        console.error('Startup failed:', err);
        process.exit(1);
    }
}

start();