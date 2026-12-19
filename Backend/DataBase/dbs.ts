import { config } from 'dotenv';
import { env } from 'node:process';
import mongoose from 'mongoose';
import type { Connection } from 'mongoose';

config();

let githubCloneDB: Connection | null = null;

export async function initDB(): Promise<mongoose.Connection> {
    const uri = env['DB_URI'];
    if (!uri) {
        throw new Error('Missing MongoDB connection URI. Pass dbUri or set DB_URI / MONGO_URI in .env.');
    }

    if (mongoose.connection.readyState === 1) {
        return mongoose.connection;
    }

    await mongoose.connect(uri);
    return mongoose.connection;
}

function getDbName(): string {
    return env['DB_NAME'] || "Final_Project";
}

export function getGithubCloneDB(): Connection {
    if (githubCloneDB === null) {
        githubCloneDB = mongoose.connection.useDb(getDbName(), { useCache: true });
    }
    return githubCloneDB;
}
