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

// === QPI MAIN COIN APIs ===
app.get('/api/qpi/status', (req, res) => {
    res.json(state.getQpiStatus());
});

app.post('/api/qpi/mint', (req, res) => {
    try {
        const result = state.mintCoin(req.body || {});
        res.status(201).json(result);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

app.post('/api/qpi/transfer', (req, res) => {
    try {
        const result = state.transferCoin(req.body || {});
        res.status(200).json(result);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

app.get('/api/qpi/balance/:address', (req, res) => {
    try {
        const balanceInfo = state.getWalletBalance(req.params.address);
        res.json(balanceInfo);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

// === v2.2 QPI EVERYDAY PAY, STAKING & MERCHANT APIs ===
app.get('/api/qpi/pay/catalog', (req, res) => {
    res.json(state.getEverydayPayCatalog());
});

app.post('/api/qpi/pay', (req, res) => {
    try {
        const result = state.payWithQpi(req.body || {});
        res.status(200).json(result);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

app.get('/api/qpi/staking/:address', (req, res) => {
    try {
        const info = state.getStakingStatus(req.params.address);
        res.json(info);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

app.post('/api/qpi/stake', (req, res) => {
    try {
        const result = state.stakeQpi(req.body || {});
        res.status(200).json(result);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

app.post('/api/qpi/unstake', (req, res) => {
    try {
        const result = state.unstakeQpi(req.body || {});
        res.status(200).json(result);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

app.get('/api/qpi/merchants', (req, res) => {
    res.json(state.listMerchants());
});

app.post('/api/qpi/merchant', (req, res) => {
    try {
        const result = state.createMerchant(req.body || {});
        res.status(201).json(result);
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
    const qpiVault = state.getQpiVaultSummary();
    res.json({
        quantumShield: state.quantumShield,
        quantumLayer: 'ACTIVE - Kyber-1024 + Dilithium-5',
        quantumApiProvider: config.apiKey ? 'External Quantum API Configured' : 'Local Kyber-1024 / QKD Simulator (No API Key Required)',
        algorithms: ['Kyber-1024 (ML-KEM-1024)', 'Dilithium-5 Lattice Signatures', 'QKD BB84 Bitstream', 'AES-256-GCM'],
        multisigPolicy: '2-of-3 Quantum-Resistant Multi-Sig',
        threatsBlocked: state.threatsBlocked,
        qpiVault,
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
        version: 'v2.2',
        tagline: 'The Parent Technology of All Quantum Pi Technologies',
        ownerIdentity: 'KOSASIH / Cijoho 001',
        license: 'MIT + PIOS License',
        piCoinValueUsd: state.piCoinValueUsd,
        qpiStatus: state.getQpiStatus(),
        qpiTokenomics: state.qpiTokenomics,
        updates: state.ecosystemUpdates,
        feedback: state.feedbackList,
        sdkSnippets: [
            {
                title: 'Node.js / Express SDK — Query Live QPI Main Coin & Parent Command Center',
                code: "const res = await fetch('http://localhost:3000/api/qpi/status');\nconst qpi = await res.json();\nconsole.log(qpi.symbol, qpi.circulating, qpi.price);",
            },
            {
                title: 'QPI Main Coin ($314,159 FIXED) — Mint & Transfer via REST',
                code: "await fetch('/api/qpi/mint', {\n  method: 'POST',\n  headers: { 'Content-Type': 'application/json' },\n  body: JSON.stringify({ to: 'pi1qquantum0001', amount: 1 })\n});",
            },
            {
                title: 'Kyber-1024 + Dilithium-5 Encryption & Holographic NFT Mint (0.01 QPI Fee)',
                code: "await fetch('/api/nft/mint', {\n  method: 'POST',\n  headers: { 'Content-Type': 'application/json' },\n  body: JSON.stringify({ user_id: 'pi1qquantum0001', token_uri: 'https://quantum-pi.network/nft/3', priceQpi: 10 })\n});",
            },
        ],
        educationalResources: [
            {
                title: 'QPI — Smart Hybrid Stablecoin Architecture',
                summary: '18-decimal hybrid asset backed by Pi Consensus, RWA (Gold, Kopi Farm, Real Estate), and Quantum Security with a hard 1 Trillion QPI cap and $314,159 fixed daily GCV.',
            },
            {
                title: 'Proof of Quantum Stake (PoQS) Consensus',
                summary: 'Combines validator stake weight with Kyber-1024 + Dilithium-5 finality proofs to achieve 0.9s settlement at 12,450 TPS and 0.001 QPI fees.',
            },
            {
                title: 'Holographic 3D NFT Standard & GLTF Fallback',
                summary: 'NFTs are priced in QPI (0.01 QPI mint fee) with Three.js GLTFLoader meshes and automatic wireframe holographic projection fallback.',
            },
            {
                title: 'Cross-Chain QPI Bridge (1 QPI = 1 QPI Everywhere)',
                summary: 'Seamless parity bridge connecting Quantum Pi, Ethereum, Solana, and BNB at 0.001 QPI fee with PENDING -> SUCCESS verification.',
            },
        ],
        smartContracts: [
            { name: 'PiCoin.sol', category: 'QPI Currency ($314,159 FIXED)', description: 'Core QPI / Pi Coin ERC-20 compatible Smart Hybrid Stablecoin capped at 1 Trillion QPI.' },
            { name: 'HolographicNFTMarketplace.sol', category: 'NFT & 3D (QPI Priced)', description: 'Holographic NFT minting (0.01 QPI fee), listing, and 3D URI registry.' },
            { name: 'Governance.sol', category: 'DAO', description: 'Decentralized proposal creation and community voting.' },
            { name: 'QuantumResistantMultiSigWallet.sol', category: 'QPI Quantum Vault', description: 'Kyber-1024 + Dilithium-5 multi-signature treasury protection.' },
            { name: 'QuantumOracle.sol', category: 'Oracle', description: 'Decentralized off-chain & quantum random data oracle.' },
            { name: 'CrossChain.sol', category: 'QPI Interoperability', description: '1 QPI = 1 QPI cross-chain relay for Ethereum, Solana, BNB, and Stellar.' },
            { name: 'DigitalConsciousness.sol', category: 'Research', description: 'Encrypted state persistence and temporal ledger experiments.' },
        ],
        apiEndpoints: [
            { method: 'GET', path: '/api/health', module: 'Core', description: 'Platform health, DB fallback & optional integration status' },
            { method: 'GET', path: '/api/qpi/status', module: 'QPI Main Coin', description: 'QPI coin metadata, 1T fixed supply, circulating, price ($314,159) & 18 decimals' },
            { method: 'POST', path: '/api/qpi/mint', module: 'QPI Main Coin', description: 'Mint QPI to address (rejects if total supply exceeds 1 Trillion QPI)' },
            { method: 'POST', path: '/api/qpi/transfer', module: 'QPI Main Coin', description: 'Transfer QPI between addresses with multi-sig support' },
            { method: 'GET', path: '/api/qpi/balance/:address', module: 'QPI Main Coin', description: 'Inspect wallet QPI balance, USD valuation & transaction history' },
            { method: 'GET', path: '/api/qpi/pay/catalog', module: 'QPI Everyday Pay', description: 'List testnet daily payment items (Pulsa, PLN, PDAM, Food, Coffee, Ojek)' },
            { method: 'POST', path: '/api/qpi/pay', module: 'QPI Everyday Pay', description: 'Pay daily bills or merchant orders in QPI (TESTNET)' },
            { method: 'GET', path: '/api/qpi/staking/:address', module: 'QPI Staking', description: 'Get staked QPI, accrued rewards, and 7d/90d/365d staking plans' },
            { method: 'POST', path: '/api/qpi/stake', module: 'QPI Staking', description: 'Stake QPI in Flexi (12% APY), 90d (25% APY), or 365d (50% APY)' },
            { method: 'POST', path: '/api/qpi/unstake', module: 'QPI Staking', description: 'Claim QPI staking rewards or unstake principal back to wallet' },
            { method: 'GET', path: '/api/qpi/merchants', module: 'QPI Merchant', description: 'List registered QPI merchants & products' },
            { method: 'POST', path: '/api/qpi/merchant', module: 'QPI Merchant', description: 'Register a new merchant storefront accepting QPI' },
            { method: 'GET', path: '/api/network/status', module: 'Mainnet Core', description: 'Live block height, 21,846 validators, 12,450 TPS, Shield & QPI metrics' },
            { method: 'GET', path: '/api/network/blocks', module: 'Mainnet Core', description: 'Recent blocks and live transaction mempool' },
            { method: 'POST', path: '/api/network/blocks/produce', module: 'Mainnet Core', description: 'Produce next Proof of Quantum Stake block' },
            { method: 'POST', path: '/api/network/transaction', module: 'Mainnet Core', description: 'Submit transaction to Mainnet mempool' },
            { method: 'GET', path: '/api/wallets', module: 'Wallet & QPI', description: 'List managed QPI wallets and USD ($314,159/QPI) valuations' },
            { method: 'POST', path: '/api/wallet/create', module: 'Wallet & QPI', description: 'Create standard or 2-of-3 multi-sig QPI wallet' },
            { method: 'POST', path: '/api/wallet/import', module: 'Wallet & QPI', description: 'Import existing QPI wallet by address or seed phrase' },
            { method: 'GET', path: '/api/wallet/:address/balance', module: 'Wallet & QPI', description: 'Legacy alias: Check wallet QPI balance, USD value, and history' },
            { method: 'POST', path: '/api/coin/mint', module: 'Wallet & QPI', description: 'Legacy alias: Mint QPI / Pi Coin with 1 Trillion supply cap' },
            { method: 'POST', path: '/api/coin/transfer', module: 'Wallet & QPI', description: 'Legacy alias: Transfer QPI / Pi Coin' },
            { method: 'GET', path: '/api/marketplace/nfts', module: 'NFT Marketplace', description: 'List all Holographic NFTs priced in QPI' },
            { method: 'GET', path: '/api/nft/:nftId', module: 'NFT Marketplace', description: 'Get metadata, QPI price & 3D Token URI for an NFT' },
            { method: 'POST', path: '/api/nft/mint', module: 'NFT Marketplace', description: 'Mint a new Holographic NFT (0.01 QPI fee)' },
            { method: 'GET', path: '/api/marketplace/portal', module: 'NFT Marketplace', description: 'Portal summary & featured NFTs' },
            { method: 'GET', path: '/api/governance/proposals', module: 'Governance & DAO', description: 'List all DAO proposals and vote tallies' },
            { method: 'POST', path: '/api/governance/proposal', module: 'Governance & DAO', description: 'Create a new governance proposal' },
            { method: 'POST', path: '/api/governance/vote', module: 'Governance & DAO', description: 'Cast a YES/NO vote on a proposal' },
            { method: 'GET', path: '/api/quantum/status', module: 'Quantum Security', description: 'Kyber-1024 + Dilithium-5 QPI Vault balance, Threats Blocked & audit log' },
            { method: 'POST', path: '/api/quantum/keypair', module: 'Quantum Security', description: 'Generate Kyber-1024 + Dilithium-5 quantum wallet bundle' },
            { method: 'POST', path: '/api/quantum/encrypt', module: 'Quantum Security', description: 'Encrypt QPI payload with Kyber-1024 + QKD-AES-256-GCM' },
            { method: 'POST', path: '/api/quantum/decrypt', module: 'Quantum Security', description: 'Decrypt & verify quantum ciphertext' },
            { method: 'POST', path: '/api/quantum/threat-scan', module: 'Quantum Security', description: 'Run threat & anomaly detection scan' },
            { method: 'POST', path: '/api/auth/token', module: 'Security Auth', description: 'Issue JWT session token for wallet address' },
            { method: 'GET', path: '/api/bridge/status', module: 'QPI Bridge', description: 'Cross-chain QPI bridge parity (1 QPI = 1 QPI) & 0.001 QPI fee status' },
            { method: 'POST', path: '/api/bridge/transfer', module: 'QPI Bridge', description: 'Bridge QPI across Quantum Pi, Ethereum, Solana & BNB' },
            { method: 'GET', path: '/api/ecosystem/overview', module: 'Developer Portal', description: 'QPI Tokenomics, SDK docs, educational guides & API catalog' },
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
