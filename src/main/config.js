// src/main/config.js

const crypto = require('crypto');
const dotenv = require('dotenv');

dotenv.config();

// Ephemeral session signing key when JWT_SECRET is not configured in environment
const ephemeralJwtSecret = crypto.randomBytes(32).toString('hex');

module.exports = {
    port: 3000,
    blockchainUrl: (process.env.BLOCKCHAIN_URL || '').trim(),
    dbConnectionString: (process.env.DB_CONNECTION_STRING || '').trim(),
    apiKey: (process.env.API_KEY || '').trim(),
    contractAddress: (process.env.CONTRACT_ADDRESS || '').trim(),
    jwtSecret: (process.env.JWT_SECRET || '').trim() || ephemeralJwtSecret,
    piNetworkApiKey: (process.env.PI_NETWORK_API_KEY || '').trim(),
    piNetworkUrl: (process.env.PI_NETWORK_URL || '').trim(),
};
