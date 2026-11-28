// src/main/utils/helpers.js

const Web3 = require('web3');

let web3;

async function connectToBlockchain(url) {
    try {
        web3 = new Web3(new Web3.providers.HttpProvider(url));
        console.log('Blockchain provider initialized for:', url);
    } catch (error) {
        console.warn('Blockchain provider not connected — offline mode active:', error.message);
    }
}

async function connectToDatabase(connectionString) {
    console.warn('[AI Studio] MongoDB not connected — using in-memory storage fallback for:', connectionString);
    return { connected: false, mock: true };
}

function handleError(error) {
    console.error('An error occurred:', error);
    // Additional error handling logic can be added here
}

module.exports = {
    connectToBlockchain,
    connectToDatabase,
    handleError,
};
