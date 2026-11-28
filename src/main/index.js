// src/main/index.js

const path = require('path');
const express = require('express');
const cors = require('cors');
const { connectToBlockchain } = require('./utils/helpers');
const config = require('./config');
const governanceRouter = require('../governance/GovernanceController');
const QuantumKeyDistribution = require('./qkd');
const quantumCrypto = require('./quantumCrypto');

const app = express();
const PORT = 3000;

// Middleware
app.use(cors());
app.use(express.json());

// Connect to the blockchain (non-blocking fallback when offline)
connectToBlockchain(config.blockchainUrl);

// In-memory NFT marketplace store (preserves frontend & API behavior without external DB)
const nftStore = new Map([
    [1, { id: 1, owner: 'pi1qquantum0001', token_uri: 'https://quantum-pi.network/nft/1', created_at: new Date().toISOString() }],
    [2, { id: 2, owner: 'pi1qquantum0002', token_uri: 'https://quantum-pi.network/nft/2', created_at: new Date().toISOString() }]
]);
let nextNftId = 3;

app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', port: PORT });
});

app.get('/api/marketplace/nfts', (req, res) => {
    res.json(Array.from(nftStore.values()));
});

app.get('/api/nft/:nftId', (req, res) => {
    const nftId = parseInt(req.params.nftId, 10);
    const nft = nftStore.get(nftId);
    if (!nft) {
        return res.status(404).json({ error: 'NFT not found.' });
    }
    res.json(nft);
});

app.post('/api/nft/mint', (req, res) => {
    const { user_id, token_uri } = req.body || {};
    if (!user_id || !token_uri) {
        return res.status(400).json({ error: 'Invalid data. Please provide user_id and token_uri.' });
    }
    const nft = {
        id: nextNftId++,
        owner: String(user_id),
        token_uri: String(token_uri),
        created_at: new Date().toISOString()
    };
    nftStore.set(nft.id, nft);
    res.status(201).json({ message: 'NFT minted successfully.', nft });
});

app.use('/api/governance', governanceRouter);

app.post('/api/quantum/key', (req, res) => {
    const length = Math.min(Math.max(parseInt((req.body && req.body.length) || 32, 10), 8), 256);
    const qkd = new QuantumKeyDistribution();
    const key = qkd.generateQuantumKey(length);
    res.json({ key, length });
});

app.post('/api/quantum/keypair', (req, res) => {
    const { publicKey } = quantumCrypto.generateKeyPair();
    res.json({ publicKey });
});

// Serve static frontend assets
app.use(express.static(path.join(__dirname, '../../frontend')));
app.use('/portal', express.static(path.join(__dirname, '../../public')));

// Start the server on 0.0.0.0:3000
app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server is running on http://0.0.0.0:${PORT}`);
});
