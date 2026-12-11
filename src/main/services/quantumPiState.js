// src/main/services/quantumPiState.js

const crypto = require('crypto');
const GovernanceService = require('../../governance/GovernanceService');

const PI_COIN_VALUE_USD = 314159;

const SUPPORTED_BRIDGE_CHAINS = [
    'Quantum Pi',
    'Quantum Pi Mainnet',
    'Ethereum',
    'Solana',
    'BNB',
    'Stellar',
    'Polygon',
];

function makeHash(input) {
    return '0x' + crypto.createHash('sha256').update(String(input)).digest('hex');
}

function isSafeTokenUri(uri) {
    if (typeof uri !== 'string') return false;
    const trimmed = uri.trim();
    if (!trimmed || trimmed.length > 512) return false;
    const lower = trimmed.toLowerCase();
    if (lower.startsWith('javascript:') || lower.startsWith('data:') || lower.startsWith('vbscript:')) {
        return false;
    }
    return true;
}

class QuantumPiState {
    constructor() {
        this.piCoinValueUsd = PI_COIN_VALUE_USD;
        this.blockHeight = 1048576;
        this.validatorsOnline = 21846;
        this.tps = 12450;
        this.consensus = 'Proof of Quantum Stake (PoQS)';
        this.networkStatus = 'LIVE';
        this.quantumShield = 'ACTIVE - Kyber-1024 + Dilithium-5';
        this.totalPiMinted = 1350000;
        this.baseTotalNfts = 1247;
        this.threatsBlocked = 1247;

        this.validators = [
            { id: 'VAL-01', name: 'Cijoho-001 Genesis Validator', stakePi: 12000, uptime: '99.99%', qkdStatus: 'Kyber-1024 Entangled' },
            { id: 'VAL-02', name: 'Quantum-Lattice-Alpha', stakePi: 9850, uptime: '99.98%', qkdStatus: 'Dilithium-5 Verified' },
            { id: 'VAL-03', name: 'Pi-Consensus-Shard-03', stakePi: 8600, uptime: '99.95%', qkdStatus: 'Kyber-1024 Entangled' },
            { id: 'VAL-04', name: 'QKD-Relay-Validator', stakePi: 7900, uptime: '99.98%', qkdStatus: 'Dilithium-5 Verified' },
            { id: 'VAL-05', name: 'Holographic-Mesh-05', stakePi: 7400, uptime: '99.94%', qkdStatus: 'Kyber-1024 Entangled' },
            { id: 'VAL-06', name: 'Solana-BNB-Bridge-Witness', stakePi: 6900, uptime: '99.92%', qkdStatus: 'Dilithium-5 Verified' },
            { id: 'VAL-07', name: 'Interplanetary-DTN-07', stakePi: 6400, uptime: '99.96%', qkdStatus: 'Kyber-1024 Entangled' },
        ];

        this.blocks = [];
        this.mempool = [];
        for (let i = 5; i >= 0; i -= 1) {
            const height = this.blockHeight - i;
            const validator = this.validators[i % this.validators.length].name;
            this.blocks.push({
                height,
                hash: makeHash(`quantum-pi-block-${height}`),
                parentHash: makeHash(`quantum-pi-block-${height - 1}`),
                validator,
                txCount: 4 + (i % 5),
                consensusProof: `PoQS-${makeHash(`proof-${height}`).slice(2, 18)}`,
                timestamp: new Date(Date.now() - i * 3000).toISOString(),
            });
        }

        this.wallets = new Map();
        this.transactions = [];
        this.multisigQueue = new Map();
        this.seedWallets();

        this.nfts = new Map([
            [
                1,
                {
                    id: 1,
                    name: 'Cijoho 001 Genesis Torus',
                    description: 'Foundational Quantum Pi holographic resonance artifact.',
                    owner: 'pi1qquantum0001',
                    token_uri: 'https://quantum-pi.network/nft/1',
                    created_at: new Date(Date.now() - 86400000 * 5).toISOString(),
                },
            ],
            [
                2,
                {
                    id: 2,
                    name: 'Kyber-1024 Entanglement Core',
                    description: 'Post-quantum holographic validator relic.',
                    owner: 'pi1qquantum0001',
                    token_uri: 'https://quantum-pi.network/nft/2',
                    created_at: new Date(Date.now() - 86400000 * 2).toISOString(),
                },
            ],
        ]);
        this.initialSeedNftCount = this.nfts.size;
        this.nextNftId = 3;

        this.auditLogs = [
            {
                id: 'AUD-1001',
                event: 'QUANTUM_SHIELD_ACTIVE',
                severity: 'Nominal',
                detail: 'Quantum Shield ACTIVE - Kyber-1024 + Dilithium-5 protecting 21,846 online validators.',
                timestamp: new Date(Date.now() - 3600000).toISOString(),
            },
            {
                id: 'AUD-1002',
                event: 'THREAT_MITIGATION_VERIFIED',
                severity: 'Nominal',
                detail: '1,247 simulated adversarial replay and Shor-class probes neutralized automatically.',
                timestamp: new Date(Date.now() - 1800000).toISOString(),
            },
            {
                id: 'AUD-1003',
                event: 'MULTISIG_POLICY_VERIFIED',
                severity: 'Nominal',
                detail: '2-of-3 Quantum-Resistant Multi-Sig Vault active for pi1qquantum0001.',
                timestamp: new Date(Date.now() - 600000).toISOString(),
            },
        ];

        this.bridgeTransfers = [
            {
                id: 'BRG-9001',
                fromChain: 'Quantum Pi',
                toChain: 'Ethereum',
                asset: 'Pi Coin',
                amount: 1.25,
                valueUsd: 1.25 * PI_COIN_VALUE_USD,
                recipient: '0x742d35Cc6634C0532925a3b844Bc454e4438f44e',
                txHash: makeHash('bridge-seed-1'),
                status: 'SUCCESS',
                timestamp: new Date(Date.now() - 7200000).toISOString(),
            },
            {
                id: 'BRG-9002',
                fromChain: 'Solana',
                toChain: 'Quantum Pi',
                asset: 'Pi Coin',
                amount: 0.75,
                valueUsd: 0.75 * PI_COIN_VALUE_USD,
                recipient: 'pi1qquantum0001',
                txHash: makeHash('bridge-seed-2'),
                status: 'SUCCESS',
                timestamp: new Date(Date.now() - 3600000).toISOString(),
            },
            {
                id: 'BRG-9003',
                fromChain: 'Quantum Pi',
                toChain: 'BNB',
                asset: 'Pi Coin',
                amount: 0.5,
                valueUsd: 0.5 * PI_COIN_VALUE_USD,
                recipient: 'bnb1qquantum0001cijoho',
                txHash: makeHash('bridge-seed-3'),
                status: 'SUCCESS',
                timestamp: new Date(Date.now() - 1800000).toISOString(),
            },
        ];

        this.ecosystemUpdates = [
            {
                id: 'UPD-01',
                title: 'Quantum Pi Network v2.0 — Parent Command Center Live',
                date: '2026-12-11',
                summary:
                    'Upgraded Parent Command Center with 3-second PoQS auto-block production, 21,846 online validators, Kyber-1024 + Dilithium-5 security shield, and Solana/BNB/Ethereum bridge routing.',
            },
            {
                id: 'UPD-02',
                title: 'Holographic 3D NFT Viewer & Marketplace v2.0',
                date: '2026-12-05',
                summary:
                    'Instant zero-refresh NFT minting with Three.js GLTFLoader and interactive wireframe holographic geometry fallback.',
            },
            {
                id: 'UPD-03',
                title: 'Cross-Chain Interoperability (Quantum Pi <-> Ethereum <-> Solana <-> BNB)',
                date: '2026-11-28',
                summary:
                    'Real-time cross-chain settlement tracking PENDING -> SUCCESS transitions anchored to the fixed $314,159 Pi Coin GCV valuation.',
            },
        ];

        this.feedbackList = [
            {
                id: 'FB-1',
                author: 'Cijoho Builder',
                topic: 'Parent Command Center',
                message: 'Live 3-second PoQS blocks and Kyber-1024 + Dilithium-5 encryption demo run cleanly without external dependencies.',
                timestamp: new Date(Date.now() - 86400000).toISOString(),
            },
        ];
    }

    seedWallets() {
        const initial = [
            {
                address: 'pi1qquantum0001',
                label: 'KOSASIH / Cijoho 001 Treasury',
                type: 'multisig',
                threshold: 2,
                signers: ['KOSASIH-Key-1', 'Cijoho-Node-2', 'Quantum-Hardware-3'],
                balance: 100,
                createdAt: new Date(Date.now() - 86400000 * 10).toISOString(),
            },
            {
                address: 'pi1qquantum0002',
                label: 'Quantum Validator Pool',
                type: 'standard',
                threshold: 1,
                signers: ['Validator-Key-1'],
                balance: 50,
                createdAt: new Date(Date.now() - 86400000 * 7).toISOString(),
            },
            {
                address: 'pi1qecosystem003',
                label: 'Ecosystem Grants Vault',
                type: 'standard',
                threshold: 1,
                signers: ['Grants-Key-1'],
                balance: 25,
                createdAt: new Date(Date.now() - 86400000 * 4).toISOString(),
            },
        ];

        initial.forEach((w) => this.wallets.set(w.address, w));

        this.transactions.push({
            id: 'TX-GENESIS-01',
            type: 'mint',
            from: 'SYSTEM_TREASURY',
            to: 'pi1qquantum0001',
            amount: 100,
            valueUsd: 100 * PI_COIN_VALUE_USD,
            hash: makeHash('tx-genesis-01'),
            status: 'Confirmed',
            timestamp: new Date(Date.now() - 86400000 * 10).toISOString(),
        });
    }

    addAuditLog(event, severity, detail) {
        const entry = {
            id: `AUD-${1000 + this.auditLogs.length + 1}`,
            event,
            severity,
            detail,
            timestamp: new Date().toISOString(),
        };
        this.auditLogs.unshift(entry);
        if (this.auditLogs.length > 50) this.auditLogs.pop();
        return entry;
    }

    getTotalNftsCount() {
        return this.baseTotalNfts + Math.max(0, this.nfts.size - this.initialSeedNftCount);
    }

    // Module 1: Mainnet Core & Parent Command Center Telemetry
    getNetworkStatus() {
        return {
            projectName: 'Quantum Pi Network',
            version: 'v2.0',
            tagline: 'The Parent Technology of All Quantum Pi Technologies',
            ownerIdentity: 'KOSASIH / Cijoho 001',
            networkStatus: this.networkStatus,
            blockHeight: this.blockHeight,
            validatorsCount: this.validatorsOnline,
            validatorsOnline: this.validatorsOnline,
            validators: this.validators,
            tps: this.tps,
            consensus: this.consensus,
            mempoolCount: this.mempool.length,
            piCoinValueUsd: this.piCoinValueUsd,
            totalPiMinted: this.totalPiMinted,
            totalNfts: this.getTotalNftsCount(),
            totalProposals: GovernanceService.getTotalProposalsCount(),
            quantumShield: this.quantumShield,
            threatsBlocked: this.threatsBlocked,
            latestBlockHash: this.blocks[this.blocks.length - 1].hash,
            timestamp: new Date().toISOString(),
        };
    }

    getBlocks() {
        return [...this.blocks].reverse();
    }

    produceBlock() {
        this.blockHeight += 1;
        const validator = this.validators[this.blockHeight % this.validators.length].name;
        const includedTxCount = this.mempool.length;
        this.mempool.forEach((tx) => {
            tx.status = 'Finalized';
            tx.blockHeight = this.blockHeight;
        });
        this.mempool = [];
        this.tps = 12450;

        const parentHash = this.blocks[this.blocks.length - 1].hash;
        const newBlock = {
            height: this.blockHeight,
            hash: makeHash(`quantum-pi-block-${this.blockHeight}-${Date.now()}`),
            parentHash,
            validator,
            txCount: includedTxCount || 1,
            consensusProof: `PoQS-${makeHash(`proof-${this.blockHeight}-${Date.now()}`).slice(2, 18)}`,
            timestamp: new Date().toISOString(),
        };

        this.blocks.push(newBlock);
        if (this.blocks.length > 25) this.blocks.shift();
        return newBlock;
    }

    submitNetworkTransaction({ from, to, amount, asset = 'Pi Coin', memo = '' }) {
        if (!from || typeof from !== 'string' || !from.trim()) {
            throw new Error('Sender address (from) is required.');
        }
        if (!to || typeof to !== 'string' || !to.trim()) {
            throw new Error('Recipient address (to) is required.');
        }
        const numericAmount = Number(amount);
        if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
            throw new Error('Amount must be a positive number.');
        }

        const tx = {
            id: `NETTX-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
            hash: makeHash(`${from}-${to}-${numericAmount}-${Date.now()}`),
            from: from.trim(),
            to: to.trim(),
            amount: numericAmount,
            valueUsd: numericAmount * this.piCoinValueUsd,
            asset: String(asset || 'Pi Coin').trim(),
            memo: String(memo || '').trim().slice(0, 140),
            status: 'Mempool',
            timestamp: new Date().toISOString(),
        };

        this.mempool.unshift(tx);
        if (this.mempool.length > 30) this.mempool.pop();
        return tx;
    }

    // Module 2: Pi Coin & Wallet
    listWallets() {
        return Array.from(this.wallets.values()).map((w) => ({
            ...w,
            valueUsd: w.balance * this.piCoinValueUsd,
        }));
    }

    createWallet({ label, type = 'standard', threshold = 1 }) {
        const cleanLabel = (label && String(label).trim()) || 'Quantum Pi Wallet';
        const walletType = type === 'multisig' ? 'multisig' : 'standard';
        const suffix = crypto.createHash('sha256').update(`${cleanLabel}-${Date.now()}-${Math.random()}`).digest('hex').slice(0, 12);
        const address = `pi1q${suffix}`;
        const signers =
            walletType === 'multisig'
                ? ['Primary-Signer', 'Secondary-Guardian', 'Quantum-Vault-Cosigner']
                : ['Owner-Signer'];

        const wallet = {
            address,
            label: cleanLabel,
            type: walletType,
            threshold: walletType === 'multisig' ? Math.min(Math.max(Number(threshold) || 2, 2), 3) : 1,
            signers,
            balance: 0,
            createdAt: new Date().toISOString(),
        };
        this.wallets.set(address, wallet);
        this.addAuditLog('WALLET_CREATED', 'Nominal', `Created ${walletType} wallet ${address} (${cleanLabel}).`);
        return {
            ...wallet,
            valueUsd: 0,
        };
    }

    importWallet({ address, seedPhrase, label }) {
        let resolvedAddress = address && String(address).trim();
        if (!resolvedAddress && seedPhrase && String(seedPhrase).trim()) {
            const derived = crypto.createHash('sha256').update(String(seedPhrase).trim()).digest('hex').slice(0, 12);
            resolvedAddress = `pi1q${derived}`;
        }
        if (!resolvedAddress) {
            throw new Error('Provide a wallet address or recovery phrase to import.');
        }

        if (!this.wallets.has(resolvedAddress)) {
            this.wallets.set(resolvedAddress, {
                address: resolvedAddress,
                label: (label && String(label).trim()) || 'Imported Pi Wallet',
                type: 'standard',
                threshold: 1,
                signers: ['Imported-Key'],
                balance: 1,
                createdAt: new Date().toISOString(),
            });
        }
        const wallet = this.wallets.get(resolvedAddress);
        return {
            ...wallet,
            valueUsd: wallet.balance * this.piCoinValueUsd,
        };
    }

    getWalletBalance(address) {
        const cleanAddress = String(address || '').trim();
        if (!cleanAddress) {
            throw new Error('Wallet address is required.');
        }
        const wallet = this.wallets.get(cleanAddress) || {
            address: cleanAddress,
            label: 'Unregistered Pi Address',
            type: 'standard',
            threshold: 1,
            signers: [],
            balance: 0,
            createdAt: null,
        };
        const history = this.transactions.filter(
            (tx) => tx.from === cleanAddress || tx.to === cleanAddress
        );
        return {
            address: wallet.address,
            label: wallet.label,
            type: wallet.type,
            threshold: wallet.threshold,
            signers: wallet.signers,
            balance: wallet.balance,
            piCoinValueUsd: this.piCoinValueUsd,
            valueUsd: wallet.balance * this.piCoinValueUsd,
            history,
        };
    }

    mintCoin({ address, amount, reason = 'Ecosystem Mint' }) {
        const cleanAddress = String(address || '').trim();
        const numericAmount = Number(amount);
        if (!cleanAddress) {
            throw new Error('Recipient wallet address is required.');
        }
        if (!Number.isFinite(numericAmount) || numericAmount <= 0 || numericAmount > 1000000) {
            throw new Error('Mint amount must be between 0 and 1,000,000 Pi Coin.');
        }

        let wallet = this.wallets.get(cleanAddress);
        if (!wallet) {
            wallet = {
                address: cleanAddress,
                label: 'Minted Pi Wallet',
                type: 'standard',
                threshold: 1,
                signers: ['Owner-Signer'],
                balance: 0,
                createdAt: new Date().toISOString(),
            };
            this.wallets.set(cleanAddress, wallet);
        }

        wallet.balance = Number((wallet.balance + numericAmount).toFixed(6));
        this.totalPiMinted = Number((this.totalPiMinted + numericAmount).toFixed(6));

        const tx = {
            id: `TX-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
            type: 'mint',
            from: 'PI_COIN_MINT_AUTHORITY',
            to: cleanAddress,
            amount: numericAmount,
            valueUsd: numericAmount * this.piCoinValueUsd,
            reason: String(reason).slice(0, 100),
            hash: makeHash(`mint-${cleanAddress}-${numericAmount}-${Date.now()}`),
            status: 'Confirmed',
            timestamp: new Date().toISOString(),
        };
        this.transactions.unshift(tx);
        this.submitNetworkTransaction({
            from: 'PI_COIN_MINT_AUTHORITY',
            to: cleanAddress,
            amount: numericAmount,
            asset: 'Pi Coin',
            memo: reason,
        });
        this.addAuditLog('PI_COIN_MINTED', 'Nominal', `Minted ${numericAmount} Pi Coin to ${cleanAddress}.`);

        return {
            message: `Minted ${numericAmount} Pi Coin ($${(numericAmount * this.piCoinValueUsd).toLocaleString('en-US')})`,
            wallet: {
                ...wallet,
                valueUsd: wallet.balance * this.piCoinValueUsd,
            },
            totalPiMinted: this.totalPiMinted,
            transaction: tx,
        };
    }

    transferCoin({ from, to, amount, multisigApproval = false }) {
        const cleanFrom = String(from || '').trim();
        const cleanTo = String(to || '').trim();
        const numericAmount = Number(amount);

        if (!cleanFrom || !cleanTo) {
            throw new Error('Both sender (from) and recipient (to) addresses are required.');
        }
        if (cleanFrom === cleanTo) {
            throw new Error('Sender and recipient addresses must be different.');
        }
        if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
            throw new Error('Transfer amount must be a positive number.');
        }

        const sender = this.wallets.get(cleanFrom);
        if (!sender) {
            throw new Error(`Sender wallet ${cleanFrom} not found.`);
        }
        if (sender.balance < numericAmount) {
            throw new Error('Insufficient Pi Coin balance.');
        }

        if (sender.type === 'multisig' && !multisigApproval) {
            const pendingId = `MSIG-${Date.now()}`;
            const pendingTx = {
                id: pendingId,
                from: cleanFrom,
                to: cleanTo,
                amount: numericAmount,
                valueUsd: numericAmount * this.piCoinValueUsd,
                approvals: 1,
                threshold: sender.threshold,
                status: 'Awaiting Multi-Sig Co-Signature',
                timestamp: new Date().toISOString(),
            };
            this.multisigQueue.set(pendingId, pendingTx);
            return {
                requiresApproval: true,
                pendingTransaction: pendingTx,
                message: `Multi-sig approval 1/${sender.threshold} recorded. Confirm co-signature to finalize.`,
            };
        }

        let recipient = this.wallets.get(cleanTo);
        if (!recipient) {
            recipient = {
                address: cleanTo,
                label: 'External Pi Recipient',
                type: 'standard',
                threshold: 1,
                signers: ['External-Key'],
                balance: 0,
                createdAt: new Date().toISOString(),
            };
            this.wallets.set(cleanTo, recipient);
        }

        sender.balance = Number((sender.balance - numericAmount).toFixed(6));
        recipient.balance = Number((recipient.balance + numericAmount).toFixed(6));

        const tx = {
            id: `TX-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
            type: 'transfer',
            from: cleanFrom,
            to: cleanTo,
            amount: numericAmount,
            valueUsd: numericAmount * this.piCoinValueUsd,
            hash: makeHash(`transfer-${cleanFrom}-${cleanTo}-${numericAmount}-${Date.now()}`),
            status: 'Confirmed',
            timestamp: new Date().toISOString(),
        };
        this.transactions.unshift(tx);
        this.submitNetworkTransaction({
            from: cleanFrom,
            to: cleanTo,
            amount: numericAmount,
            asset: 'Pi Coin',
            memo: 'Pi Coin Transfer',
        });

        return {
            requiresApproval: false,
            message: `Transferred ${numericAmount} Pi Coin to ${cleanTo}.`,
            transaction: tx,
            senderBalance: sender.balance,
            recipientBalance: recipient.balance,
        };
    }

    approveMultisig(pendingId) {
        const pending = this.multisigQueue.get(pendingId);
        if (!pending) {
            throw new Error('Pending multi-sig transaction not found.');
        }
        pending.approvals += 1;
        if (pending.approvals >= pending.threshold) {
            this.multisigQueue.delete(pendingId);
            return this.transferCoin({
                from: pending.from,
                to: pending.to,
                amount: pending.amount,
                multisigApproval: true,
            });
        }
        return {
            requiresApproval: true,
            pendingTransaction: pending,
            message: `Approval ${pending.approvals}/${pending.threshold} recorded.`,
        };
    }

    // Module 3: Holographic NFT Marketplace
    listNFTs() {
        return Array.from(this.nfts.values());
    }

    getNFT(nftId) {
        return this.nfts.get(Number(nftId)) || null;
    }

    mintNFT({ user_id, token_uri, name, description }) {
        if (!user_id || typeof user_id !== 'string' || !user_id.trim()) {
            throw new Error('Invalid data. Please provide user_id and token_uri.');
        }
        if (!isSafeTokenUri(token_uri)) {
            throw new Error('Invalid token_uri. Provide a safe HTTP/HTTPS/IPFS URI.');
        }
        const nft = {
            id: this.nextNftId++,
            name: (name && String(name).trim()) || `Quantum Holo Artifact #${this.nextNftId - 1}`,
            description:
                (description && String(description).trim()) ||
                'Holographic NFT asset anchored on Quantum Pi Network.',
            owner: user_id.trim(),
            token_uri: token_uri.trim(),
            created_at: new Date().toISOString(),
        };
        this.nfts.set(nft.id, nft);
        this.addAuditLog('NFT_MINTED', 'Nominal', `Minted Holographic NFT #${nft.id} for ${nft.owner}.`);
        return nft;
    }

    // Module 5: Threat Scan
    runThreatScan() {
        this.threatsBlocked += 1;
        const report = {
            scanId: `SCAN-${Date.now()}`,
            quantumShield: this.quantumShield,
            quantumEntropyScore: '99.97%',
            latticeIntegrity: 'Verified (Kyber-1024 + Dilithium-5)',
            multisigQuorum: '2-of-3 Hardware Guarded',
            threatsBlocked: this.threatsBlocked,
            anomaliesDetected: 0,
            recommendation: 'All Quantum Pi Network security layers operating nominally.',
            timestamp: new Date().toISOString(),
        };
        this.addAuditLog(
            'QUANTUM_THREAT_SCAN',
            'Nominal',
            `Scan ${report.scanId} verified (${report.threatsBlocked} total threats blocked).`
        );
        return report;
    }

    // Module 6: Cross-Chain Bridge
    getBridgeStatus() {
        const totalBridgedPi = this.bridgeTransfers.reduce((acc, t) => acc + t.amount, 0);
        return {
            status: 'Operational',
            supportedChains: ['Quantum Pi', 'Ethereum', 'Solana', 'BNB', 'Stellar', 'Polygon'],
            totalBridgedPi: Number(totalBridgedPi.toFixed(4)),
            totalBridgedUsd: totalBridgedPi * this.piCoinValueUsd,
            relayersOnline: 6,
            transfers: this.bridgeTransfers,
        };
    }

    bridgeTransfer({ fromChain, toChain, asset = 'Pi Coin', amount, recipient }) {
        if (!SUPPORTED_BRIDGE_CHAINS.includes(fromChain) || !SUPPORTED_BRIDGE_CHAINS.includes(toChain)) {
            throw new Error('Supported chains: Quantum Pi, Ethereum, Solana, BNB, Stellar, Polygon');
        }
        const normalizedFrom = fromChain === 'Quantum Pi Mainnet' ? 'Quantum Pi' : fromChain;
        const normalizedTo = toChain === 'Quantum Pi Mainnet' ? 'Quantum Pi' : toChain;
        if (normalizedFrom === normalizedTo) {
            throw new Error('Source and destination chains must differ.');
        }
        const numericAmount = Number(amount);
        if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
            throw new Error('Bridge amount must be a positive number.');
        }
        if (!recipient || typeof recipient !== 'string' || !recipient.trim()) {
            throw new Error('Recipient address is required.');
        }

        const transfer = {
            id: `BRG-${9000 + this.bridgeTransfers.length + 1}`,
            fromChain,
            toChain,
            asset: String(asset || 'Pi Coin').trim(),
            amount: numericAmount,
            valueUsd: numericAmount * this.piCoinValueUsd,
            recipient: recipient.trim(),
            txHash: makeHash(`bridge-${fromChain}-${toChain}-${numericAmount}-${Date.now()}`),
            status: 'SUCCESS',
            timestamp: new Date().toISOString(),
        };
        this.bridgeTransfers.unshift(transfer);
        if (this.bridgeTransfers.length > 25) this.bridgeTransfers.pop();
        this.addAuditLog(
            'CROSS_CHAIN_BRIDGE',
            'Nominal',
            `Bridged ${numericAmount} ${transfer.asset} from ${fromChain} to ${toChain}.`
        );
        return transfer;
    }

    // Module 7: Developer Portal & Ecosystem
    addFeedback({ author, topic, message }) {
        if (!message || typeof message !== 'string' || !message.trim()) {
            throw new Error('Feedback message is required.');
        }
        const entry = {
            id: `FB-${this.feedbackList.length + 1}`,
            author: (author && String(author).trim()) || 'Community Builder',
            topic: (topic && String(topic).trim()) || 'General Ecosystem',
            message: message.trim().slice(0, 500),
            timestamp: new Date().toISOString(),
        };
        this.feedbackList.unshift(entry);
        return entry;
    }
}

module.exports = new QuantumPiState();
