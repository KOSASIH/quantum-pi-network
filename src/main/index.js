// src/main/index.js

const path = require('path');
const express = require('express');
const cors = require('cors');
const jwt = require('jsonwebtoken');
const config = require('./config');
const {
    connectToBlockchain,
    connectToDatabase,
    getConnectionState,
} = require('./utils/helpers');
const governanceRouter = require('../governance/GovernanceController');
const QuantumKeyDistribution = require('./qkd');
const quantumCrypto = require('./quantumCrypto');
const state = require('./services/quantumPiState');

const app = express();
const PORT = config.port || 3000;

// Middleware
app.use(cors());
app.use(express.json({ limit: '1mb' }));

// Non-blocking initialization (falls back cleanly when offline / no env keys)
connectToBlockchain(config.blockchainUrl);
connectToDatabase(config.dbConnectionString);

// Health & Platform Overview
app.get('/api/health', (req, res) => {
    const connections = getConnectionState();
    res.json({
        status: 'ok',
        project: 'Quantum Pi Network',
        tagline: 'The Parent Technology of All Quantum Pi Technologies',
        owner: 'KOSASIH / Cijoho 001',
        piCoinValueUsd: state.piCoinValueUsd,
        port: PORT,
        connections,
        integrations: {
            quantumApiConfigured: Boolean(config.apiKey),
            blockchainRpcConfigured: Boolean(config.blockchainUrl),
            databaseConfigured: Boolean(config.dbConnectionString),
            geminiHydrogenReady: true,
        },
    });
});

// === MODULE 1: QUANTUM PI MAINNET CORE ===
app.get('/api/network/status', (req, res) => {
    res.json(state.getNetworkStatus());
});

app.get('/api/network/blocks', (req, res) => {
    res.json({
        blockHeight: state.blockHeight,
        blocks: state.getBlocks(),
        mempool: state.mempool,
    });
});

app.post('/api/network/blocks/produce', (req, res) => {
    const block = state.produceBlock();
    res.status(201).json({ message: 'Block produced via Proof of Quantum Stake.', block });
});

app.post('/api/network/transaction', (req, res) => {
    try {
        const tx = state.submitNetworkTransaction(req.body || {});
        res.status(201).json({ message: 'Transaction submitted to Quantum Pi mempool.', transaction: tx });
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

// === MODULE 2: PI COIN MINT, TRANSFER & WALLET ===
app.get('/api/wallets', (req, res) => {
    res.json(state.listWallets());
});

app.post('/api/wallet/create', (req, res) => {
    try {
        const wallet = state.createWallet(req.body || {});
        res.status(201).json(wallet);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

app.post('/api/wallet/import', (req, res) => {
    try {
        const wallet = state.importWallet(req.body || {});
        res.status(200).json(wallet);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

app.post('/api/wallet/multisig/approve', (req, res) => {
    try {
        const { pendingId } = req.body || {};
        const result = state.approveMultisig(pendingId);
        res.status(200).json(result);
    } catch (error) {
        res.status(404).json({ error: error.message });
    }
});

app.get('/api/wallet/:address/balance', (req, res) => {
    try {
        const balanceInfo = state.getWalletBalance(req.params.address);
        res.json(balanceInfo);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

app.post('/api/coin/mint', (req, res) => {
    try {
        const result = state.mintCoin(req.body || {});
        res.status(201).json(result);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

app.post('/api/coin/transfer', (req, res) => {
    try {
        const result = state.transferCoin(req.body || {});
        res.status(200).json(result);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

// === MODULE 3: HOLOGRAPHIC NFT MARKETPLACE ===
app.get('/api/marketplace/nfts', (req, res) => {
    res.json(state.listNFTs());
});

app.get('/api/marketplace/portal', (req, res) => {
    res.json({
        portalUrl: '/portal',
        totalNfts: state.listNFTs().length,
        featured: state.listNFTs().slice(0, 4),
    });
});

app.get('/api/nft/:nftId', (req, res) => {
    const nft = state.getNFT(req.params.nftId);
    if (!nft) {
        return res.status(404).json({ error: 'NFT not found.' });
    }
    res.json(nft);
});

app.post('/api/nft/mint', (req, res) => {
    try {
        const nft = state.mintNFT(req.body || {});
        res.status(201).json({ message: 'NFT minted successfully.', nft });
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

// === MODULE 4: GOVERNANCE & DAO ===
app.get('/api/governance', (req, res) => {
    const GovernanceService = require('../governance/GovernanceService');
    res.json({
        totalProposals: GovernanceService.getTotalProposalsCount(),
        proposals: GovernanceService.listProposals(),
    });
});
app.use('/api/governance', governanceRouter);

// === MODULE 5: QUANTUM SECURITY, CRYPTOGRAPHY & JWT AUTH ===
app.get('/api/quantum/status', (req, res) => {
    res.json({
        quantumShield: state.quantumShield,
        quantumLayer: 'ACTIVE - Kyber-1024 + Dilithium-5',
        quantumApiProvider: config.apiKey ? 'External Quantum API Configured' : 'Local Kyber-1024 / QKD Simulator (No API Key Required)',
        algorithms: ['Kyber-1024 (ML-KEM-1024)', 'Dilithium-5 Lattice Signatures', 'QKD BB84 Bitstream', 'AES-256-GCM'],
        multisigPolicy: '2-of-3 Quantum-Resistant Multi-Sig',
        threatsBlocked: state.threatsBlocked,
        auditLogs: state.auditLogs,
    });
});

app.get('/api/quantum/audit', (req, res) => {
    res.json(state.auditLogs);
});

app.post('/api/quantum/key', (req, res) => {
    const length = Math.min(Math.max(parseInt((req.body && req.body.length) || 32, 10), 8), 256);
    const qkd = new QuantumKeyDistribution();
    const key = qkd.generateQuantumKey(length);
    state.addAuditLog('QKD_KEY_GENERATED', 'Nominal', `Generated ${length}-bit QKD BB84 session bitstream.`);
    res.json({ key, length });
});

app.post('/api/quantum/keypair', (req, res) => {
    const label = (req.body && req.body.label) || 'Quantum Pi Operator';
    const bundle = quantumCrypto.generateQuantumWalletBundle(label);
    state.addAuditLog('QUANTUM_WALLET_GENERATED', 'Nominal', `Generated Kyber-1024 + Dilithium-5 wallet ${bundle.address}.`);
    res.json(bundle);
});

app.post('/api/quantum/encrypt', (req, res) => {
    try {
        const { message, keyHex } = req.body || {};
        const encrypted = quantumCrypto.encryptQuantumMessage(message, keyHex);
        state.addAuditLog('QUANTUM_MESSAGE_ENCRYPTED', 'Nominal', `Encrypted payload (${encrypted.hash.slice(0, 18)}...) using Kyber-1024 + AES-256-GCM.`);
        res.json(encrypted);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

app.post('/api/quantum/decrypt', (req, res) => {
    try {
        const decrypted = quantumCrypto.decryptQuantumMessage(req.body || {});
        state.addAuditLog('QUANTUM_MESSAGE_DECRYPTED', 'Nominal', 'Verified authTag and decrypted quantum payload.');
        res.json(decrypted);
    } catch (error) {
        res.status(400).json({ error: error.message || 'Decryption failed.' });
    }
});

app.post('/api/quantum/threat-scan', (req, res) => {
    const report = state.runThreatScan();
    res.json(report);
});

app.post('/api/auth/token', (req, res) => {
    const { address, role } = req.body || {};
    if (!address || typeof address !== 'string' || !address.trim()) {
        return res.status(400).json({ error: 'Wallet address is required to issue a session token.' });
    }
    const token = jwt.sign(
        {
            sub: address.trim(),
            role: (role && String(role).trim()) || 'pioneer',
            issuer: 'Quantum Pi Network',
        },
        config.jwtSecret,
        { expiresIn: '2h' }
    );
    state.addAuditLog('JWT_SESSION_ISSUED', 'Nominal', `Issued JWT session for ${address.trim()}.`);
    res.json({ token, expiresIn: '2h', address: address.trim() });
});

app.get('/api/auth/verify', (req, res) => {
    const authHeader = req.headers.authorization || '';
    const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
    if (!token) {
        return res.status(401).json({ error: 'Missing Bearer token.' });
    }
    try {
        const decoded = jwt.verify(token, config.jwtSecret);
        res.json({ valid: true, claims: decoded });
    } catch (error) {
        res.status(401).json({ valid: false, error: 'Invalid or expired token.' });
    }
});

// === MODULE 6: INTEROPERABILITY & CROSS-CHAIN BRIDGE ===
app.get('/api/bridge/status', (req, res) => {
    res.json(state.getBridgeStatus());
});

app.post('/api/bridge/transfer', (req, res) => {
    try {
        const transfer = state.bridgeTransfer(req.body || {});
        res.status(201).json({ message: 'Cross-chain transfer confirmed.', transfer });
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

// === MODULE 7: DEVELOPER PORTAL & ECOSYSTEM ===
app.get('/api/ecosystem/overview', (req, res) => {
    res.json({
        project: 'Quantum Pi Network',
        version: 'v2.0',
        tagline: 'The Parent Technology of All Quantum Pi Technologies',
        ownerIdentity: 'KOSASIH / Cijoho 001',
        license: 'MIT + PIOS License',
        piCoinValueUsd: state.piCoinValueUsd,
        updates: state.ecosystemUpdates,
        feedback: state.feedbackList,
        sdkSnippets: [
            {
                title: 'Node.js / Express SDK — Query Live Parent Command Center',
                code: "const res = await fetch('http://localhost:3000/api/network/status');\nconst telemetry = await res.json();\nconsole.log(telemetry.blockHeight, telemetry.piCoinValueUsd);",
            },
            {
                title: 'Pi Coin ($314,159 GCV) — Mint & Transfer via REST',
                code: "await fetch('/api/coin/mint', {\n  method: 'POST',\n  headers: { 'Content-Type': 'application/json' },\n  body: JSON.stringify({ address: 'pi1qquantum0001', amount: 1 })\n});",
            },
            {
                title: 'Kyber-1024 + Dilithium-5 Encryption & Holographic NFT Mint',
                code: "await fetch('/api/nft/mint', {\n  method: 'POST',\n  headers: { 'Content-Type': 'application/json' },\n  body: JSON.stringify({ user_id: 'pi1qquantum0001', token_uri: 'https://quantum-pi.network/nft/3' })\n});",
            },
        ],
        educationalResources: [
            {
                title: 'Proof of Quantum Stake (PoQS) Consensus',
                summary: 'Combines validator stake weight with QKD BB84 / Kyber-1024 finality proofs to produce blocks every 3 seconds.',
            },
            {
                title: 'Post-Quantum Shield: Kyber-1024 & Dilithium-5',
                summary: 'Lattice-based key encapsulation and signature schemes engineered to resist Shor and Grover quantum adversaries.',
            },
            {
                title: 'Holographic 3D NFT Standard & GLTF Fallback',
                summary: 'Supports Three.js GLTFLoader meshes with automatic wireframe crystalline projection fallback when token URIs are metadata links.',
            },
            {
                title: 'Pi Coin ($314,159 GCV) Ecosystem Accounting',
                summary: 'Fixed simulated Global Consensus Value used consistently across wallets, minting, blocks, and cross-chain bridge settlements.',
            },
        ],
        smartContracts: [
            { name: 'PiCoin.sol', category: 'Currency ($314,159 GCV)', description: 'Core Pi Coin ERC-20 compatible stable digital currency with role-based mint/burn.' },
            { name: 'HolographicNFTMarketplace.sol', category: 'NFT & 3D', description: 'Holographic NFT minting, listing, and 3D URI registry.' },
            { name: 'Governance.sol', category: 'DAO', description: 'Decentralized proposal creation and community voting.' },
            { name: 'QuantumResistantMultiSigWallet.sol', category: 'Quantum Security', description: 'Multi-signature treasury protection against quantum adversaries.' },
            { name: 'QuantumOracle.sol', category: 'Oracle', description: 'Decentralized off-chain & quantum random data oracle.' },
            { name: 'CrossChain.sol', category: 'Interoperability', description: 'Cross-chain relay for Ethereum, Solana, BNB, and Stellar.' },
            { name: 'DigitalConsciousness.sol', category: 'Research', description: 'Encrypted state persistence and temporal ledger experiments.' },
        ],
        apiEndpoints: [
            { method: 'GET', path: '/api/health', module: 'Core', description: 'Platform health, DB fallback & optional integration status' },
            { method: 'GET', path: '/api/network/status', module: 'Mainnet Core', description: 'Live block height, 21,846 validators, 12,450 TPS, Shield & totals' },
            { method: 'GET', path: '/api/network/blocks', module: 'Mainnet Core', description: 'Recent blocks and live transaction mempool' },
            { method: 'POST', path: '/api/network/blocks/produce', module: 'Mainnet Core', description: 'Produce next Proof of Quantum Stake block' },
            { method: 'POST', path: '/api/network/transaction', module: 'Mainnet Core', description: 'Submit transaction to Mainnet mempool' },
            { method: 'GET', path: '/api/wallets', module: 'Wallet & Pi Coin', description: 'List managed wallets and USD ($314,159/Pi) valuations' },
            { method: 'POST', path: '/api/wallet/create', module: 'Wallet & Pi Coin', description: 'Create standard or 2-of-3 multi-sig Pi wallet' },
            { method: 'POST', path: '/api/wallet/import', module: 'Wallet & Pi Coin', description: 'Import existing Pi wallet by address or seed phrase' },
            { method: 'GET', path: '/api/wallet/:address/balance', module: 'Wallet & Pi Coin', description: 'Check wallet Pi Coin balance, USD value, and history' },
            { method: 'POST', path: '/api/coin/mint', module: 'Wallet & Pi Coin', description: 'Mint Pi Coin to a wallet address' },
            { method: 'POST', path: '/api/coin/transfer', module: 'Wallet & Pi Coin', description: 'Transfer Pi Coin (supports multi-sig approval flow)' },
            { method: 'GET', path: '/api/marketplace/nfts', module: 'NFT Marketplace', description: 'List all Holographic NFTs in the marketplace' },
            { method: 'GET', path: '/api/nft/:nftId', module: 'NFT Marketplace', description: 'Get metadata & 3D Token URI for an NFT' },
            { method: 'POST', path: '/api/nft/mint', module: 'NFT Marketplace', description: 'Mint a new Holographic NFT' },
            { method: 'GET', path: '/api/marketplace/portal', module: 'NFT Marketplace', description: 'Portal summary & featured NFTs' },
            { method: 'GET', path: '/api/governance/proposals', module: 'Governance & DAO', description: 'List all DAO proposals and vote tallies' },
            { method: 'POST', path: '/api/governance/proposal', module: 'Governance & DAO', description: 'Create a new governance proposal' },
            { method: 'POST', path: '/api/governance/vote', module: 'Governance & DAO', description: 'Cast a YES/NO vote on a proposal' },
            { method: 'GET', path: '/api/quantum/status', module: 'Quantum Security', description: 'Kyber-1024 + Dilithium-5 shield status, Threats Blocked & audit log' },
            { method: 'POST', path: '/api/quantum/keypair', module: 'Quantum Security', description: 'Generate Kyber-1024 + Dilithium-5 quantum wallet bundle' },
            { method: 'POST', path: '/api/quantum/encrypt', module: 'Quantum Security', description: 'Encrypt message with Kyber-1024 + QKD-AES-256-GCM' },
            { method: 'POST', path: '/api/quantum/decrypt', module: 'Quantum Security', description: 'Decrypt & verify quantum ciphertext' },
            { method: 'POST', path: '/api/quantum/threat-scan', module: 'Quantum Security', description: 'Run threat & anomaly detection scan' },
            { method: 'POST', path: '/api/auth/token', module: 'Security Auth', description: 'Issue JWT session token for wallet address' },
            { method: 'GET', path: '/api/bridge/status', module: 'Bridge', description: 'Cross-chain bridge health & Quantum Pi/Ethereum/Solana/BNB history' },
            { method: 'POST', path: '/api/bridge/transfer', module: 'Bridge', description: 'Execute cross-chain Pi Coin transfer (PENDING -> SUCCESS)' },
            { method: 'GET', path: '/api/ecosystem/overview', module: 'Developer Portal', description: 'SDK docs, educational guides, updates, contracts & API catalog' },
            { method: 'POST', path: '/api/ecosystem/feedback', module: 'Developer Portal', description: 'Submit community feedback' },
        ],
    });
});

app.post('/api/ecosystem/feedback', (req, res) => {
    try {
        const entry = state.addFeedback(req.body || {});
        res.status(201).json({ message: 'Thank you for your ecosystem feedback.', feedback: entry });
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

// Static frontends: main app (frontend/) and legacy static portal (public/ at /portal)
app.use(express.static(path.join(__dirname, '../../frontend')));
app.use('/portal', express.static(path.join(__dirname, '../../public')));

// Fallback for /api/* 404s so API callers get clean JSON
app.use('/api', (req, res) => {
    res.status(404).json({ error: `API route not found: ${req.method} ${req.originalUrl}` });
});

// Start server only when executed directly (keeps Jest/Supertest imports clean)
if (require.main === module) {
    app.listen(PORT, '0.0.0.0', () => {
        console.log(`Quantum Pi Network running on http://0.0.0.0:${PORT}`);
    });
}

module.exports = app;
