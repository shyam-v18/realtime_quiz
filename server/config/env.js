import dotenv from 'dotenv';
dotenv.config();

const required = ['PORT', 'MONGO_URI', 'JWT_SECRET', 'ADMIN_PASSWORD'];
for (const key of required) {
    if (!process.env[key]) {
        console.error(`❌ Missing required env var: ${key}`);
        process.exit(1);
    }
}

export default {
    PORT: Number(process.env.PORT),
    NODE_ENV: process.env.NODE_ENV || 'development',
    CLIENT_ORIGIN: process.env.CLIENT_ORIGIN || 'http://localhost:5173',
    MONGO_URI: process.env.MONGO_URI,
    JWT_SECRET: process.env.JWT_SECRET,
    JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN || '2h',
    ADMIN_PASSWORD: process.env.ADMIN_PASSWORD
};