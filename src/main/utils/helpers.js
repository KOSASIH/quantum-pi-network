// src/main/utils/helpers.js

const Web3 = require('web3');
const mongoose = require('mongoose');

mongoose.set('bufferCommands', false);

const connectionState = {
    blockchain: {
        connected: false,
        mode: 'simulated',
        url: null,
    },
    database: {
        connected: false,
        mode: 'in-memory',
        engine: 'Mongoose + In-Memory Fallback',
    },
};

let web3Instance = null;

async function connectToBlockchain(url) {
    if (!url) {
        connectionState.blockchain = {
            connected: false,
            mode: 'simulated',
            url: null,
        };
        return connectionState.blockchain;
    }

    try {
        web3Instance = new Web3(new Web3.providers.HttpProvider(url));
        connectionState.blockchain = {
            connected: true,
            mode: 'rpc-ready',
            url,
            hasWeb3: Boolean(web3Instance),
        };
    } catch (error) {
        connectionState.blockchain = {
            connected: false,
            mode: 'simulated',
            url: null,
            error: error.message,
        };
    }
    return connectionState.blockchain;
}

async function connectToDatabase(connectionString) {
    if (!connectionString) {
        connectionState.database = {
            connected: false,
            mode: 'in-memory',
            engine: 'Mongoose In-Memory Fallback',
        };
        return connectionState.database;
    }

    try {
        await mongoose.connect(connectionString, {
            serverSelectionTimeoutMS: 2000,
        });
        connectionState.database = {
            connected: true,
            mode: 'mongodb',
            engine: 'Mongoose (MongoDB)',
        };
    } catch (error) {
        connectionState.database = {
            connected: false,
            mode: 'in-memory',
            engine: 'Mongoose In-Memory Fallback',
            note: 'MongoDB unreachable; running cleanly in memory',
        };
    }
    return connectionState.database;
}

function getConnectionState() {
    return connectionState;
}

function handleError(error) {
    console.error('An error occurred:', error && error.message ? error.message : error);
}

module.exports = {
    connectToBlockchain,
    connectToDatabase,
    getConnectionState,
    handleError,
};
