// Quantum Pi Network — Unified 7-Module Client & Three.js Holographic Engine

const PI_VALUE_USD = 314159;

function formatUsd(val) {
    return '$' + Number(val || 0).toLocaleString('en-US', { maximumFractionDigits: 2 });
}

function formatNumber(val) {
    return Number(val || 0).toLocaleString('en-US');
}

function shortHash(str) {
    if (!str) return '-';
    const s = String(str);
    return s.length > 18 ? `${s.slice(0, 10)}...${s.slice(-6)}` : s;
}

function setFeedback(el, text, isError = false) {
    if (!el) return;
    el.textContent = text || '';
    el.classList.toggle('error', Boolean(isError));
}

function clearElement(el) {
    while (el && el.firstChild) {
        el.removeChild(el.firstChild);
    }
}

function buildTable(headers, rows) {
    const table = document.createElement('table');
    const thead = document.createElement('thead');
    const trHead = document.createElement('tr');
    headers.forEach((h) => {
        const th = document.createElement('th');
        th.textContent = h.label;
        if (h.numeric) th.classList.add('num');
        trHead.appendChild(th);
    });
    thead.appendChild(trHead);
    table.appendChild(thead);

    const tbody = document.createElement('tbody');
    if (!rows.length) {
        const tr = document.createElement('tr');
        const td = document.createElement('td');
        td.colSpan = headers.length;
        td.textContent = 'No records available yet.';
        tr.appendChild(td);
        tbody.appendChild(tr);
    } else {
        rows.forEach((rowCells) => {
            const tr = document.createElement('tr');
            rowCells.forEach((cell, idx) => {
                const td = document.createElement('td');
                if (headers[idx] && headers[idx].numeric) td.classList.add('num');
                if (headers[idx] && headers[idx].mono) td.classList.add('mono');
                if (cell instanceof HTMLElement) {
                    td.appendChild(cell);
                } else {
                    td.textContent = cell == null ? '-' : String(cell);
                }
                tr.appendChild(td);
            });
            tbody.appendChild(tr);
        });
    }
    table.appendChild(tbody);
    return table;
}

function detectSoftwareGl() {
    try {
        const probe = document.createElement('canvas');
        const gl = probe.getContext('webgl2') || probe.getContext('webgl');
        if (!gl) return true;
        const ext = gl.getExtension('WEBGL_debug_renderer_info');
        const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
        const gpu = String(gl.getParameter(param) || '');
        const lose = gl.getExtension('WEBGL_lose_context');
        if (lose) lose.loseContext();
        return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    } catch {
        return true;
    }
}

const isSoftwareGl = detectSoftwareGl();
const prefersReducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// === BACKGROUND THREE.JS HOLOGRAPHIC NETWORK ===
(function initBackgroundScene() {
    const canvas = document.getElementById('quantum-bg-canvas');
    if (!canvas || typeof THREE === 'undefined') return;

    let renderer;
    try {
        renderer = new THREE.WebGLRenderer({
            canvas,
            antialias: !isSoftwareGl,
            alpha: true,
            powerPreference: 'high-performance',
        });
    } catch {
        return;
    }

    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(window.innerWidth, window.innerHeight);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 100);
    camera.position.set(0, 0, 7.5);

    const group = new THREE.Group();

    const torusGeo = new THREE.TorusKnotGeometry(2.1, 0.52, 96, 18);
    const torusMat = new THREE.MeshBasicMaterial({
        color: 0x00d4ff,
        wireframe: true,
        transparent: true,
        opacity: 0.24,
    });
    const torus = new THREE.Mesh(torusGeo, torusMat);
    group.add(torus);

    const ringGeo = new THREE.TorusGeometry(3.4, 0.025, 12, 80);
    const ringMat = new THREE.MeshBasicMaterial({
        color: 0x38bdf8,
        transparent: true,
        opacity: 0.35,
    });
    const outerRing = new THREE.Mesh(ringGeo, ringMat);
    outerRing.rotation.x = Math.PI / 3;
    group.add(outerRing);

    const particleCount = 120;
    const positions = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount; i += 1) {
        const theta = Math.random() * Math.PI * 2;
        const phi = Math.acos(2 * Math.random() - 1);
        const r = 3.2 + Math.random() * 2.4;
        positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
        positions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
        positions[i * 3 + 2] = r * Math.cos(phi);
    }
    const ptsGeo = new THREE.BufferGeometry();
    ptsGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const ptsMat = new THREE.PointsMaterial({ color: 0x7dd3fc, size: 0.06, transparent: true, opacity: 0.7 });
    const points = new THREE.Points(ptsGeo, ptsMat);
    group.add(points);

    scene.add(group);

    let contextLost = false;
    canvas.addEventListener('webglcontextlost', (e) => {
        e.preventDefault();
        contextLost = true;
    });
    canvas.addEventListener('webglcontextrestored', () => {
        contextLost = false;
    });

    window.addEventListener('resize', () => {
        camera.aspect = window.innerWidth / window.innerHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(window.innerWidth, window.innerHeight);
    });

    function afterDraw(cb) {
        const gl = renderer.getContext();
        if (gl && typeof gl.fenceSync === 'function') {
            const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
            gl.flush();
            const poll = () => {
                const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
                if (state === gl.UNSIGNALED) {
                    window.setTimeout(poll, 8);
                } else {
                    if (sync) gl.deleteSync(sync);
                    window.setTimeout(cb, 80);
                }
            };
            window.setTimeout(poll, 8);
        } else {
            window.setTimeout(cb, 80);
        }
    }

    let lastTime = performance.now();
    function tick(now) {
        if (contextLost) return;
        const dt = Math.min((now - lastTime) / 1000, 0.1);
        lastTime = now;

        if (!prefersReducedMotion) {
            group.rotation.y += dt * 0.18;
            group.rotation.x += dt * 0.06;
            outerRing.rotation.z -= dt * 0.12;
        }
        renderer.render(scene, camera);
        if (prefersReducedMotion) return;
        if (isSoftwareGl) {
            afterDraw(() => tick(performance.now()));
        } else {
            requestAnimationFrame(tick);
        }
    }

    renderer.render(scene, camera);
    if (!prefersReducedMotion) {
        if (isSoftwareGl) {
            afterDraw(() => tick(performance.now()));
        } else {
            requestAnimationFrame(tick);
        }
    }
})();

// === NAVIGATION ROUTER ===
const navLinks = document.querySelectorAll('[data-nav]');
const moduleViews = document.querySelectorAll('.module-view');
const primaryNav = document.getElementById('primaryNav');
const mobileNavToggle = document.getElementById('mobileNavToggle');

function switchModule(moduleName) {
    const targetId = `view-${moduleName}`;
    let matched = false;
    moduleViews.forEach((sec) => {
        const active = sec.id === targetId;
        sec.classList.toggle('active', active);
        if (active) matched = true;
    });
    if (!matched) return;

    navLinks.forEach((link) => {
        if (link.classList.contains('nav-link')) {
            link.classList.toggle('active', link.getAttribute('data-nav') === moduleName);
        }
    });

    if (primaryNav) primaryNav.classList.remove('open');
    if (mobileNavToggle) mobileNavToggle.setAttribute('aria-expanded', 'false');

    if (moduleName === 'dashboard') loadNetworkData();
    if (moduleName === 'wallet') loadWalletModule();
    if (moduleName === 'marketplace') fetchNFTs();
    if (moduleName === 'governance') loadProposals();
    if (moduleName === 'quantum') loadQuantumStatus();
    if (moduleName === 'bridge') loadBridgeStatus();
    if (moduleName === 'docs') loadEcosystemDocs();
}

navLinks.forEach((el) => {
    el.addEventListener('click', (e) => {
        e.preventDefault();
        const mod = el.getAttribute('data-nav');
        if (mod) {
            window.location.hash = mod;
            switchModule(mod);
        }
    });
});

if (mobileNavToggle && primaryNav) {
    mobileNavToggle.addEventListener('click', () => {
        const isOpen = primaryNav.classList.toggle('open');
        mobileNavToggle.setAttribute('aria-expanded', String(isOpen));
    });
}

// === WALLET CONNECT BUTTON (HEADER) ===
const connectWalletBtn = document.getElementById('connectWalletBtn');
let connectedSessionAddress = null;

if (connectWalletBtn) {
    connectWalletBtn.addEventListener('click', async () => {
        connectWalletBtn.disabled = true;
        connectWalletBtn.textContent = 'Connecting...';
        try {
            let addr = 'pi1qquantum0001';
            if (window.ethereum && typeof window.ethereum.request === 'function') {
                const accounts = await window.ethereum.request({ method: 'eth_requestAccounts' });
                if (accounts && accounts[0]) addr = accounts[0];
            }
            const res = await axios.post('/api/auth/token', { address: addr, role: 'pioneer' });
            connectedSessionAddress = res.data.address;
            connectWalletBtn.textContent = `${shortHash(connectedSessionAddress)}`;
        } catch {
            connectWalletBtn.textContent = 'pi1qquantum0001';
        } finally {
            connectWalletBtn.disabled = false;
        }
    });
}

// === MODULE 1: MAINNET DASHBOARD ===
async function loadNetworkData() {
    try {
        const [statusRes, blocksRes, healthRes] = await Promise.all([
            axios.get('/api/network/status'),
            axios.get('/api/network/blocks'),
            axios.get('/api/health'),
        ]);
        const s = statusRes.data;
        const b = blocksRes.data;
        const h = healthRes.data;

        document.getElementById('kpiBlockHeight').textContent = formatNumber(s.blockHeight);
        document.getElementById('kpiValidators').textContent = formatNumber(s.validatorsCount);
        document.getElementById('kpiTps').textContent = formatNumber(s.tps);
        document.getElementById('kpiMempool').textContent = formatNumber(s.mempoolCount);
        document.getElementById('kpiStatus').textContent = s.networkStatus;
        document.getElementById('kpiDbMode').textContent =
            (h.connections && h.connections.database && h.connections.database.engine) || 'In-Memory Fallback';

        const blocksMount = document.getElementById('blocksList');
        clearElement(blocksMount);
        blocksMount.appendChild(
            buildTable(
                [
                    { label: 'Height', numeric: true, mono: true },
                    { label: 'Block Hash', mono: true },
                    { label: 'Validator' },
                    { label: 'Txs', numeric: true, mono: true },
                ],
                (b.blocks || []).slice(0, 6).map((blk) => [
                    formatNumber(blk.height),
                    shortHash(blk.hash),
                    blk.validator,
                    blk.txCount,
                ])
            )
        );

        const validatorsMount = document.getElementById('validatorsList');
        clearElement(validatorsMount);
        validatorsMount.appendChild(
            buildTable(
                [
                    { label: 'ID', mono: true },
                    { label: 'Validator Node' },
                    { label: 'Stake (Pi)', numeric: true, mono: true },
                    { label: 'QKD State' },
                ],
                (s.validators || []).map((v) => [v.id, v.name, formatNumber(v.stakePi), v.qkdStatus])
            )
        );

        const mempoolMount = document.getElementById('mempoolList');
        clearElement(mempoolMount);
        mempoolMount.appendChild(
            buildTable(
                [
                    { label: 'From', mono: true },
                    { label: 'To', mono: true },
                    { label: 'Amount (Pi)', numeric: true, mono: true },
                    { label: 'Status' },
                ],
                (b.mempool || []).map((tx) => [
                    shortHash(tx.from),
                    shortHash(tx.to),
                    tx.amount,
                    tx.status,
                ])
            )
        );
    } catch (err) {
        console.error('Failed to load network status:', err);
    }
}

document.getElementById('produceBlockBtn').addEventListener('click', async (e) => {
    const btn = e.currentTarget;
    btn.disabled = true;
    btn.textContent = 'Producing Block...';
    try {
        await axios.post('/api/network/blocks/produce');
        await loadNetworkData();
    } finally {
        btn.disabled = false;
        btn.textContent = 'Produce Block (PoQS)';
    }
});

document.getElementById('refreshNetworkBtn').addEventListener('click', async (e) => {
    const btn = e.currentTarget;
    btn.disabled = true;
    btn.textContent = 'Refreshing...';
    try {
        await loadNetworkData();
    } finally {
        btn.disabled = false;
        btn.textContent = 'Refresh Telemetry';
    }
});

document.getElementById('networkTxForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const btn = document.getElementById('netTxSubmitBtn');
    const statusEl = document.getElementById('netTxStatus');
    btn.disabled = true;
    btn.textContent = 'Submitting...';
    try {
        const res = await axios.post('/api/network/transaction', {
            from: document.getElementById('netTxFrom').value,
            to: document.getElementById('netTxTo').value,
            amount: Number(document.getElementById('netTxAmount').value),
            memo: document.getElementById('netTxMemo').value,
        });
        setFeedback(statusEl, `${res.data.message} Hash: ${shortHash(res.data.transaction.hash)}`);
        await loadNetworkData();
    } catch (err) {
        setFeedback(statusEl, (err.response && err.response.data && err.response.data.error) || err.message, true);
    } finally {
        btn.disabled = false;
        btn.textContent = 'Submit to Mempool';
    }
});

// === MODULE 2: PI COIN WALLET ===
let selectedWalletAddress = 'pi1qquantum0001';

async function loadWalletList() {
    const res = await axios.get('/api/wallets');
    const select = document.getElementById('managedWalletsSelect');
    clearElement(select);
    res.data.forEach((w) => {
        const opt = document.createElement('option');
        opt.value = w.address;
        opt.textContent = `${w.label} (${w.address}) — ${w.balance} Pi`;
        if (w.address === selectedWalletAddress) opt.selected = true;
        select.appendChild(opt);
    });
}

async function inspectWallet(address) {
    selectedWalletAddress = address;
    document.getElementById('walletLookupInput').value = address;
    const res = await axios.get(`/api/wallet/${encodeURIComponent(address)}/balance`);
    const data = res.data;

    document.getElementById('activeWalletAddress').textContent = data.address;
    document.getElementById('activeWalletMeta').textContent = `${data.label} · Policy: ${data.type === 'multisig' ? `${data.threshold}-of-${data.signers.length} Multi-Sig` : 'Single-Sig'}`;
    document.getElementById('activeWalletBalance').textContent = `${data.balance} Pi Coin`;
    document.getElementById('activeWalletUsd').textContent = `${formatUsd(data.valueUsd)} USD`;

    const historyMount = document.getElementById('walletHistoryList');
    clearElement(historyMount);
    historyMount.appendChild(
        buildTable(
            [
                { label: 'Type' },
                { label: 'From', mono: true },
                { label: 'To', mono: true },
                { label: 'Amount (Pi)', numeric: true, mono: true },
                { label: 'USD Value ($314,159/Pi)', numeric: true, mono: true },
                { label: 'Status' },
            ],
            (data.history || []).map((tx) => [
                tx.type.toUpperCase(),
                shortHash(tx.from),
                shortHash(tx.to),
                tx.amount,
                formatUsd(tx.valueUsd),
                tx.status,
            ])
        )
    );
}

async function loadWalletModule() {
    try {
        await loadWalletList();
        await inspectWallet(selectedWalletAddress);
    } catch (err) {
        console.error('Wallet load error:', err);
    }
}

document.getElementById('managedWalletsSelect').addEventListener('change', (e) => {
    inspectWallet(e.target.value);
});

document.getElementById('walletLookupForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const addr = document.getElementById('walletLookupInput').value.trim();
    const statusEl = document.getElementById('walletActionStatus');
    try {
        await inspectWallet(addr);
        setFeedback(statusEl, `Loaded balance for ${addr}.`);
    } catch (err) {
        setFeedback(statusEl, (err.response && err.response.data && err.response.data.error) || err.message, true);
    }
});

document.getElementById('createWalletForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const btn = document.getElementById('createWalletBtn');
    const statusEl = document.getElementById('walletActionStatus');
    btn.disabled = true;
    btn.textContent = 'Creating...';
    try {
        const res = await axios.post('/api/wallet/create', {
            label: document.getElementById('newWalletLabel').value,
            type: document.getElementById('newWalletType').value,
        });
        selectedWalletAddress = res.data.address;
        document.getElementById('newWalletLabel').value = '';
        await loadWalletModule();
        setFeedback(statusEl, `Created wallet ${res.data.address}.`);
    } catch (err) {
        setFeedback(statusEl, (err.response && err.response.data && err.response.data.error) || err.message, true);
    } finally {
        btn.disabled = false;
        btn.textContent = 'Create Wallet';
    }
});

document.getElementById('importWalletForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const statusEl = document.getElementById('walletActionStatus');
    const raw = document.getElementById('importSeedInput').value.trim();
    try {
        const payload = raw.startsWith('pi1q') ? { address: raw } : { seedPhrase: raw };
        const res = await axios.post('/api/wallet/import', payload);
        selectedWalletAddress = res.data.address;
        document.getElementById('importSeedInput').value = '';
        await loadWalletModule();
        setFeedback(statusEl, `Imported wallet ${res.data.address}.`);
    } catch (err) {
        setFeedback(statusEl, (err.response && err.response.data && err.response.data.error) || err.message, true);
    }
});

document.getElementById('mintCoinForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const btn = document.getElementById('mintCoinBtn');
    const statusEl = document.getElementById('coinTxStatus');
    btn.disabled = true;
    btn.textContent = 'Minting...';
    try {
        const res = await axios.post('/api/coin/mint', {
            address: document.getElementById('mintCoinAddress').value,
            amount: Number(document.getElementById('mintCoinAmount').value),
        });
        setFeedback(statusEl, res.data.message);
        await loadWalletModule();
    } catch (err) {
        setFeedback(statusEl, (err.response && err.response.data && err.response.data.error) || err.message, true);
    } finally {
        btn.disabled = false;
        btn.textContent = 'Mint Pi Coin';
    }
});

document.getElementById('transferCoinForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const btn = document.getElementById('transferCoinBtn');
    const statusEl = document.getElementById('coinTxStatus');
    const multisigBox = document.getElementById('multisigPrompt');
    btn.disabled = true;
    btn.textContent = 'Sending...';
    try {
        const res = await axios.post('/api/coin/transfer', {
            from: document.getElementById('transferFrom').value,
            to: document.getElementById('transferTo').value,
            amount: Number(document.getElementById('transferAmount').value),
        });
        if (res.data.requiresApproval && res.data.pendingTransaction) {
            multisigBox.classList.remove('hidden');
            clearElement(multisigBox);
            const span = document.createElement('span');
            span.textContent = res.data.message;
            const approveBtn = document.createElement('button');
            approveBtn.type = 'button';
            approveBtn.className = 'btn-primary btn-sm';
            approveBtn.textContent = 'Approve Multi-Sig Co-Signature';
            approveBtn.addEventListener('click', async () => {
                approveBtn.disabled = true;
                approveBtn.textContent = 'Approving...';
                try {
                    const appRes = await axios.post('/api/wallet/multisig/approve', {
                        pendingId: res.data.pendingTransaction.id,
                    });
                    multisigBox.classList.add('hidden');
                    setFeedback(statusEl, appRes.data.message);
                    await loadWalletModule();
                } catch (err) {
                    setFeedback(statusEl, err.message, true);
                }
            });
            multisigBox.appendChild(span);
            multisigBox.appendChild(approveBtn);
        } else {
            multisigBox.classList.add('hidden');
            setFeedback(statusEl, res.data.message);
            await loadWalletModule();
        }
    } catch (err) {
        setFeedback(statusEl, (err.response && err.response.data && err.response.data.error) || err.message, true);
    } finally {
        btn.disabled = false;
        btn.textContent = 'Send Pi Coin';
    }
});

// === MODULE 3: HOLOGRAPHIC NFT MARKETPLACE & 3D VIEWER ===
async function fetchNFTs() {
    try {
        const response = await axios.get('/api/marketplace/nfts');
        const nftList = document.getElementById('nftList');
        clearElement(nftList);

        response.data.forEach((nft) => {
            const item = document.createElement('article');
            item.className = 'nft-item';

            const title = document.createElement('h3');
            title.textContent = `NFT ID: ${nft.id}`;

            const nameLine = document.createElement('p');
            nameLine.textContent = nft.name || `Quantum Holo Artifact #${nft.id}`;

            const ownerLine = document.createElement('p');
            ownerLine.className = 'mono';
            ownerLine.textContent = `Owner: ${nft.owner}`;

            const uriLine = document.createElement('p');
            uriLine.className = 'mono';
            uriLine.textContent = `Token URI: ${nft.token_uri}`;

            const viewBtn = document.createElement('button');
            viewBtn.type = 'button';
            viewBtn.className = 'btn-primary btn-sm';
            viewBtn.textContent = 'View in 3D';
            viewBtn.addEventListener('click', () => viewNFT(nft.id));

            item.appendChild(title);
            item.appendChild(nameLine);
            item.appendChild(ownerLine);
            item.appendChild(uriLine);
            item.appendChild(viewBtn);
            nftList.appendChild(item);
        });
    } catch (error) {
        console.error('Error fetching NFTs:', error);
    }
}

document.getElementById('mintForm').addEventListener('submit', async (event) => {
    event.preventDefault();
    const btn = document.getElementById('mintNftBtn');
    const resultEl = document.getElementById('mintResult');
    const tokenURI = document.getElementById('tokenURI').value;
    const name = document.getElementById('nftName').value;
    const owner = document.getElementById('nftOwner').value || 'pi1qquantum0001';

    btn.disabled = true;
    btn.textContent = 'Minting...';
    try {
        const response = await axios.post('/api/nft/mint', {
            user_id: owner,
            token_uri: tokenURI,
            name,
        });
        setFeedback(resultEl, response.data.message);
        document.getElementById('tokenURI').value = '';
        document.getElementById('nftName').value = '';
        await fetchNFTs();
    } catch (error) {
        const errMsg = (error.response && error.response.data && error.response.data.error) || error.message || 'Failed to mint NFT';
        setFeedback(resultEl, errMsg, true);
    } finally {
        btn.disabled = false;
        btn.textContent = 'Mint NFT';
    }
});

// Interactive 3D NFT Viewer Modal Controller
const viewerModal = document.getElementById('nftViewerModal');
const viewerMount = document.getElementById('nftViewerCanvasMount');
const viewerTitle = document.getElementById('viewerTitle');
const viewerMeta = document.getElementById('viewerMeta');
const viewerModeLabel = document.getElementById('viewerModeLabel');

let viewerState = {
    renderer: null,
    scene: null,
    camera: null,
    subjectGroup: null,
    frameId: 0,
    wireframe: true,
    isDragging: false,
    prevX: 0,
    prevY: 0,
};

function disposeViewer() {
    if (viewerState.frameId) {
        cancelAnimationFrame(viewerState.frameId);
        clearTimeout(viewerState.frameId);
        viewerState.frameId = 0;
    }
    if (viewerState.renderer) {
        viewerState.renderer.dispose();
        viewerState.renderer = null;
    }
    clearElement(viewerMount);
}

function buildHolographicArtifactGroup(nftId) {
    const group = new THREE.Group();

    const coreGeo = new THREE.OctahedronGeometry(1.05, 1);
    const coreMat = new THREE.MeshStandardMaterial({
        color: 0x00d4ff,
        emissive: 0x0284c7,
        emissiveIntensity: 0.45,
        metalness: 0.85,
        roughness: 0.2,
        wireframe: viewerState.wireframe,
    });
    const coreMesh = new THREE.Mesh(coreGeo, coreMat);
    group.add(coreMesh);

    const torusGeo = new THREE.TorusKnotGeometry(1.45, 0.22, 80, 14, 2 + (nftId % 2), 3);
    const torusMat = new THREE.MeshBasicMaterial({
        color: 0x38bdf8,
        wireframe: true,
        transparent: true,
        opacity: 0.65,
    });
    const torusMesh = new THREE.Mesh(torusGeo, torusMat);
    group.add(torusMesh);

    const ringGeo = new THREE.TorusGeometry(2.15, 0.04, 12, 64);
    const ringMat = new THREE.MeshStandardMaterial({
        color: 0xe0f2fe,
        metalness: 0.9,
        roughness: 0.15,
    });
    const ringMesh = new THREE.Mesh(ringGeo, ringMat);
    ringMesh.rotation.x = Math.PI / 2.4;
    group.add(ringMesh);

    return group;
}

async function viewNFT(nftId) {
    try {
        const response = await axios.get(`/api/nft/${nftId}`);
        const nft = response.data;

        viewerTitle.textContent = nft.name || `NFT #${nft.id}`;
        viewerMeta.textContent = `ID #${nft.id} · Owner: ${nft.owner} · URI: ${nft.token_uri}`;
        viewerModal.classList.remove('hidden');

        disposeViewer();
        if (typeof THREE === 'undefined') {
            viewerModeLabel.textContent = '3D engine unavailable';
            return;
        }

        const width = viewerMount.clientWidth || 780;
        const height = viewerMount.clientHeight || 400;

        const renderer = new THREE.WebGLRenderer({ antialias: !isSoftwareGl, alpha: true });
        renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
        renderer.setSize(width, height);
        viewerMount.appendChild(renderer.domElement);

        const scene = new THREE.Scene();
        scene.background = new THREE.Color(0x040812);

        const camera = new THREE.PerspectiveCamera(55, width / height, 0.1, 100);
        camera.position.set(0, 0.4, 5.2);

        const keyLight = new THREE.DirectionalLight(0xfff4e6, 1.4);
        keyLight.position.set(4, 6, 5);
        scene.add(keyLight);

        const fillLight = new THREE.HemisphereLight(0x38bdf8, 0x050a14, 0.9);
        scene.add(fillLight);

        const rimLight = new THREE.DirectionalLight(0x00d4ff, 1.1);
        rimLight.position.set(-4, -2, -4);
        scene.add(rimLight);

        const subjectGroup = new THREE.Group();
        scene.add(subjectGroup);

        viewerState = {
            ...viewerState,
            renderer,
            scene,
            camera,
            subjectGroup,
        };

        const isGltf = /\.(gltf|glb)(\?.*)?$/i.test(nft.token_uri || '');
        if (isGltf && typeof THREE.GLTFLoader === 'function') {
            viewerModeLabel.textContent = 'Loading GLTF 3D Asset...';
            const loader = new THREE.GLTFLoader();
            loader.load(
                nft.token_uri,
                (gltf) => {
                    subjectGroup.add(gltf.scene);
                    viewerModeLabel.textContent = 'GLTF 3D Asset Loaded · Drag to orbit';
                },
                undefined,
                () => {
                    subjectGroup.add(buildHolographicArtifactGroup(nft.id));
                    viewerModeLabel.textContent = 'GLTF unreachable — Holographic Fallback Active';
                }
            );
        } else {
            subjectGroup.add(buildHolographicArtifactGroup(nft.id));
            viewerModeLabel.textContent = 'Holographic 3D Projection Active · Drag to orbit';
        }

        const dom = renderer.domElement;
        dom.addEventListener('pointerdown', (e) => {
            viewerState.isDragging = true;
            viewerState.prevX = e.clientX;
            viewerState.prevY = e.clientY;
        });
        window.addEventListener('pointerup', () => {
            viewerState.isDragging = false;
        });
        dom.addEventListener('pointermove', (e) => {
            if (!viewerState.isDragging || !viewerState.subjectGroup) return;
            const dx = e.clientX - viewerState.prevX;
            const dy = e.clientY - viewerState.prevY;
            viewerState.prevX = e.clientX;
            viewerState.prevY = e.clientY;
            viewerState.subjectGroup.rotation.y += dx * 0.01;
            viewerState.subjectGroup.rotation.x += dy * 0.01;
        });

        let last = performance.now();
        function animateViewer(now) {
            if (!viewerState.renderer) return;
            const dt = Math.min((now - last) / 1000, 0.1);
            last = now;
            if (!viewerState.isDragging && !prefersReducedMotion && viewerState.subjectGroup) {
                viewerState.subjectGroup.rotation.y += dt * 0.55;
            }
            renderer.render(scene, camera);
            if (isSoftwareGl) {
                viewerState.frameId = window.setTimeout(() => animateViewer(performance.now()), 80);
            } else {
                viewerState.frameId = requestAnimationFrame(animateViewer);
            }
        }
        animateViewer(performance.now());
    } catch (error) {
        console.error('Error retrieving NFT details:', error);
    }
}

document.getElementById('closeViewerBtn').addEventListener('click', () => {
    viewerModal.classList.add('hidden');
    disposeViewer();
});

document.getElementById('toggleWireframeBtn').addEventListener('click', () => {
    viewerState.wireframe = !viewerState.wireframe;
    if (viewerState.subjectGroup) {
        viewerState.subjectGroup.traverse((child) => {
            if (child.isMesh && child.material && 'wireframe' in child.material) {
                child.material.wireframe = viewerState.wireframe;
            }
        });
    }
});

document.getElementById('zoomInBtn').addEventListener('click', () => {
    if (viewerState.camera) viewerState.camera.position.z = Math.max(2.4, viewerState.camera.position.z - 0.6);
});

document.getElementById('zoomOutBtn').addEventListener('click', () => {
    if (viewerState.camera) viewerState.camera.position.z = Math.min(10, viewerState.camera.position.z + 0.6);
});

document.getElementById('resetViewerBtn').addEventListener('click', () => {
    if (viewerState.camera) viewerState.camera.position.set(0, 0.4, 5.2);
    if (viewerState.subjectGroup) viewerState.subjectGroup.rotation.set(0, 0, 0);
});

// === MODULE 4: GOVERNANCE & DAO ===
async function loadProposals() {
    try {
        const res = await axios.get('/api/governance/proposals');
        const mount = document.getElementById('proposalsList');
        clearElement(mount);

        res.data.forEach((prop) => {
            const totalVotes = (prop.votes.yes || 0) + (prop.votes.no || 0);
            const yesPct = totalVotes > 0 ? Math.round((prop.votes.yes / totalVotes) * 100) : 0;

            const card = document.createElement('article');
            card.className = 'proposal-card';

            const meta = document.createElement('div');
            meta.className = 'proposal-meta';
            meta.textContent = `${prop.id} · ${prop.category || 'Protocol'} · Proposer: ${prop.proposer} · Status: ${prop.status.toUpperCase()}`;

            const title = document.createElement('h3');
            title.textContent = prop.title;

            const desc = document.createElement('p');
            desc.className = 'section-sub';
            desc.textContent = prop.description;

            const track = document.createElement('div');
            track.className = 'progress-track';
            const fill = document.createElement('div');
            fill.className = 'progress-fill';
            fill.style.width = `${yesPct}%`;
            track.appendChild(fill);

            const footer = document.createElement('div');
            footer.className = 'proposal-footer';

            const counts = document.createElement('span');
            counts.className = 'mono proposal-meta';
            counts.textContent = `Yes: ${prop.votes.yes} (${yesPct}%) · No: ${prop.votes.no}`;

            const btnGroup = document.createElement('div');
            btnGroup.className = 'inline-actions';

            const yesBtn = document.createElement('button');
            yesBtn.type = 'button';
            yesBtn.className = 'btn-primary btn-sm';
            yesBtn.textContent = 'Vote Yes';
            yesBtn.addEventListener('click', () => castVote(prop.id, 'yes'));

            const noBtn = document.createElement('button');
            noBtn.type = 'button';
            noBtn.className = 'btn-secondary btn-sm';
            noBtn.textContent = 'Vote No';
            noBtn.addEventListener('click', () => castVote(prop.id, 'no'));

            btnGroup.appendChild(yesBtn);
            btnGroup.appendChild(noBtn);
            footer.appendChild(counts);
            footer.appendChild(btnGroup);

            card.appendChild(meta);
            card.appendChild(title);
            card.appendChild(desc);
            card.appendChild(track);
            card.appendChild(footer);
            mount.appendChild(card);
        });
    } catch (err) {
        console.error('Error loading proposals:', err);
    }
}

async function castVote(proposalId, vote) {
    const voter = document.getElementById('voterAddressInput').value.trim() || 'pi1qquantum0001';
    const statusEl = document.getElementById('proposalStatus');
    try {
        await axios.post('/api/governance/vote', { proposalId, voter, vote });
        setFeedback(statusEl, `Recorded "${vote.toUpperCase()}" vote on ${proposalId} for ${voter}.`);
        await loadProposals();
    } catch (err) {
        setFeedback(statusEl, (err.response && err.response.data && err.response.data.error) || err.message, true);
    }
}

document.getElementById('proposalForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const btn = document.getElementById('createProposalBtn');
    const statusEl = document.getElementById('proposalStatus');
    btn.disabled = true;
    btn.textContent = 'Submitting...';
    try {
        const res = await axios.post('/api/governance/proposal', {
            title: document.getElementById('propTitle').value,
            description: document.getElementById('propDesc').value,
            proposer: document.getElementById('propProposer').value,
            category: document.getElementById('propCategory').value,
        });
        document.getElementById('propTitle').value = '';
        document.getElementById('propDesc').value = '';
        setFeedback(statusEl, `Created proposal ${res.data.id}: ${res.data.title}`);
        await loadProposals();
    } catch (err) {
        setFeedback(statusEl, (err.response && err.response.data && err.response.data.error) || err.message, true);
    } finally {
        btn.disabled = false;
        btn.textContent = 'Submit Proposal';
    }
});

// === MODULE 5: QUANTUM SECURITY ===
async function loadQuantumStatus() {
    try {
        const res = await axios.get('/api/quantum/status');
        const data = res.data;

        const summary = document.getElementById('securitySummary');
        clearElement(summary);
        [
            `Layer: ${data.quantumLayer}`,
            `Provider: ${data.quantumApiProvider}`,
            `Multi-Sig: ${data.multisigPolicy}`,
        ].forEach((text) => {
            const span = document.createElement('span');
            span.textContent = text;
            summary.appendChild(span);
        });

        const auditMount = document.getElementById('auditLogList');
        clearElement(auditMount);
        auditMount.appendChild(
            buildTable(
                [
                    { label: 'ID', mono: true },
                    { label: 'Event', mono: true },
                    { label: 'State' },
                    { label: 'Detail' },
                ],
                (data.auditLogs || []).slice(0, 10).map((a) => [a.id, a.event, a.severity, a.detail])
            )
        );
    } catch (err) {
        console.error('Failed to load quantum status:', err);
    }
}

document.getElementById('quantumKeypairForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const btn = document.getElementById('genQuantumWalletBtn');
    const out = document.getElementById('quantumKeyOutput');
    btn.disabled = true;
    btn.textContent = 'Generating...';
    try {
        const res = await axios.post('/api/quantum/keypair', {
            label: document.getElementById('quantumWalletLabel').value,
        });
        out.textContent = JSON.stringify(res.data, null, 2);
        await loadQuantumStatus();
    } finally {
        btn.disabled = false;
        btn.textContent = 'Generate Quantum Wallet';
    }
});

document.getElementById('genQkdKeyBtn').addEventListener('click', async (e) => {
    const btn = e.currentTarget;
    const out = document.getElementById('quantumKeyOutput');
    btn.disabled = true;
    try {
        const res = await axios.post('/api/quantum/key', { length: 64 });
        out.textContent = `QKD BB84 Bitstream (${res.data.length}-bit):\n${res.data.key}`;
        await loadQuantumStatus();
    } finally {
        btn.disabled = false;
    }
});

document.getElementById('issueJwtBtn').addEventListener('click', async (e) => {
    const btn = e.currentTarget;
    const out = document.getElementById('quantumKeyOutput');
    btn.disabled = true;
    try {
        const tokRes = await axios.post('/api/auth/token', {
            address: connectedSessionAddress || 'pi1qquantum0001',
            role: 'quantum-operator',
        });
        const verifyRes = await axios.get('/api/auth/verify', {
            headers: { Authorization: `Bearer ${tokRes.data.token}` },
        });
        out.textContent = JSON.stringify({ token: tokRes.data.token, verified: verifyRes.data }, null, 2);
        await loadQuantumStatus();
    } finally {
        btn.disabled = false;
    }
});

document.getElementById('quantumEncryptForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const btn = document.getElementById('encryptMsgBtn');
    const statusEl = document.getElementById('quantumCryptoResult');
    btn.disabled = true;
    btn.textContent = 'Encrypting...';
    try {
        const res = await axios.post('/api/quantum/encrypt', {
            message: document.getElementById('quantumPlaintext').value,
        });
        document.getElementById('quantumCiphertext').value = res.data.ciphertext;
        document.getElementById('quantumIv').value = res.data.iv;
        document.getElementById('quantumAuthTag').value = res.data.authTag;
        document.getElementById('quantumKeyHex').value = res.data.keyHex;
        setFeedback(statusEl, `Encrypted (${res.data.algorithm}). Lattice Commitment: ${res.data.latticeCommitment}`);
        await loadQuantumStatus();
    } catch (err) {
        setFeedback(statusEl, (err.response && err.response.data && err.response.data.error) || err.message, true);
    } finally {
        btn.disabled = false;
        btn.textContent = 'Encrypt with QKD-AES-256-GCM';
    }
});

document.getElementById('quantumDecryptForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const btn = document.getElementById('decryptMsgBtn');
    const statusEl = document.getElementById('quantumCryptoResult');
    btn.disabled = true;
    btn.textContent = 'Decrypting...';
    try {
        const res = await axios.post('/api/quantum/decrypt', {
            ciphertext: document.getElementById('quantumCiphertext').value,
            iv: document.getElementById('quantumIv').value,
            authTag: document.getElementById('quantumAuthTag').value,
            keyHex: document.getElementById('quantumKeyHex').value,
        });
        setFeedback(statusEl, `Verified Decryption: "${res.data.plaintext}"`);
        await loadQuantumStatus();
    } catch (err) {
        setFeedback(statusEl, (err.response && err.response.data && err.response.data.error) || err.message, true);
    } finally {
        btn.disabled = false;
        btn.textContent = 'Decrypt & Verify';
    }
});

document.getElementById('runThreatScanBtn').addEventListener('click', async (e) => {
    const btn = e.currentTarget;
    const out = document.getElementById('quantumKeyOutput');
    btn.disabled = true;
    btn.textContent = 'Scanning...';
    try {
        const res = await axios.post('/api/quantum/threat-scan');
        out.textContent = JSON.stringify(res.data, null, 2);
        await loadQuantumStatus();
    } finally {
        btn.disabled = false;
        btn.textContent = 'Run Threat Scan';
    }
});

// === MODULE 6: INTEROPERABILITY & CROSS-CHAIN BRIDGE ===
async function loadBridgeStatus() {
    try {
        const res = await axios.get('/api/bridge/status');
        const data = res.data;

        const metrics = document.getElementById('bridgeMetrics');
        clearElement(metrics);
        [
            `Bridge State: ${data.status}`,
            `Relayers Online: ${data.relayersOnline}`,
            `Total Bridged: ${data.totalBridgedPi} Pi (${formatUsd(data.totalBridgedUsd)})`,
        ].forEach((text) => {
            const span = document.createElement('span');
            span.className = 'mono';
            span.textContent = text;
            metrics.appendChild(span);
        });

        const mount = document.getElementById('bridgeTransfersList');
        clearElement(mount);
        mount.appendChild(
            buildTable(
                [
                    { label: 'ID', mono: true },
                    { label: 'Route' },
                    { label: 'Amount', numeric: true, mono: true },
                    { label: 'Status' },
                ],
                (data.transfers || []).map((t) => [
                    t.id,
                    `${t.fromChain} -> ${t.toChain}`,
                    `${t.amount} ${t.asset}`,
                    t.status,
                ])
            )
        );
    } catch (err) {
        console.error('Bridge load error:', err);
    }
}

document.getElementById('bridgeForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const btn = document.getElementById('bridgeSubmitBtn');
    const statusEl = document.getElementById('bridgeStatusMsg');
    btn.disabled = true;
    btn.textContent = 'Relaying...';
    try {
        const res = await axios.post('/api/bridge/transfer', {
            fromChain: document.getElementById('bridgeFromChain').value,
            toChain: document.getElementById('bridgeToChain').value,
            asset: document.getElementById('bridgeAsset').value,
            amount: Number(document.getElementById('bridgeAmount').value),
            recipient: document.getElementById('bridgeRecipient').value,
        });
        setFeedback(statusEl, `${res.data.message} Tx: ${shortHash(res.data.transfer.txHash)}`);
        await loadBridgeStatus();
    } catch (err) {
        setFeedback(statusEl, (err.response && err.response.data && err.response.data.error) || err.message, true);
    } finally {
        btn.disabled = false;
        btn.textContent = 'Relay Cross-Chain Asset';
    }
});

// === MODULE 7: DEVELOPER PORTAL & ECOSYSTEM ===
async function loadEcosystemDocs() {
    try {
        const res = await axios.get('/api/ecosystem/overview');
        const data = res.data;

        const apiMount = document.getElementById('apiDocsList');
        const apiTestOutput = document.getElementById('apiTestOutput');
        clearElement(apiMount);
        apiMount.appendChild(
            buildTable(
                [
                    { label: 'Method', mono: true },
                    { label: 'Endpoint', mono: true },
                    { label: 'Module' },
                    { label: 'Description' },
                    { label: 'Action' },
                ],
                (data.apiEndpoints || []).map((ep) => {
                    const actionCell = document.createElement('span');
                    if (ep.method === 'GET' && !ep.path.includes(':')) {
                        const testBtn = document.createElement('button');
                        testBtn.type = 'button';
                        testBtn.className = 'btn-secondary btn-sm';
                        testBtn.textContent = 'Test GET';
                        testBtn.addEventListener('click', async () => {
                            apiTestOutput.classList.remove('hidden');
                            apiTestOutput.textContent = `Fetching ${ep.path}...`;
                            try {
                                const r = await axios.get(ep.path);
                                apiTestOutput.textContent = `${ep.method} ${ep.path} (${r.status}):\n${JSON.stringify(r.data, null, 2).slice(0, 1200)}`;
                            } catch (err) {
                                apiTestOutput.textContent = `Error: ${err.message}`;
                            }
                        });
                        actionCell.appendChild(testBtn);
                    } else {
                        actionCell.textContent = 'Interactive in Module UI';
                    }
                    return [ep.method, ep.path, ep.module, ep.description, actionCell];
                })
            )
        );

        const contractsMount = document.getElementById('contractsList');
        clearElement(contractsMount);
        (data.smartContracts || []).forEach((c) => {
            const card = document.createElement('article');
            card.className = 'proposal-card';
            const title = document.createElement('h3');
            title.className = 'mono';
            title.textContent = `${c.name} · ${c.category}`;
            const desc = document.createElement('p');
            desc.className = 'section-sub';
            desc.textContent = c.description;
            card.appendChild(title);
            card.appendChild(desc);
            contractsMount.appendChild(card);
        });

        const updatesMount = document.getElementById('updatesList');
        clearElement(updatesMount);
        (data.updates || []).forEach((u) => {
            const card = document.createElement('article');
            card.className = 'proposal-card';
            const meta = document.createElement('div');
            meta.className = 'proposal-meta';
            meta.textContent = u.date;
            const title = document.createElement('h3');
            title.textContent = u.title;
            const sum = document.createElement('p');
            sum.className = 'section-sub';
            sum.textContent = u.summary;
            card.appendChild(meta);
            card.appendChild(title);
            card.appendChild(sum);
            updatesMount.appendChild(card);
        });

        const fbMount = document.getElementById('feedbackList');
        clearElement(fbMount);
        (data.feedback || []).forEach((f) => {
            const card = document.createElement('article');
            card.className = 'proposal-card';
            const meta = document.createElement('div');
            meta.className = 'proposal-meta';
            meta.textContent = `${f.author} · ${f.topic}`;
            const msg = document.createElement('p');
            msg.className = 'section-sub';
            msg.textContent = f.message;
            card.appendChild(meta);
            card.appendChild(msg);
            fbMount.appendChild(card);
        });
    } catch (err) {
        console.error('Docs load error:', err);
    }
}

document.getElementById('feedbackForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const btn = document.getElementById('submitFeedbackBtn');
    const statusEl = document.getElementById('feedbackStatus');
    btn.disabled = true;
    btn.textContent = 'Submitting...';
    try {
        const res = await axios.post('/api/ecosystem/feedback', {
            author: document.getElementById('fbAuthor').value,
            topic: document.getElementById('fbTopic').value,
            message: document.getElementById('fbMessage').value,
        });
        document.getElementById('fbMessage').value = '';
        setFeedback(statusEl, res.data.message);
        await loadEcosystemDocs();
    } catch (err) {
        setFeedback(statusEl, (err.response && err.response.data && err.response.data.error) || err.message, true);
    } finally {
        btn.disabled = false;
        btn.textContent = 'Submit Feedback';
    }
});

// === INITIALIZATION ===
(function initApp() {
    const initialHash = (window.location.hash || '').replace('#', '');
    const validModules = ['dashboard', 'wallet', 'marketplace', 'governance', 'quantum', 'bridge', 'docs'];
    const startModule = validModules.includes(initialHash) ? initialHash : 'dashboard';
    switchModule(startModule);
    // Preload marketplace list so #nftList is always populated even before tab switch
    fetchNFTs();
})();
