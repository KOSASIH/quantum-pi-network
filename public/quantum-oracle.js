// Quantum Pi Network - Classic Static Portal Script (/portal)

(function initStaticPortal() {
    const walletStatusEl = document.getElementById('walletPortalStatus');
    const nftListEl = document.getElementById('portalNftList');
    const nftStatusEl = document.getElementById('nftPortalStatus');
    const oracleOutputEl = document.getElementById('oraclePortalOutput');

    async function loadPortalNfts() {
        if (!nftListEl) return;
        try {
            const res = await fetch('/api/marketplace/nfts');
            const nfts = await res.json();
            nftListEl.replaceChildren();
            nfts.slice(0, 6).forEach((nft) => {
                const row = document.createElement('div');
                row.className = 'nft-row';
                row.textContent = `NFT ID: ${nft.id} | ${nft.name} | Owner: ${nft.owner} | URI: ${nft.token_uri}`;
                nftListEl.appendChild(row);
            });
        } catch (err) {
            nftListEl.textContent = `Unable to load NFTs: ${err.message}`;
        }
    }

    async function inspectGenesisWallet() {
        if (!walletStatusEl) return;
        walletStatusEl.textContent = 'Checking genesis Pi wallet...';
        try {
            const res = await fetch('/api/wallet/pi1qquantum0001/balance');
            const data = await res.json();
            walletStatusEl.textContent = `Connected ${data.address}: ${data.balance} Pi Coin ($${Number(data.valueUsd).toLocaleString('en-US')})`;
        } catch (err) {
            walletStatusEl.textContent = `Wallet lookup failed: ${err.message}`;
        }
    }

    async function mintSampleNft() {
        if (!nftStatusEl) return;
        nftStatusEl.textContent = 'Minting Holographic NFT...';
        try {
            const suffix = Date.now();
            const res = await fetch('/api/nft/mint', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    user_id: 'pi1qquantum0001',
                    name: `Portal Artifact #${suffix}`,
                    token_uri: `https://quantum-pi.network/nft/${suffix}`,
                }),
            });
            const data = await res.json();
            if (!res.ok) throw new Error(data.error || 'Mint failed');
            nftStatusEl.textContent = `Minted NFT ID ${data.nft.id} for ${data.nft.owner}`;
            await loadPortalNfts();
        } catch (err) {
            nftStatusEl.textContent = `Mint failed: ${err.message}`;
        }
    }

    async function requestOracleData() {
        if (!oracleOutputEl) return;
        const queryInput = document.getElementById('oracleQueryInput');
        const query = (queryInput && queryInput.value.trim()) || 'Mainnet Status';
        try {
            const [netRes, qkdRes] = await Promise.all([
                fetch('/api/network/status'),
                fetch('/api/quantum/key', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ length: 32 }),
                }),
            ]);
            const net = await netRes.json();
            const qkd = await qkdRes.json();
            oracleOutputEl.textContent = JSON.stringify(
                {
                    query,
                    networkStatus: net.networkStatus,
                    blockHeight: net.blockHeight,
                    consensus: net.consensus,
                    piCoinValueUsd: net.piCoinValueUsd,
                    qkdEntropySample: qkd.key,
                    timestamp: new Date().toISOString(),
                },
                null,
                2
            );
        } catch (err) {
            oracleOutputEl.textContent = `Oracle query error: ${err.message}`;
        }
    }

    document.getElementById('connectWalletBtn')?.addEventListener('click', inspectGenesisWallet);
    document.getElementById('mintPortalNftBtn')?.addEventListener('click', mintSampleNft);
    document.getElementById('requestOracleBtn')?.addEventListener('click', requestOracleData);

    loadPortalNfts();
})();
