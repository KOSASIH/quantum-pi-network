const http = require('http');
const app = require('../../src/main/index');

let server;
let baseUrl;

function requestApi(method, path, body = null, headers = {}) {
    return new Promise((resolve, reject) => {
        const payload = body !== null ? JSON.stringify(body) : null;
        const reqHeaders = { ...headers };
        if (payload !== null) {
            reqHeaders['Content-Type'] = 'application/json';
            reqHeaders['Content-Length'] = Buffer.byteLength(payload);
        }

        const url = new URL(path, baseUrl);
        const req = http.request(
            url,
            {
                method,
                headers: reqHeaders,
            },
            (res) => {
                let raw = '';
                res.setEncoding('utf8');
                res.on('data', (chunk) => {
                    raw += chunk;
                });
                res.on('end', () => {
                    let parsed = null;
                    try {
                        parsed = raw ? JSON.parse(raw) : null;
                    } catch (_err) {
                        parsed = null;
                    }
                    resolve({
                        statusCode: res.statusCode,
                        body: parsed,
                        text: raw,
                    });
                });
            }
        );

        req.on('error', reject);
        if (payload !== null) {
            req.write(payload);
        }
        req.end();
    });
}

describe('Quantum Pi Network - Complete 7-Module API Suite', () => {
    beforeAll((done) => {
        server = http.createServer(app);
        server.listen(0, '127.0.0.1', () => {
            const addr = server.address();
            baseUrl = `http://127.0.0.1:${addr.port}`;
            done();
        });
    });

    afterAll((done) => {
        if (server) {
            server.close(done);
        } else {
            done();
        }
    });

    it('returns platform health and Quantum Pi identity', async () => {
        const res = await requestApi('GET', '/api/health');
        expect(res.statusCode).toBe(200);
        expect(res.body.status).toBe('ok');
        expect(res.body.project).toBe('Quantum Pi Network');
        expect(res.body.piCoinValueUsd).toBe(314159);
        expect(res.body.connections.database.mode).toBe('in-memory');
    });

    it('Module 1: Mainnet Core status, block production, and mempool tx', async () => {
        const statusRes = await requestApi('GET', '/api/network/status');
        expect(statusRes.statusCode).toBe(200);
        expect(statusRes.body.networkStatus).toBe('LIVE');
        expect(statusRes.body.validatorsCount).toBeGreaterThanOrEqual(7);

        const initialHeight = statusRes.body.blockHeight;

        const txRes = await requestApi('POST', '/api/network/transaction', {
            from: 'pi1qquantum0001',
            to: 'pi1qquantum0002',
            amount: 1.5,
        });
        expect(txRes.statusCode).toBe(201);
        expect(txRes.body.transaction.valueUsd).toBe(1.5 * 314159);

        const blockRes = await requestApi('POST', '/api/network/blocks/produce', {});
        expect(blockRes.statusCode).toBe(201);
        expect(blockRes.body.block.height).toBe(initialHeight + 1);
    });

    it('Module 2: Pi Coin mint, wallet create/import, balance, and multisig transfer', async () => {
        const createRes = await requestApi('POST', '/api/wallet/create', {
            label: 'Jest Standard Wallet',
            type: 'standard',
        });
        expect(createRes.statusCode).toBe(201);
        const walletAddress = createRes.body.address;
        expect(walletAddress.startsWith('pi1q')).toBe(true);

        const mintRes = await requestApi('POST', '/api/coin/mint', {
            address: walletAddress,
            amount: 2,
        });
        expect(mintRes.statusCode).toBe(201);
        expect(mintRes.body.wallet.balance).toBe(2);
        expect(mintRes.body.wallet.valueUsd).toBe(2 * 314159);

        const balRes = await requestApi('GET', `/api/wallet/${walletAddress}/balance`);
        expect(balRes.statusCode).toBe(200);
        expect(balRes.body.balance).toBe(2);

        const transferRes = await requestApi('POST', '/api/coin/transfer', {
            from: walletAddress,
            to: 'pi1qquantum0002',
            amount: 0.5,
        });
        expect(transferRes.statusCode).toBe(200);
        expect(transferRes.body.senderBalance).toBe(1.5);

        const multisigCreateRes = await requestApi('POST', '/api/wallet/create', {
            label: 'Jest MultiSig Vault',
            type: 'multisig',
            threshold: 2,
        });
        expect(multisigCreateRes.statusCode).toBe(201);
        const msAddress = multisigCreateRes.body.address;

        await requestApi('POST', '/api/coin/mint', { address: msAddress, amount: 3 });

        const msTransferRes = await requestApi('POST', '/api/coin/transfer', {
            from: msAddress,
            to: 'pi1qquantum0002',
            amount: 1,
        });
        expect(msTransferRes.statusCode).toBe(200);
        expect(msTransferRes.body.requiresApproval).toBe(true);

        const approveRes = await requestApi('POST', '/api/wallet/multisig/approve', {
            pendingId: msTransferRes.body.pendingTransaction.id,
        });
        expect(approveRes.statusCode).toBe(200);
        expect(approveRes.body.requiresApproval).toBe(false);
        expect(approveRes.body.senderBalance).toBe(2);

        const importRes = await requestApi('POST', '/api/wallet/import', {
            seedPhrase: 'quantum pi cijoho 001 test phrase',
            label: 'Imported Test',
        });
        expect(importRes.statusCode).toBe(200);
        expect(importRes.body.address.startsWith('pi1q')).toBe(true);
    });

    it('Module 3: Holographic NFT Marketplace & Portal', async () => {
        const listRes = await requestApi('GET', '/api/marketplace/nfts');
        expect(listRes.statusCode).toBe(200);
        expect(listRes.body.length).toBeGreaterThanOrEqual(2);
        expect(listRes.body[0].owner).toBe('pi1qquantum0001');

        const mintRes = await requestApi('POST', '/api/nft/mint', {
            user_id: 'pi1qquantum0001',
            token_uri: 'https://quantum-pi.network/nft/99',
            name: 'Test Holo Torus',
        });
        expect(mintRes.statusCode).toBe(201);
        const mintedId = mintRes.body.nft.id;

        const singleRes = await requestApi('GET', `/api/nft/${mintedId}`);
        expect(singleRes.statusCode).toBe(200);
        expect(singleRes.body.token_uri).toBe('https://quantum-pi.network/nft/99');

        const portalApiRes = await requestApi('GET', '/api/marketplace/portal');
        expect(portalApiRes.statusCode).toBe(200);
        expect(portalApiRes.body.portalUrl).toBe('/portal');
    });

    it('Module 4: Governance & DAO proposals and voting', async () => {
        const listRes = await requestApi('GET', '/api/governance/proposals');
        expect(listRes.statusCode).toBe(200);
        expect(listRes.body.length).toBeGreaterThanOrEqual(3);

        const propRes = await requestApi('POST', '/api/governance/proposal', {
            title: 'Upgrade PoQS Shard Throughput',
            description: 'Increase Quantum Pi validator shard concurrency by 2x.',
            proposer: 'KOSASIH / Cijoho 001',
        });
        expect(propRes.statusCode).toBe(201);
        const proposalId = propRes.body.id;

        const voteRes = await requestApi('POST', '/api/governance/vote', {
            proposalId,
            voter: 'pi1qquantum0001',
            vote: 'yes',
        });
        expect(voteRes.statusCode).toBe(200);
        expect(voteRes.body.votes.yes).toBe(2);
    });

    it('Module 5: Quantum Cryptography, Threat Scan & JWT Auth', async () => {
        const statusRes = await requestApi('GET', '/api/quantum/status');
        expect(statusRes.statusCode).toBe(200);

        const keypairRes = await requestApi('POST', '/api/quantum/keypair', {
            label: 'Jest Quantum Node',
        });
        expect(keypairRes.statusCode).toBe(200);
        expect(keypairRes.body.address.startsWith('pi1q')).toBe(true);

        const encRes = await requestApi('POST', '/api/quantum/encrypt', {
            message: 'Pi Coin GCV = $314,159',
        });
        expect(encRes.statusCode).toBe(200);
        expect(encRes.body.ciphertext).toBeTruthy();

        const decRes = await requestApi('POST', '/api/quantum/decrypt', encRes.body);
        expect(decRes.statusCode).toBe(200);
        expect(decRes.body.plaintext).toBe('Pi Coin GCV = $314,159');

        const scanRes = await requestApi('POST', '/api/quantum/threat-scan', {});
        expect(scanRes.statusCode).toBe(200);
        expect(scanRes.body.anomaliesDetected).toBe(0);

        const authRes = await requestApi('POST', '/api/auth/token', {
            address: 'pi1qquantum0001',
            role: 'architect',
        });
        expect(authRes.statusCode).toBe(200);

        const verifyRes = await requestApi('GET', '/api/auth/verify', null, {
            Authorization: `Bearer ${authRes.body.token}`,
        });
        expect(verifyRes.statusCode).toBe(200);
        expect(verifyRes.body.valid).toBe(true);
    });

    it('Module 6 & 7: Cross-Chain Bridge, Developer Portal, and Static Routes', async () => {
        const bridgeRes = await requestApi('POST', '/api/bridge/transfer', {
            fromChain: 'Quantum Pi Mainnet',
            toChain: 'Ethereum',
            asset: 'Pi Coin',
            amount: 2,
            recipient: '0x742d35Cc6634C0532925a3b844Bc454e4438f44e',
        });
        expect(bridgeRes.statusCode).toBe(201);
        expect(bridgeRes.body.transfer.valueUsd).toBe(2 * 314159);

        const ecoRes = await requestApi('GET', '/api/ecosystem/overview');
        expect(ecoRes.statusCode).toBe(200);
        expect(ecoRes.body.apiEndpoints.length).toBeGreaterThan(10);

        const fbRes = await requestApi('POST', '/api/ecosystem/feedback', {
            author: 'Tester',
            topic: 'Portal',
            message: 'All 7 modules operational.',
        });
        expect(fbRes.statusCode).toBe(201);

        const homeRes = await requestApi('GET', '/');
        expect(homeRes.statusCode).toBe(200);
        expect(homeRes.text).toContain('Quantum Pi Network');

        const portalPageRes = await requestApi('GET', '/portal/');
        expect(portalPageRes.statusCode).toBe(200);
        expect(portalPageRes.text).toContain('Quantum Pi Network Portal');
    });
});
