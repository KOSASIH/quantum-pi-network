// src/main/services/quantumPiState.js

const crypto = require('crypto');
const GovernanceService = require('../../governance/GovernanceService');

const PI_COIN_VALUE_USD = 314159;
const MAX_QPI_SUPPLY = 1000000000000; // 1 Trillion QPI FIXED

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
        this.qpiSymbol = 'QPI';
        this.qpiShortLogo = 'qPi';
        this.qpiName = 'Quantum Pi Network Coin';
        this.qpiType = 'Smart Hybrid Stablecoin';
        this.qpiDecimals = 18;
        this.maxQpiSupply = MAX_QPI_SUPPLY;
        this.piCoinValueUsd = PI_COIN_VALUE_USD;
        this.qpiPriceUsd = PI_COIN_VALUE_USD;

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
                    priceQpi: 10,
                    priceUsd: 10 * PI_COIN_VALUE_USD,
                    mintFeeQpi: 0.01,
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
                    priceQpi: 25,
                    priceUsd: 25 * PI_COIN_VALUE_USD,
                    mintFeeQpi: 0.01,
                    created_at: new Date(Date.now() - 86400000 * 2).toISOString(),
                },
            ],
        ]);
        this.initialSeedNftCount = this.nfts.size;
        this.nextNftId = 3;

        this.auditLogs = [
            {
                id: 'AUD-1001',
                event: 'QUANTUM_VAULT_QPI_ACTIVE',
                severity: 'Nominal',
                detail: 'Quantum Vault for QPI protected by Kyber-1024 + Dilithium-5 across 21,846 online validators.',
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
                asset: 'QPI',
                amount: 1.25,
                feeQpi: 0.001,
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
                asset: 'QPI',
                amount: 0.75,
                feeQpi: 0.001,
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
                asset: 'QPI',
                amount: 0.5,
                feeQpi: 0.001,
                valueUsd: 0.5 * PI_COIN_VALUE_USD,
                recipient: 'bnb1qquantum0001cijoho',
                txHash: makeHash('bridge-seed-3'),
                status: 'SUCCESS',
                timestamp: new Date(Date.now() - 1800000).toISOString(),
            },
        ];

        this.qpiTokenomics = [
            { label: 'Community Mining & Daily Transactions', percent: 50, amountLabel: '500B QPI', note: 'Daily Pulsa, Food, RWA, Shopping & Peer Transfers' },
            { label: 'Ecosystem & RWA', percent: 20, amountLabel: '200B QPI', note: 'Gold, Kopi Farm, Real Estate & Merchant Backing' },
            { label: 'Treasury KOSASIH', percent: 15, amountLabel: '150B QPI - Locked', note: 'KOSASIH / Cijoho 001 Long-Term Protocol Vault' },
            { label: 'Developers & Partners', percent: 10, amountLabel: '100B QPI', note: 'Builder Grants, Holographic NFT & SDK Tooling' },
            { label: 'Reserve & Stability Fund', percent: 5, amountLabel: '50B QPI', note: 'Auto-Stabilization & Quantum Liquidity Reserve' },
        ];

        this.everydayPayItems = [
            {
                id: 'pay-pulsa-50k',
                title: 'Pulsa Telkomsel 50K',
                category: 'Telecom',
                idrAmount: 50000,
                amountQpi: 0.000159,
                buttonLabel: 'Pay',
                recipient: 'Telkomsel QPI Billpay',
            },
            {
                id: 'pay-pln-100k',
                title: 'Listrik PLN 100K',
                category: 'Electricity',
                idrAmount: 100000,
                amountQpi: 0.000318,
                buttonLabel: 'Pay',
                recipient: 'PLN QPI Utility',
            },
            {
                id: 'pay-pdam-50k',
                title: 'Air PDAM 50K',
                category: 'Water Utility',
                idrAmount: 50000,
                amountQpi: 0.000159,
                buttonLabel: 'Pay',
                recipient: 'PDAM QPI Utility',
            },
            {
                id: 'pay-nasgor-kosasih',
                title: 'Nasi Goreng KOSASIH',
                category: 'Food',
                idrAmount: 8000,
                amountQpi: 0.000025,
                buttonLabel: 'Order',
                recipient: 'Dapur KOSASIH Cijoho',
            },
            {
                id: 'pay-kopi-aren',
                title: 'Kopi Susu Gula Aren',
                category: 'Beverage',
                idrAmount: 5000,
                amountQpi: 0.000016,
                buttonLabel: 'Order',
                recipient: 'Warung Kopi KOSASIH',
            },
            {
                id: 'pay-ojek-20k',
                title: 'Ojek Online 20K',
                category: 'Mobility',
                idrAmount: 20000,
                amountQpi: 0.000064,
                buttonLabel: 'Order',
                recipient: 'QPI Ride Mobility',
            },
        ];

        this.stakingPlans = [
            {
                id: 'flexi',
                name: 'Flexi',
                durationLabel: '7 Days',
                durationDays: 7,
                apy: 12,
                minQpi: 1,
            },
            {
                id: '90d',
                name: '90 Days',
                durationLabel: '90 Days',
                durationDays: 90,
                apy: 25,
                minQpi: 10,
            },
            {
                id: '365d',
                name: '365 Days',
                durationLabel: '365 Days',
                durationDays: 365,
                apy: 50,
                minQpi: 100,
            },
        ];
        this.stakingPositions = new Map();

        this.merchants = [
            {
                id: 'MRC-1',
                storeName: 'Warung Kopi KOSASIH',
                productName: 'Kopi',
                priceQpi: 0.000016,
                idrEstimate: 5000,
                ownerAddress: 'pi1qquantum0001',
                createdAt: new Date(Date.now() - 86400000 * 3).toISOString(),
            },
            {
                id: 'MRC-2',
                storeName: 'Toko Emas Cijoho',
                productName: 'Emas 1gr',
                priceQpi: 0.003182,
                idrEstimate: 1000000,
                ownerAddress: 'pi1qquantum0001',
                createdAt: new Date(Date.now() - 86400000 * 1).toISOString(),
            },
        ];

        this.ecosystemUpdates = [
            {
                id: 'UPD-000',
                title: 'Quantum Pi Network v2.2 — QPI Everyday Pay, Staking & Merchant Launch',
                date: '2026-12-11',
                summary:
                    'Added QPI PAY testnet checkout (Pulsa, PLN, PDAM, Food, Coffee, Ojek), QPI Staking (12%/25%/50% APY with live reward accrual), Merchant Storefront Creator, and Wallet QR Scan-to-Pay.',
            },
            {
                id: 'UPD-00',
                title: 'Quantum Pi Network v2.1 — QPI Main Coin Launch',
                date: '2026-12-11',
                summary:
                    'Launched Quantum Pi Network Coin (QPI / qPi) as the flagship 18-decimal Smart Hybrid Stablecoin capped at 1 Trillion QPI with fixed $314,159 GCV value for global daily transactions.',
            },
            {
                id: 'UPD-01',
                title: 'Quantum Pi Network v2.0 — Parent Command Center Live',
                date: '2026-12-09',
                summary:
                    'Upgraded Parent Command Center with 3-second PoQS auto-block production, 21,846 online validators, Kyber-1024 + Dilithium-5 security shield, and Solana/BNB/Ethereum bridge routing.',
            },
            {
                id: 'UPD-02',
                title: 'Holographic 3D NFT Viewer & QPI Marketplace Pricing',
                date: '2026-12-05',
                summary:
                    'Instant zero-refresh NFT minting (0.01 QPI fee) with Three.js GLTFLoader and interactive wireframe holographic geometry fallback.',
            },
        ];

        this.feedbackList = [
            {
                id: 'FB-1',
                author: 'Cijoho Builder',
                topic: 'QPI Main Coin',
                message: '1 QPI = $314,159 FIXED across wallet, NFT marketplace, QPI Vault, and Solana/BNB/Ethereum bridge.',
                timestamp: new Date(Date.now() - 86400000).toISOString(),
            },
        ];
    }

    seedWallets() {
        const initial = [
            {
                address: 'pi1qquantum0001',
                label: 'KOSASIH / Cijoho 001 QPI Vault',
                type: 'multisig',
                threshold: 2,
                signers: ['KOSASIH-Key-1', 'Cijoho-Node-2', 'Quantum-Hardware-3'],
                balance: 100,
                createdAt: new Date(Date.now() - 86400000 * 10).toISOString(),
            },
            {
                address: 'pi1qquantum0002',
                label: 'Quantum Validator QPI Pool',
                type: 'standard',
                threshold: 1,
                signers: ['Validator-Key-1'],
                balance: 50,
                createdAt: new Date(Date.now() - 86400000 * 7).toISOString(),
            },
            {
                address: 'pi1qecosystem003',
                label: 'Ecosystem & Daily Pay Vault',
                type: 'standard',
                threshold: 1,
                signers: ['Grants-Key-1'],
                balance: 25,
                createdAt: new Date(Date.now() - 86400000 * 4).toISOString(),
            },
        ];

        initial.forEach((w) => this.wallets.set(w.address, w));

        this.transactions.push(
            {
                id: 'TX-GENESIS-01',
                type: 'mint',
                from: 'QPI_MINT_AUTHORITY',
                to: 'pi1qquantum0001',
                amount: 100,
                asset: 'QPI',
                valueUsd: 100 * PI_COIN_VALUE_USD,
                hash: makeHash('tx-genesis-01'),
                status: 'Confirmed',
                timestamp: new Date(Date.now() - 86400000 * 10).toISOString(),
            },
            {
                id: 'TX-GENESIS-BRIDGE-01',
                type: 'bridge',
                from: 'Solana',
                to: 'pi1qquantum0001',
                amount: 0.75,
                asset: 'QPI',
                feeQpi: 0.001,
                valueUsd: 0.75 * PI_COIN_VALUE_USD,
                hash: makeHash('bridge-seed-2'),
                status: 'SUCCESS',
                timestamp: new Date(Date.now() - 3600000).toISOString(),
            }
        );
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

    getQpiStatus() {
        const circulating = this.totalPiMinted;
        const circulatingPercent = Number(((circulating / this.maxQpiSupply) * 100).toFixed(6));
        return {
            symbol: this.qpiSymbol,
            shortLogo: this.qpiShortLogo,
            name: this.qpiName,
            totalSupply: this.maxQpiSupply,
            circulating,
            circulatingPercent,
            price: this.qpiPriceUsd,
            decimals: this.qpiDecimals,
            type: this.qpiType,
            holders: this.validatorsOnline,
            marketCapUsd: circulating * this.qpiPriceUsd,
            settlementTime: '0.9s',
            bridgeFeeQpi: 0.001,
            nftMintFeeQpi: 0.01,
            tokenomics: this.qpiTokenomics,
        };
    }

    // Module 1: Mainnet Core & Parent Command Center Telemetry
    getNetworkStatus() {
        return {
            projectName: 'Quantum Pi Network',
            version: 'v2.2',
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
            qpi: this.getQpiStatus(),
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

    submitNetworkTransaction({ from, to, amount, asset = 'QPI', memo = '' }) {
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
            asset: String(asset || 'QPI').trim(),
            memo: String(memo || '').trim().slice(0, 140),
            status: 'Mempool',
            timestamp: new Date().toISOString(),
        };

        this.mempool.unshift(tx);
        if (this.mempool.length > 30) this.mempool.pop();
        return tx;
    }

    // Module 2: QPI & Pi Coin Wallet
    listWallets() {
        return Array.from(this.wallets.values()).map((w) => ({
            ...w,
            symbol: this.qpiSymbol,
            valueUsd: w.balance * this.piCoinValueUsd,
        }));
    }

    createWallet({ label, type = 'standard', threshold = 1 }) {
        const cleanLabel = (label && String(label).trim()) || 'Quantum Pi QPI Wallet';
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
        this.addAuditLog('WALLET_CREATED', 'Nominal', `Created ${walletType} QPI wallet ${address} (${cleanLabel}).`);
        return {
            ...wallet,
            symbol: this.qpiSymbol,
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
                label: (label && String(label).trim()) || 'Imported QPI Wallet',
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
            symbol: this.qpiSymbol,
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
            label: 'Unregistered QPI Address',
            type: 'standard',
            threshold: 1,
            signers: [],
            balance: 0,
            createdAt: null,
        };
        const history = this.transactions
            .filter((tx) => tx.from === cleanAddress || tx.to === cleanAddress)
            .map((tx) => {
                let displayType = tx.type;
                if (tx.type === 'transfer') {
                    displayType = tx.from === cleanAddress ? 'send' : 'receive';
                }
                return {
                    ...tx,
                    displayType,
                };
            });

        return {
            address: wallet.address,
            symbol: this.qpiSymbol,
            label: wallet.label,
            type: wallet.type,
            threshold: wallet.threshold,
            signers: wallet.signers,
            balance: wallet.balance,
            qpiBalance: wallet.balance,
            decimals: this.qpiDecimals,
            piCoinValueUsd: this.piCoinValueUsd,
            priceUsd: this.qpiPriceUsd,
            valueUsd: wallet.balance * this.piCoinValueUsd,
            history,
        };
    }

    mintCoin({ address, to, amount, reason = 'QPI Ecosystem Mint' }) {
        const cleanAddress = String(to || address || '').trim();
        const numericAmount = Number(amount);
        if (!cleanAddress) {
            throw new Error('Recipient wallet address is required.');
        }
        if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
            throw new Error('Mint amount must be a positive number.');
        }
        if (this.totalPiMinted + numericAmount > this.maxQpiSupply) {
            throw new Error('Max Supply 1 Trillion Reached!');
        }

        let wallet = this.wallets.get(cleanAddress);
        if (!wallet) {
            wallet = {
                address: cleanAddress,
                label: 'QPI Holder Wallet',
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
            from: 'QPI_MINT_AUTHORITY',
            to: cleanAddress,
            amount: numericAmount,
            asset: 'QPI',
            valueUsd: numericAmount * this.piCoinValueUsd,
            reason: String(reason).slice(0, 100),
            hash: makeHash(`mint-${cleanAddress}-${numericAmount}-${Date.now()}`),
            status: 'Confirmed',
            timestamp: new Date().toISOString(),
        };
        this.transactions.unshift(tx);
        this.submitNetworkTransaction({
            from: 'QPI_MINT_AUTHORITY',
            to: cleanAddress,
            amount: numericAmount,
            asset: 'QPI',
            memo: reason,
        });
        this.addAuditLog('QPI_MINTED', 'Nominal', `Minted ${numericAmount} QPI to ${cleanAddress}.`);

        return {
            message: `Minted ${numericAmount} QPI ($${(numericAmount * this.piCoinValueUsd).toLocaleString('en-US')})`,
            symbol: this.qpiSymbol,
            wallet: {
                ...wallet,
                symbol: this.qpiSymbol,
                valueUsd: wallet.balance * this.piCoinValueUsd,
            },
            totalPiMinted: this.totalPiMinted,
            circulating: this.totalPiMinted,
            totalSupply: this.maxQpiSupply,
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
            throw new Error('Insufficient QPI balance.');
        }

        if (sender.type === 'multisig' && !multisigApproval) {
            const pendingId = `MSIG-${Date.now()}`;
            const pendingTx = {
                id: pendingId,
                from: cleanFrom,
                to: cleanTo,
                amount: numericAmount,
                asset: 'QPI',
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
                message: `Multi-sig approval 1/${sender.threshold} recorded. Confirm co-signature to finalize QPI transfer.`,
            };
        }

        let recipient = this.wallets.get(cleanTo);
        if (!recipient) {
            recipient = {
                address: cleanTo,
                label: 'External QPI Recipient',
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
            asset: 'QPI',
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
            asset: 'QPI',
            memo: 'QPI Transfer',
        });

        return {
            requiresApproval: false,
            symbol: this.qpiSymbol,
            message: `Transferred ${numericAmount} QPI to ${cleanTo}.`,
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

    // Module 3: Holographic NFT Marketplace (Priced in QPI)
    listNFTs() {
        return Array.from(this.nfts.values());
    }

    getNFT(nftId) {
        return this.nfts.get(Number(nftId)) || null;
    }

    mintNFT({ user_id, token_uri, name, description, priceQpi }) {
        if (!user_id || typeof user_id !== 'string' || !user_id.trim()) {
            throw new Error('Invalid data. Please provide user_id and token_uri.');
        }
        if (!isSafeTokenUri(token_uri)) {
            throw new Error('Invalid token_uri. Provide a safe HTTP/HTTPS/IPFS URI.');
        }
        const parsedPrice = Number(priceQpi);
        const resolvedPriceQpi = Number.isFinite(parsedPrice) && parsedPrice > 0 ? parsedPrice : 10;
        const nft = {
            id: this.nextNftId++,
            name: (name && String(name).trim()) || `Quantum Holo Artifact #${this.nextNftId - 1}`,
            description:
                (description && String(description).trim()) ||
                'Holographic NFT asset anchored on Quantum Pi Network.',
            owner: user_id.trim(),
            token_uri: token_uri.trim(),
            priceQpi: resolvedPriceQpi,
            priceUsd: resolvedPriceQpi * this.piCoinValueUsd,
            mintFeeQpi: 0.01,
            created_at: new Date().toISOString(),
        };
        this.nfts.set(nft.id, nft);
        this.addAuditLog('NFT_MINTED', 'Nominal', `Minted Holographic NFT #${nft.id} for ${nft.owner} (Fee: 0.01 QPI).`);
        return nft;
    }

    // Module 5: Threat Scan & QPI Vault
    getQpiVaultSummary() {
        const genesisVault = this.wallets.get('pi1qquantum0001');
        const qpiVaultBalance = genesisVault ? genesisVault.balance : 100;
        return {
            vaultAddress: 'pi1qquantum0001',
            qpiVaultBalance,
            qpiVaultValueUsd: qpiVaultBalance * this.piCoinValueUsd,
            shield: this.quantumShield,
        };
    }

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
            qpiVaultStatus: 'Protected',
            recommendation: 'All Quantum Pi Network & QPI Vault security layers operating nominally.',
            timestamp: new Date().toISOString(),
        };
        this.addAuditLog(
            'QUANTUM_THREAT_SCAN',
            'Nominal',
            `Scan ${report.scanId} verified (${report.threatsBlocked} total threats blocked).`
        );
        return report;
    }

    // Module 6: Cross-Chain QPI Bridge
    getBridgeStatus() {
        const totalBridgedQpi = this.bridgeTransfers.reduce((acc, t) => acc + t.amount, 0);
        return {
            status: 'Operational',
            primaryAsset: 'QPI',
            parityRule: '1 QPI = 1 QPI on all chains',
            feeQpi: 0.001,
            qpiPriceUsd: this.qpiPriceUsd,
            supportedChains: ['Quantum Pi', 'Ethereum', 'Solana', 'BNB', 'Stellar', 'Polygon'],
            totalBridgedPi: Number(totalBridgedQpi.toFixed(4)),
            totalBridgedQpi: Number(totalBridgedQpi.toFixed(4)),
            totalBridgedUsd: totalBridgedQpi * this.piCoinValueUsd,
            relayersOnline: 6,
            transfers: this.bridgeTransfers,
        };
    }

    bridgeTransfer({ fromChain, toChain, asset = 'QPI', amount, recipient }) {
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

        const resolvedAsset = String(asset || 'QPI').trim();
        const feeQpi = 0.001;
        const transfer = {
            id: `BRG-${9000 + this.bridgeTransfers.length + 1}`,
            fromChain,
            toChain,
            asset: resolvedAsset,
            amount: numericAmount,
            feeQpi,
            valueUsd: numericAmount * this.piCoinValueUsd,
            recipient: recipient.trim(),
            txHash: makeHash(`bridge-${fromChain}-${toChain}-${numericAmount}-${Date.now()}`),
            status: 'SUCCESS',
            timestamp: new Date().toISOString(),
        };
        this.bridgeTransfers.unshift(transfer);
        if (this.bridgeTransfers.length > 25) this.bridgeTransfers.pop();

        this.transactions.unshift({
            id: transfer.id,
            type: 'bridge',
            from: fromChain,
            to: recipient.trim(),
            amount: numericAmount,
            asset: resolvedAsset,
            feeQpi,
            valueUsd: transfer.valueUsd,
            hash: transfer.txHash,
            status: 'SUCCESS',
            timestamp: transfer.timestamp,
        });

        this.addAuditLog(
            'CROSS_CHAIN_QPI_BRIDGE',
            'Nominal',
            `Bridged ${numericAmount} ${transfer.asset} (Fee: 0.001 QPI) from ${fromChain} to ${toChain}.`
        );
        return transfer;
    }

    // v2.2: QPI Everyday Pay & Merchant Checkout
    getEverydayPayCatalog() {
        return this.everydayPayItems.map((item) => ({
            ...item,
            valueUsd: Number((item.amountQpi * this.piCoinValueUsd).toFixed(4)),
        }));
    }

    payWithQpi({ address = 'pi1qquantum0001', itemName, amountQpi, idrAmount = 0, type = 'pay', recipient = 'QPI_EVERYDAY_PAY' }) {
        const cleanAddress = String(address || 'pi1qquantum0001').trim();
        const numericAmount = Number(amountQpi);
        if (!cleanAddress) {
            throw new Error('Wallet address is required.');
        }
        if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
            throw new Error('Payment amount in QPI must be a positive number.');
        }
        const wallet = this.wallets.get(cleanAddress);
        if (!wallet) {
            throw new Error(`Wallet ${cleanAddress} not found.`);
        }
        if (wallet.balance < numericAmount) {
            throw new Error('Insufficient QPI balance.');
        }

        wallet.balance = Number((wallet.balance - numericAmount).toFixed(6));
        const txType = type === 'merchant' ? 'merchant' : 'pay';
        const label = (itemName && String(itemName).trim()) || 'QPI Everyday Payment';

        const tx = {
            id: `PAY-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
            type: txType,
            from: cleanAddress,
            to: String(recipient || label).trim(),
            itemName: label,
            idrAmount: Number(idrAmount) || 0,
            amount: numericAmount,
            asset: 'QPI',
            valueUsd: Number((numericAmount * this.piCoinValueUsd).toFixed(4)),
            hash: makeHash(`pay-${cleanAddress}-${label}-${numericAmount}-${Date.now()}`),
            status: 'SUCCESS (TESTNET)',
            timestamp: new Date().toISOString(),
        };
        this.transactions.unshift(tx);
        this.submitNetworkTransaction({
            from: cleanAddress,
            to: tx.to,
            amount: numericAmount,
            asset: 'QPI',
            memo: label,
        });
        this.addAuditLog(
            txType === 'merchant' ? 'QPI_MERCHANT_PURCHASE' : 'QPI_EVERYDAY_PAY',
            'Nominal',
            `${cleanAddress} paid ${numericAmount} QPI for ${label}.`
        );

        return {
            message: 'Payment Success! ✅ TESTNET ONLY',
            address: cleanAddress,
            balance: wallet.balance,
            valueUsd: wallet.balance * this.piCoinValueUsd,
            transaction: tx,
        };
    }

    // v2.2: QPI Staking
    ensureStakingPosition(address) {
        const cleanAddress = String(address || 'pi1qquantum0001').trim();
        if (!this.stakingPositions.has(cleanAddress)) {
            this.stakingPositions.set(cleanAddress, {
                address: cleanAddress,
                stakedQpi: 0,
                rewardsQpi: 0,
                stakes: [],
            });
        }
        return this.stakingPositions.get(cleanAddress);
    }

    getStakingStatus(address = 'pi1qquantum0001') {
        const cleanAddress = String(address || 'pi1qquantum0001').trim();
        const pos = this.ensureStakingPosition(cleanAddress);
        const wallet = this.wallets.get(cleanAddress);
        const balance = wallet ? wallet.balance : 0;
        return {
            address: cleanAddress,
            balance,
            valueUsd: balance * this.piCoinValueUsd,
            stakedQpi: pos.stakedQpi,
            rewardsQpi: pos.rewardsQpi,
            stakes: pos.stakes,
            plans: this.stakingPlans,
        };
    }

    stakeQpi({ address = 'pi1qquantum0001', planId = 'flexi', amount }) {
        const cleanAddress = String(address || 'pi1qquantum0001').trim();
        const numericAmount = Number(amount);
        const plan = this.stakingPlans.find((p) => p.id === planId) || this.stakingPlans[0];
        if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
            throw new Error('Stake amount must be a positive number.');
        }
        if (numericAmount < plan.minQpi) {
            throw new Error(`Minimum stake for ${plan.name} plan is ${plan.minQpi} QPI.`);
        }
        const wallet = this.wallets.get(cleanAddress);
        if (!wallet) {
            throw new Error(`Wallet ${cleanAddress} not found.`);
        }
        if (wallet.balance < numericAmount) {
            throw new Error('Insufficient QPI balance to stake.');
        }

        wallet.balance = Number((wallet.balance - numericAmount).toFixed(6));
        const pos = this.ensureStakingPosition(cleanAddress);
        pos.stakedQpi = Number((pos.stakedQpi + numericAmount).toFixed(6));
        pos.stakes.unshift({
            id: `STK-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
            planId: plan.id,
            planName: plan.name,
            durationLabel: plan.durationLabel,
            apy: plan.apy,
            amount: numericAmount,
            stakedAt: new Date().toISOString(),
        });

        const tx = {
            id: `TX-STK-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
            type: 'stake',
            from: cleanAddress,
            to: `QPI_STAKING_${plan.id.toUpperCase()}`,
            amount: numericAmount,
            asset: 'QPI',
            valueUsd: numericAmount * this.piCoinValueUsd,
            hash: makeHash(`stake-${cleanAddress}-${plan.id}-${numericAmount}-${Date.now()}`),
            status: 'Confirmed',
            timestamp: new Date().toISOString(),
        };
        this.transactions.unshift(tx);
        this.addAuditLog('QPI_STAKED', 'Nominal', `${cleanAddress} staked ${numericAmount} QPI in ${plan.name} (${plan.apy}% APY).`);

        return {
            message: 'Staked! ✅',
            ...this.getStakingStatus(cleanAddress),
            transaction: tx,
        };
    }

    unstakeQpi({ address = 'pi1qquantum0001', claimOnly = false, amount, simulatedRewards = 0 }) {
        const cleanAddress = String(address || 'pi1qquantum0001').trim();
        const wallet = this.wallets.get(cleanAddress);
        if (!wallet) {
            throw new Error(`Wallet ${cleanAddress} not found.`);
        }
        const pos = this.ensureStakingPosition(cleanAddress);
        const safeSimRewards = Number.isFinite(Number(simulatedRewards)) && Number(simulatedRewards) > 0
            ? Math.min(Number(simulatedRewards), 100)
            : 0;
        const rewardCredit = Number(Math.max(pos.rewardsQpi, safeSimRewards).toFixed(6));

        if (claimOnly) {
            if (rewardCredit > 0) {
                wallet.balance = Number((wallet.balance + rewardCredit).toFixed(6));
                const tx = {
                    id: `TX-CLM-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
                    type: 'claim',
                    from: 'QPI_STAKING_REWARDS',
                    to: cleanAddress,
                    amount: rewardCredit,
                    asset: 'QPI',
                    valueUsd: rewardCredit * this.piCoinValueUsd,
                    hash: makeHash(`claim-${cleanAddress}-${rewardCredit}-${Date.now()}`),
                    status: 'Confirmed',
                    timestamp: new Date().toISOString(),
                };
                this.transactions.unshift(tx);
                this.addAuditLog('QPI_REWARD_CLAIMED', 'Nominal', `${cleanAddress} claimed ${rewardCredit} QPI staking rewards.`);
            }
            pos.rewardsQpi = 0;
            return {
                message: 'Claimed! ✅',
                claimedRewardsQpi: rewardCredit,
                ...this.getStakingStatus(cleanAddress),
            };
        }

        const unstakeAmount = amount !== undefined && amount !== null && amount !== ''
            ? Number(amount)
            : pos.stakedQpi;
        if (!Number.isFinite(unstakeAmount) || unstakeAmount <= 0 || unstakeAmount > pos.stakedQpi) {
            throw new Error('Invalid unstake amount or no staked QPI available.');
        }

        pos.stakedQpi = Number((pos.stakedQpi - unstakeAmount).toFixed(6));
        if (pos.stakedQpi === 0) {
            pos.stakes = [];
        }
        const totalReturn = Number((unstakeAmount + rewardCredit).toFixed(6));
        wallet.balance = Number((wallet.balance + totalReturn).toFixed(6));
        pos.rewardsQpi = 0;

        const tx = {
            id: `TX-USTK-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
            type: 'unstake',
            from: 'QPI_STAKING_VAULT',
            to: cleanAddress,
            amount: totalReturn,
            asset: 'QPI',
            valueUsd: totalReturn * this.piCoinValueUsd,
            hash: makeHash(`unstake-${cleanAddress}-${totalReturn}-${Date.now()}`),
            status: 'Confirmed',
            timestamp: new Date().toISOString(),
        };
        this.transactions.unshift(tx);
        this.addAuditLog('QPI_UNSTAKED', 'Nominal', `${cleanAddress} unstaked ${unstakeAmount} QPI (+${rewardCredit} QPI rewards).`);

        return {
            message: 'Unstaked & Claimed! ✅',
            unstakedQpi: unstakeAmount,
            claimedRewardsQpi: rewardCredit,
            ...this.getStakingStatus(cleanAddress),
            transaction: tx,
        };
    }

    // v2.2: QPI Merchants
    listMerchants() {
        return this.merchants.map((m) => ({
            ...m,
            priceUsd: Number((m.priceQpi * this.piCoinValueUsd).toFixed(4)),
        }));
    }

    createMerchant({ storeName, namaToko, productName, produk, priceQpi, hargaQpi, ownerAddress = 'pi1qquantum0001' }) {
        const cleanStore = String(storeName || namaToko || '').trim();
        const cleanProduct = String(productName || produk || '').trim();
        const numericPrice = Number(priceQpi !== undefined ? priceQpi : hargaQpi);

        if (!cleanStore) {
            throw new Error('Nama Toko (storeName) is required.');
        }
        if (!cleanProduct) {
            throw new Error('Produk (productName) is required.');
        }
        if (!Number.isFinite(numericPrice) || numericPrice <= 0) {
            throw new Error('Harga QPI (priceQpi) must be a positive number.');
        }

        const merchant = {
            id: `MRC-${this.merchants.length + 1}`,
            storeName: cleanStore.slice(0, 80),
            productName: cleanProduct.slice(0, 80),
            priceQpi: Number(numericPrice.toFixed(6)),
            priceUsd: Number((numericPrice * this.piCoinValueUsd).toFixed(4)),
            ownerAddress: String(ownerAddress || 'pi1qquantum0001').trim(),
            createdAt: new Date().toISOString(),
        };
        this.merchants.push(merchant);
        this.addAuditLog('QPI_MERCHANT_CREATED', 'Nominal', `Registered QPI merchant "${merchant.storeName}" (${merchant.productName} - ${merchant.priceQpi} QPI).`);

        return {
            message: 'Merchant Created! ✅',
            merchant,
        };
    }

    // Module 7: Developer Portal & Ecosystem
    addFeedback({ author, topic, message }) {
        if (!message || typeof message !== 'string' || !message.trim()) {
            throw new Error('Feedback message is required.');
        }
        const entry = {
            id: `FB-${this.feedbackList.length + 1}`,
            author: (author && String(author).trim()) || 'Community Builder',
            topic: (topic && String(topic).trim()) || 'QPI Ecosystem',
            message: message.trim().slice(0, 500),
            timestamp: new Date().toISOString(),
        };
        this.feedbackList.unshift(entry);
        return entry;
    }
}

module.exports = new QuantumPiState();
