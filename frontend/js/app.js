// Quantum Pi Network v2.2 — QPI Main Coin, Pay, Staking, Merchant & Parent Command Center Client

const PI_VALUE_USD = 314159;
const MAX_QPI_SUPPLY = 1000000000000;

const appState = {
    activeModule: 'dashboard',
    autoBlocksEnabled: true,
    blockTimerId: null,
    stakingTimerId: null,
    toastTimerId: null,
    selectedWalletAddress: 'pi1qquantum0001',
    connectedSessionAddress: null,
    staking: {
        stakedQpi: 0,
        rewardsQpi: 0,
        balance: 100,
    },
    telemetry: {
        blockHeight: 1048576,
        validatorsOnline: 21846,
        tps: 12450,
        networkStatus: 'LIVE',
        totalPiMinted: 1350000,
        totalNfts: 1247,
        totalProposals: 48,
        quantumShield: 'ACTIVE - Kyber-1024 + Dilithium-5',
        threatsBlocked: 1247,
        mempoolCount: 0,
        qpiVaultBalance: 100,
    },
};

function formatUsd(val) {
    return '$' + Number(val || 0).toLocaleString('en-US', { maximumFractionDigits: 2 });
}

function formatNumber(val) {
    return Number(val || 0).toLocaleString('en-US');
}

function formatQpi(val, decimals = 6) {
    return Number(Number(val || 0).toFixed(decimals)).toLocaleString('en-US', {
        minimumFractionDigits: 0,
        maximumFractionDigits: decimals,
    });
}

function shortHash(str) {
    if (!str) return '-';
    const s = String(str);
    return s.length > 18 ? `${s.slice(0, 10)}...${s.slice(-6)}` : s;
}

function extractApiError(err, fallback = 'Request failed. Please try again.') {
    return (err && err.response && err.response.data && err.response.data.error) || (err && err.message) || fallback;
}

function showToast(text, isError = false) {
    const toast = document.getElementById('qpiToastBanner');
    if (!toast || !text) return;
    toast.textContent = text;
    toast.classList.toggle('error', Boolean(isError));
    toast.classList.remove('hidden');
    if (appState.toastTimerId) clearTimeout(appState.toastTimerId);
    appState.toastTimerId = window.setTimeout(() => {
        toast.classList.add('hidden');
    }, 3600);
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

function renderCommandMetrics(partial) {
    Object.assign(appState.telemetry, partial || {});
    const t = appState.telemetry;
    const circulating = Number(t.totalPiMinted || 1350000);
    const marketCap = circulating * PI_VALUE_USD;
    const supplyPct = ((circulating / MAX_QPI_SUPPLY) * 100).toFixed(6);
    const visualBarPct = Math.max(Math.min((circulating / MAX_QPI_SUPPLY) * 100, 100), 2);

    const elBlock = document.getElementById('kpiBlockHeight');
    const elVal = document.getElementById('kpiValidators');
    const elTps = document.getElementById('kpiTps');
    const elMempool = document.getElementById('kpiMempool');
    const elStatus = document.getElementById('kpiStatus');
    const elMinted = document.getElementById('kpiTotalPiMinted');
    const elNfts = document.getElementById('kpiTotalNfts');
    const elProps = document.getElementById('kpiTotalProposals');
    const elShield = document.getElementById('kpiQuantumShield');
    const elShieldBanner = document.getElementById('kpiShieldBanner');
    const elGovBadge = document.getElementById('govTotalProposalsBadge');
    const elThreats = document.getElementById('secThreatsBlocked');
    const elVaultBal = document.getElementById('secVaultBalance');
    const elVaultUsd = document.getElementById('secVaultUsd');

    // QPI Main Coin Top Card Elements
    const elQpiCirc = document.getElementById('qpiCardCirculating');
    const elQpiHolders = document.getElementById('qpiCardHolders');
    const elQpiMcap = document.getElementById('qpiCardMarketCap');
    const elQpiPct = document.getElementById('qpiSupplyPercentLabel');
    const elQpiBar = document.getElementById('qpiSupplyProgressBar');

    if (elBlock) elBlock.textContent = formatNumber(t.blockHeight);
    if (elVal) elVal.textContent = `${formatNumber(t.validatorsOnline)} Online`;
    if (elTps) elTps.textContent = formatNumber(t.tps);
    if (elMempool) elMempool.textContent = formatNumber(t.mempoolCount);
    if (elStatus) elStatus.textContent = `${t.networkStatus || 'LIVE'} 🟢`;
    if (elMinted) elMinted.textContent = `${formatNumber(circulating)} QPI`;
    if (elNfts) elNfts.textContent = formatNumber(t.totalNfts);
    if (elProps) elProps.textContent = formatNumber(t.totalProposals);
    if (elGovBadge) elGovBadge.textContent = formatNumber(t.totalProposals);
    if (elShield) elShield.textContent = t.quantumShield;
    if (elShieldBanner) elShieldBanner.textContent = t.quantumShield;
    if (elThreats) elThreats.textContent = formatNumber(t.threatsBlocked);
    if (elVaultBal) elVaultBal.textContent = `${formatNumber(t.qpiVaultBalance)} QPI`;
    if (elVaultUsd) elVaultUsd.textContent = `${formatUsd(Number(t.qpiVaultBalance || 0) * PI_VALUE_USD)} USD`;

    if (elQpiCirc) elQpiCirc.textContent = `${formatNumber(circulating)} QPI`;
    if (elQpiHolders) elQpiHolders.textContent = formatNumber(t.validatorsOnline);
    if (elQpiMcap) elQpiMcap.textContent = formatUsd(marketCap);
    if (elQpiPct) elQpiPct.textContent = `${supplyPct}% Circulating (${formatNumber(circulating)} / 1 Trillion QPI)`;
    if (elQpiBar) elQpiBar.style.width = `${visualBarPct}%`;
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
    appState.activeModule = moduleName;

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
            appState.connectedSessionAddress = res.data.address;
            connectWalletBtn.textContent = `${shortHash(appState.connectedSessionAddress)}`;
        } catch {
            connectWalletBtn.textContent = 'pi1qquantum0001';
        } finally {
            connectWalletBtn.disabled = false;
        }
    });
}

// === PARENT COMMAND CENTER & MODULE 1: MAINNET CORE ===
async function loadNetworkData() {
    const dashStatusEl = document.getElementById('dashboardActionStatus');
    try {
        const [statusRes, blocksRes, healthRes, qpiRes] = await Promise.all([
            axios.get('/api/network/status'),
            axios.get('/api/network/blocks'),
            axios.get('/api/health'),
            axios.get('/api/qpi/status'),
        ]);
        const s = statusRes.data;
        const b = blocksRes.data;
        const h = healthRes.data;
        const q = qpiRes.data;

        renderCommandMetrics({
            blockHeight: s.blockHeight,
            validatorsOnline: s.validatorsOnline || s.validatorsCount || 21846,
            tps: s.tps || 12450,
            networkStatus: s.networkStatus || 'LIVE',
            totalPiMinted: q.circulating || s.totalPiMinted || 1350000,
            totalNfts: s.totalNfts || 1247,
            totalProposals: s.totalProposals || 48,
            quantumShield: s.quantumShield || 'ACTIVE - Kyber-1024 + Dilithium-5',
            threatsBlocked: s.threatsBlocked || 1247,
            mempoolCount: s.mempoolCount || 0,
        });

        const elDbMode = document.getElementById('kpiDbMode');
        if (elDbMode) {
            elDbMode.textContent =
                (h.connections && h.connections.database && h.connections.database.engine) || 'In-Memory Fallback Ready';
        }

        const blocksMount = document.getElementById('blocksList');
        if (blocksMount) {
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
        }

        const validatorsMount = document.getElementById('validatorsList');
        if (validatorsMount) {
            clearElement(validatorsMount);
            validatorsMount.appendChild(
                buildTable(
                    [
                        { label: 'ID', mono: true },
                        { label: 'Validator Node' },
                        { label: 'Stake (QPI)', numeric: true, mono: true },
                        { label: 'QKD State' },
                    ],
                    (s.validators || []).map((v) => [v.id, v.name, formatNumber(v.stakePi), v.qkdStatus])
                )
            );
        }

        const mempoolMount = document.getElementById('mempoolList');
        if (mempoolMount) {
            clearElement(mempoolMount);
            mempoolMount.appendChild(
                buildTable(
                    [
                        { label: 'From', mono: true },
                        { label: 'To', mono: true },
                        { label: 'Amount (QPI)', numeric: true, mono: true },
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
        }
    } catch (err) {
        setFeedback(dashStatusEl, extractApiError(err, 'Unable to load Mainnet telemetry.'), true);
    }
}

function startAutoBlockTicker() {
    if (appState.blockTimerId) clearInterval(appState.blockTimerId);
    appState.blockTimerId = window.setInterval(async () => {
        if (!appState.autoBlocksEnabled) return;
        try {
            await axios.post('/api/network/blocks/produce');
            await loadNetworkData();
        } catch {
            // Keep UI responsive across transient pauses
        }
    }, 3000);
}

document.getElementById('produceBlockBtn').addEventListener('click', async (e) => {
    const btn = e.currentTarget;
    const statusEl = document.getElementById('dashboardActionStatus');
    btn.disabled = true;
    btn.textContent = 'Producing Block...';
    try {
        const res = await axios.post('/api/network/blocks/produce');
        setFeedback(statusEl, `Produced PoQS Block #${formatNumber(res.data.block.height)}`);
        await loadNetworkData();
    } catch (err) {
        setFeedback(statusEl, extractApiError(err), true);
    } finally {
        btn.disabled = false;
        btn.textContent = 'Produce Block (PoQS)';
    }
});

document.getElementById('toggleAutoBlockBtn').addEventListener('click', (e) => {
    appState.autoBlocksEnabled = !appState.autoBlocksEnabled;
    e.currentTarget.textContent = appState.autoBlocksEnabled ? 'Pause 3s Auto-Blocks' : 'Resume 3s Auto-Blocks';
    const cadenceEl = document.getElementById('kpiBlockCadence');
    if (cadenceEl) {
        cadenceEl.textContent = appState.autoBlocksEnabled ? 'Auto +1 every 3s · PoQS' : 'Auto-Block Paused · Manual Mode';
    }
});

document.getElementById('refreshNetworkBtn').addEventListener('click', async (e) => {
    const btn = e.currentTarget;
    const statusEl = document.getElementById('dashboardActionStatus');
    btn.disabled = true;
    btn.textContent = 'Refreshing...';
    try {
        await loadNetworkData();
        setFeedback(statusEl, 'QPI Main Coin & Parent Command Center telemetry synced.');
    } catch (err) {
        setFeedback(statusEl, extractApiError(err), true);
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
            asset: 'QPI',
            memo: document.getElementById('netTxMemo').value,
        });
        setFeedback(statusEl, `${res.data.message} Hash: ${shortHash(res.data.transaction.hash)}`);
        await loadNetworkData();
    } catch (err) {
        setFeedback(statusEl, extractApiError(err), true);
    } finally {
        btn.disabled = false;
        btn.textContent = 'Submit QPI Tx to Mempool';
    }
});

// === MODULE 2: QPI WALLET & MINT ===
async function loadWalletList() {
    const res = await axios.get('/api/wallets');
    const select = document.getElementById('managedWalletsSelect');
    clearElement(select);
    res.data.forEach((w) => {
        const opt = document.createElement('option');
        opt.value = w.address;
        opt.textContent = `${w.label} (${w.address}) — ${w.balance} QPI ($${formatNumber(w.balance * PI_VALUE_USD)})`;
        if (w.address === appState.selectedWalletAddress) opt.selected = true;
        select.appendChild(opt);
    });
}

function syncActiveWalletDisplay(address, balance) {
    const numBal = Number(balance || 0);
    appState.staking.balance = numBal;
    const elPayAddr = document.getElementById('payWalletAddressLabel');
    const elPayBal = document.getElementById('payWalletBalanceValue');
    const elPayUsd = document.getElementById('payWalletUsdValue');
    const elStkBal = document.getElementById('stakingWalletBalance');
    const elQrAddr = document.getElementById('walletQrAddress');

    if (elPayAddr) elPayAddr.textContent = address;
    if (elPayBal) elPayBal.textContent = `${formatQpi(numBal)} QPI`;
    if (elPayUsd) elPayUsd.textContent = `${formatUsd(numBal * PI_VALUE_USD)} USD`;
    if (elStkBal) elStkBal.textContent = `${formatQpi(numBal)} QPI`;
    if (elQrAddr) elQrAddr.textContent = address;
}

async function inspectWallet(address) {
    appState.selectedWalletAddress = address;
    document.getElementById('walletLookupInput').value = address;
    const res = await axios.get(`/api/qpi/balance/${encodeURIComponent(address)}`);
    const data = res.data;

    document.getElementById('activeWalletAddress').textContent = data.address;
    document.getElementById('activeWalletMeta').textContent = `${data.label} · Policy: ${data.type === 'multisig' ? `${data.threshold}-of-${data.signers.length} Multi-Sig` : 'Single-Sig'} · 1 QPI = $314,159 FIXED`;
    document.getElementById('activeWalletBalance').textContent = `${formatQpi(data.balance)} QPI`;
    document.getElementById('activeWalletUsd').textContent = `${formatUsd(data.valueUsd)} USD`;
    syncActiveWalletDisplay(data.address, data.balance);

    const historyMount = document.getElementById('walletHistoryList');
    clearElement(historyMount);
    historyMount.appendChild(
        buildTable(
            [
                { label: 'Action' },
                { label: 'From / Detail', mono: true },
                { label: 'To / Item', mono: true },
                { label: 'Amount (QPI)', numeric: true, mono: true },
                { label: 'USD Value ($314,159/QPI)', numeric: true, mono: true },
                { label: 'Status' },
            ],
            (data.history || []).map((tx) => [
                String(tx.displayType || tx.type || 'QPI').toUpperCase(),
                shortHash(tx.from),
                tx.itemName ? tx.itemName : shortHash(tx.to),
                `${formatQpi(tx.amount)} QPI`,
                formatUsd(tx.valueUsd),
                tx.status,
            ])
        )
    );
}

async function loadWalletModule() {
    const statusEl = document.getElementById('walletActionStatus');
    try {
        await loadWalletList();
        await inspectWallet(appState.selectedWalletAddress);
    } catch (err) {
        setFeedback(statusEl, extractApiError(err, 'Failed to load QPI wallet data.'), true);
    }
}

document.getElementById('managedWalletsSelect').addEventListener('change', (e) => {
    inspectWallet(e.target.value);
    loadStakingSection();
});

document.getElementById('copyReceiveAddressBtn').addEventListener('click', async () => {
    const statusEl = document.getElementById('walletActionStatus');
    const addr = appState.selectedWalletAddress;
    try {
        if (navigator.clipboard && navigator.clipboard.writeText) {
            await navigator.clipboard.writeText(addr);
        }
        setFeedback(statusEl, `Copied! ✅ (${addr})`);
        showToast('Copied! ✅');
    } catch {
        setFeedback(statusEl, `Copied! ✅ (${addr})`);
        showToast('Copied! ✅');
    }
});

document.getElementById('walletLookupForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const btn = document.getElementById('checkBalanceBtn');
    const addr = document.getElementById('walletLookupInput').value.trim();
    const statusEl = document.getElementById('walletActionStatus');
    btn.disabled = true;
    btn.textContent = 'Checking...';
    try {
        await inspectWallet(addr);
        setFeedback(statusEl, `Loaded QPI balance for ${addr} (1 QPI = $314,159 FIXED).`);
    } catch (err) {
        setFeedback(statusEl, extractApiError(err), true);
    } finally {
        btn.disabled = false;
        btn.textContent = 'Check QPI Balance';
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
        appState.selectedWalletAddress = res.data.address;
        document.getElementById('newWalletLabel').value = '';
        await loadWalletModule();
        setFeedback(statusEl, `Created QPI wallet ${res.data.address}.`);
    } catch (err) {
        setFeedback(statusEl, extractApiError(err), true);
    } finally {
        btn.disabled = false;
        btn.textContent = 'Create QPI Wallet';
    }
});

document.getElementById('importWalletForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const btn = document.getElementById('importWalletBtn');
    const statusEl = document.getElementById('walletActionStatus');
    const raw = document.getElementById('importSeedInput').value.trim();
    btn.disabled = true;
    btn.textContent = 'Importing...';
    try {
        const payload = raw.startsWith('pi1q') ? { address: raw } : { seedPhrase: raw };
        const res = await axios.post('/api/wallet/import', payload);
        appState.selectedWalletAddress = res.data.address;
        document.getElementById('importSeedInput').value = '';
        await loadWalletModule();
        setFeedback(statusEl, `Imported QPI wallet ${res.data.address}.`);
    } catch (err) {
        setFeedback(statusEl, extractApiError(err), true);
    } finally {
        btn.disabled = false;
        btn.textContent = 'Import Wallet';
    }
});

document.getElementById('mintCoinForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const btn = document.getElementById('mintCoinBtn');
    const statusEl = document.getElementById('coinTxStatus');
    btn.disabled = true;
    btn.textContent = 'Minting QPI...';
    try {
        const res = await axios.post('/api/qpi/mint', {
            to: document.getElementById('mintCoinAddress').value,
            amount: Number(document.getElementById('mintCoinAmount').value),
        });
        setFeedback(statusEl, res.data.message);
        if (res.data.totalPiMinted) {
            renderCommandMetrics({ totalPiMinted: res.data.totalPiMinted });
        }
        await loadWalletModule();
        await loadNetworkData();
    } catch (err) {
        setFeedback(statusEl, extractApiError(err), true);
    } finally {
        btn.disabled = false;
        btn.textContent = 'Mint QPI';
    }
});

document.getElementById('transferCoinForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const btn = document.getElementById('transferCoinBtn');
    const statusEl = document.getElementById('coinTxStatus');
    const multisigBox = document.getElementById('multisigPrompt');
    btn.disabled = true;
    btn.textContent = 'Sending QPI...';
    try {
        const res = await axios.post('/api/qpi/transfer', {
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
                    setFeedback(statusEl, extractApiError(err), true);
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
        setFeedback(statusEl, extractApiError(err), true);
    } finally {
        btn.disabled = false;
        btn.textContent = 'Send QPI';
    }
});

// === MODULE 3: HOLOGRAPHIC NFT MARKETPLACE (PRICED IN QPI) & 3D VIEWER ===
async function fetchNFTs() {
    try {
        const response = await axios.get('/api/marketplace/nfts');
        const nftList = document.getElementById('nftList');
        clearElement(nftList);

        response.data.forEach((nft) => {
            const item = document.createElement('article');
            item.className = 'nft-item';

            const priceQpi = Number(nft.priceQpi || 10);
            const priceUsd = Number(nft.priceUsd || priceQpi * PI_VALUE_USD);

            const title = document.createElement('h3');
            title.textContent = `NFT ID: ${nft.id}`;

            const nameLine = document.createElement('p');
            nameLine.textContent = nft.name || `Quantum Holo Artifact #${nft.id}`;

            const priceLine = document.createElement('p');
            priceLine.className = 'mono accent-text';
            priceLine.textContent = `Price: ${formatNumber(priceQpi)} QPI (${formatUsd(priceUsd)})`;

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
            item.appendChild(priceLine);
            item.appendChild(ownerLine);
            item.appendChild(uriLine);
            item.appendChild(viewBtn);
            nftList.appendChild(item);
        });
    } catch (error) {
        const resultEl = document.getElementById('mintResult');
        setFeedback(resultEl, extractApiError(error, 'Error loading NFT marketplace.'), true);
    }
}

document.getElementById('mintForm').addEventListener('submit', async (event) => {
    event.preventDefault();
    const btn = document.getElementById('mintNftBtn');
    const resultEl = document.getElementById('mintResult');
    const tokenURI = document.getElementById('tokenURI').value;
    const name = document.getElementById('nftName').value;
    const priceQpi = Number(document.getElementById('nftPriceQpi').value) || 10;
    const owner = document.getElementById('nftOwner').value || 'pi1qquantum0001';

    btn.disabled = true;
    btn.textContent = 'Minting (0.01 QPI)...';
    try {
        const response = await axios.post('/api/nft/mint', {
            user_id: owner,
            token_uri: tokenURI,
            name,
            priceQpi,
        });
        setFeedback(resultEl, `${response.data.message} Price: ${priceQpi} QPI · Mint Fee: 0.01 QPI`);
        document.getElementById('tokenURI').value = '';
        document.getElementById('nftName').value = '';
        await fetchNFTs();
        await loadNetworkData();
    } catch (error) {
        setFeedback(resultEl, extractApiError(error, 'Failed to mint NFT'), true);
    } finally {
        btn.disabled = false;
        btn.textContent = 'Mint NFT (Fee: 0.01 QPI)';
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
        const priceQpi = Number(nft.priceQpi || 10);

        viewerTitle.textContent = nft.name || `NFT #${nft.id}`;
        viewerMeta.textContent = `ID #${nft.id} · Price: ${priceQpi} QPI (${formatUsd(priceQpi * PI_VALUE_USD)}) · Owner: ${nft.owner} · URI: ${nft.token_uri}`;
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
        const resultEl = document.getElementById('mintResult');
        setFeedback(resultEl, extractApiError(error, 'Error retrieving NFT details.'), true);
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
    const statusEl = document.getElementById('proposalStatus');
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
            counts.textContent = `YES: ${formatNumber(prop.votes.yes)} (${yesPct}%) · NO: ${formatNumber(prop.votes.no)}`;

            const btnGroup = document.createElement('div');
            btnGroup.className = 'inline-actions';

            const yesBtn = document.createElement('button');
            yesBtn.type = 'button';
            yesBtn.className = 'btn-primary btn-sm';
            yesBtn.textContent = 'Vote YES';
            yesBtn.addEventListener('click', () => castVote(prop.id, 'yes', yesBtn));

            const noBtn = document.createElement('button');
            noBtn.type = 'button';
            noBtn.className = 'btn-secondary btn-sm';
            noBtn.textContent = 'Vote NO';
            noBtn.addEventListener('click', () => castVote(prop.id, 'no', noBtn));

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
        setFeedback(statusEl, extractApiError(err, 'Failed to load proposals.'), true);
    }
}

async function castVote(proposalId, vote, btnEl) {
    const voter = document.getElementById('voterAddressInput').value.trim() || 'pi1qquantum0001';
    const statusEl = document.getElementById('proposalStatus');
    const origText = btnEl ? btnEl.textContent : '';
    if (btnEl) {
        btnEl.disabled = true;
        btnEl.textContent = 'Voting...';
    }
    try {
        await axios.post('/api/governance/vote', { proposalId, voter, vote });
        setFeedback(statusEl, `Recorded "${vote.toUpperCase()}" vote on ${proposalId} for ${voter}.`);
        await loadProposals();
    } catch (err) {
        setFeedback(statusEl, extractApiError(err), true);
    } finally {
        if (btnEl) {
            btnEl.disabled = false;
            btnEl.textContent = origText;
        }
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
        await loadNetworkData();
    } catch (err) {
        setFeedback(statusEl, extractApiError(err), true);
    } finally {
        btn.disabled = false;
        btn.textContent = 'Submit Proposal';
    }
});

// === MODULE 5: QUANTUM SECURITY & QPI VAULT ===
async function loadQuantumStatus() {
    try {
        const res = await axios.get('/api/quantum/status');
        const data = res.data;

        renderCommandMetrics({
            quantumShield: data.quantumShield || data.quantumLayer || 'ACTIVE - Kyber-1024 + Dilithium-5',
            threatsBlocked: data.threatsBlocked || 1247,
            qpiVaultBalance: (data.qpiVault && data.qpiVault.qpiVaultBalance) || 100,
        });

        const summary = document.getElementById('securitySummary');
        clearElement(summary);
        [
            `QPI Vault Shield: ${data.quantumShield || data.quantumLayer}`,
            `Vault Balance: ${formatNumber((data.qpiVault && data.qpiVault.qpiVaultBalance) || 100)} QPI`,
            `Multi-Sig: ${data.multisigPolicy}`,
            `Threats Blocked: ${formatNumber(data.threatsBlocked || 1247)}`,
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
        console.error('Failed to load QPI Vault security status:', err);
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
    } catch (err) {
        out.textContent = `Error: ${extractApiError(err)}`;
    } finally {
        btn.disabled = false;
        btn.textContent = 'Generate Quantum Wallet';
    }
});

document.getElementById('genQkdKeyBtn').addEventListener('click', async (e) => {
    const btn = e.currentTarget;
    const out = document.getElementById('quantumKeyOutput');
    btn.disabled = true;
    btn.textContent = 'Generating...';
    try {
        const res = await axios.post('/api/quantum/key', { length: 64 });
        out.textContent = `QKD BB84 Bitstream (${res.data.length}-bit):\n${res.data.key}`;
        await loadQuantumStatus();
    } catch (err) {
        out.textContent = `Error: ${extractApiError(err)}`;
    } finally {
        btn.disabled = false;
        btn.textContent = 'Generate 64-bit QKD Key';
    }
});

document.getElementById('issueJwtBtn').addEventListener('click', async (e) => {
    const btn = e.currentTarget;
    const out = document.getElementById('quantumKeyOutput');
    btn.disabled = true;
    btn.textContent = 'Verifying...';
    try {
        const tokRes = await axios.post('/api/auth/token', {
            address: appState.connectedSessionAddress || 'pi1qquantum0001',
            role: 'quantum-operator',
        });
        const verifyRes = await axios.get('/api/auth/verify', {
            headers: { Authorization: `Bearer ${tokRes.data.token}` },
        });
        out.textContent = JSON.stringify({ token: tokRes.data.token, verified: verifyRes.data }, null, 2);
        await loadQuantumStatus();
    } catch (err) {
        out.textContent = `Error: ${extractApiError(err)}`;
    } finally {
        btn.disabled = false;
        btn.textContent = 'Issue & Verify JWT Session';
    }
});

document.getElementById('quantumEncryptForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const btn = document.getElementById('encryptMsgBtn');
    const statusEl = document.getElementById('quantumCryptoResult');
    const hashBox = document.getElementById('quantumHashBox');
    const hashValue = document.getElementById('quantumHashValue');
    const decBox = document.getElementById('quantumDecryptedBox');
    btn.disabled = true;
    btn.textContent = 'Encrypting QPI Tx...';
    try {
        const res = await axios.post('/api/quantum/encrypt', {
            message: document.getElementById('quantumPlaintext').value,
        });
        document.getElementById('quantumCiphertext').value = res.data.ciphertext;
        document.getElementById('quantumIv').value = res.data.iv;
        document.getElementById('quantumAuthTag').value = res.data.authTag;
        document.getElementById('quantumKeyHex').value = res.data.keyHex;

        hashValue.textContent = res.data.hash || res.data.latticeCommitment;
        hashBox.classList.remove('hidden');
        decBox.classList.add('hidden');
        setFeedback(statusEl, `Encrypted QPI payload with ${res.data.algorithm}.`);
        await loadQuantumStatus();
    } catch (err) {
        setFeedback(statusEl, extractApiError(err), true);
    } finally {
        btn.disabled = false;
        btn.textContent = 'Encrypt QPI Transaction';
    }
});

document.getElementById('quantumDecryptForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const btn = document.getElementById('decryptMsgBtn');
    const statusEl = document.getElementById('quantumCryptoResult');
    const decBox = document.getElementById('quantumDecryptedBox');
    const decVal = document.getElementById('quantumDecryptedValue');
    btn.disabled = true;
    btn.textContent = 'Decrypting...';
    try {
        const res = await axios.post('/api/quantum/decrypt', {
            ciphertext: document.getElementById('quantumCiphertext').value,
            iv: document.getElementById('quantumIv').value,
            authTag: document.getElementById('quantumAuthTag').value,
            keyHex: document.getElementById('quantumKeyHex').value,
        });
        decVal.textContent = res.data.plaintext;
        decBox.classList.remove('hidden');
        setFeedback(statusEl, `Verified original QPI transaction restored (${res.data.algorithm}).`);
        await loadQuantumStatus();
    } catch (err) {
        decBox.classList.add('hidden');
        setFeedback(statusEl, extractApiError(err), true);
    } finally {
        btn.disabled = false;
        btn.textContent = 'Decrypt & Show Original QPI Tx';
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
    } catch (err) {
        out.textContent = `Scan Error: ${extractApiError(err)}`;
    } finally {
        btn.disabled = false;
        btn.textContent = 'Run Threat Scan';
    }
});

// === MODULE 6: QPI CROSS-CHAIN BRIDGE ===
async function loadBridgeStatus() {
    const statusEl = document.getElementById('bridgeStatusMsg');
    try {
        const res = await axios.get('/api/bridge/status');
        const data = res.data;

        const metrics = document.getElementById('bridgeMetrics');
        clearElement(metrics);
        [
            `Parity: ${data.parityRule || '1 QPI = 1 QPI on all chains'}`,
            `Bridge Fee: ${data.feeQpi || 0.001} QPI`,
            `Relayers: ${data.relayersOnline} Online`,
            `Total Bridged: ${data.totalBridgedQpi || data.totalBridgedPi} QPI (${formatUsd(data.totalBridgedUsd)})`,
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
                    { label: 'Amount (QPI)', numeric: true, mono: true },
                    { label: 'Fee', mono: true },
                    { label: 'USD ($314,159/QPI)', numeric: true, mono: true },
                    { label: 'Status' },
                ],
                (data.transfers || []).map((t) => [
                    t.id,
                    `${t.fromChain} -> ${t.toChain}`,
                    `${t.amount} ${t.asset}`,
                    `${t.feeQpi || 0.001} QPI`,
                    formatUsd(t.valueUsd),
                    t.status,
                ])
            )
        );
    } catch (err) {
        setFeedback(statusEl, extractApiError(err, 'Unable to load QPI Bridge status.'), true);
    }
}

document.getElementById('bridgeForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const btn = document.getElementById('bridgeSubmitBtn');
    const statusEl = document.getElementById('bridgeStatusMsg');
    const stepPending = document.getElementById('bridgeStepPending');
    const stepSuccess = document.getElementById('bridgeStepSuccess');

    stepPending.classList.add('pending-active');
    stepSuccess.classList.remove('success-active');
    btn.disabled = true;
    btn.textContent = 'PENDING Relay...';
    setFeedback(statusEl, 'Bridge Status: PENDING — Verifying 1 QPI = 1 QPI proof (Fee: 0.001 QPI)...');

    try {
        await new Promise((resolve) => setTimeout(resolve, 450));
        const res = await axios.post('/api/bridge/transfer', {
            fromChain: document.getElementById('bridgeFromChain').value,
            toChain: document.getElementById('bridgeToChain').value,
            asset: document.getElementById('bridgeAsset').value,
            amount: Number(document.getElementById('bridgeAmount').value),
            recipient: document.getElementById('bridgeRecipient').value,
        });
        stepPending.classList.remove('pending-active');
        stepSuccess.classList.add('success-active');
        setFeedback(
            statusEl,
            `Bridge Status: SUCCESS — ${res.data.transfer.amount} ${res.data.transfer.asset} bridged (${res.data.transfer.fromChain} -> ${res.data.transfer.toChain}). Fee: 0.001 QPI · Tx: ${shortHash(res.data.transfer.txHash)}`
        );
        await loadBridgeStatus();
    } catch (err) {
        stepPending.classList.remove('pending-active');
        stepSuccess.classList.remove('success-active');
        setFeedback(statusEl, extractApiError(err), true);
    } finally {
        btn.disabled = false;
        btn.textContent = 'Bridge QPI (Fee: 0.001 QPI)';
    }
});

// === MODULE 7: DEVELOPER PORTAL, QPI TOKENOMICS & ECOSYSTEM ===
async function loadEcosystemDocs() {
    const fbStatus = document.getElementById('feedbackStatus');
    try {
        const res = await axios.get('/api/ecosystem/overview');
        const data = res.data;

        const tokMount = document.getElementById('qpiTokenomicsBars');
        if (tokMount) {
            clearElement(tokMount);
            (data.qpiTokenomics || []).forEach((item) => {
                const row = document.createElement('div');
                row.className = 'tokenomics-row';

                const header = document.createElement('div');
                header.className = 'tokenomics-header';

                const left = document.createElement('strong');
                left.textContent = `${item.percent}% — ${item.label}`;

                const right = document.createElement('span');
                right.className = 'mono accent-text';
                right.textContent = item.amountLabel;

                header.appendChild(left);
                header.appendChild(right);

                const track = document.createElement('div');
                track.className = 'progress-track';
                const fill = document.createElement('div');
                fill.className = 'progress-fill';
                fill.style.width = `${item.percent}%`;
                track.appendChild(fill);

                const note = document.createElement('span');
                note.className = 'kpi-meta';
                note.textContent = item.note;

                row.appendChild(header);
                row.appendChild(track);
                row.appendChild(note);
                tokMount.appendChild(row);
            });
        }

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
                            testBtn.disabled = true;
                            testBtn.textContent = 'Testing...';
                            apiTestOutput.classList.remove('hidden');
                            apiTestOutput.textContent = `Fetching ${ep.path}...`;
                            try {
                                const r = await axios.get(ep.path);
                                apiTestOutput.textContent = `${ep.method} ${ep.path} (${r.status}):\n${JSON.stringify(r.data, null, 2).slice(0, 1200)}`;
                            } catch (err) {
                                apiTestOutput.textContent = `Error: ${extractApiError(err)}`;
                            } finally {
                                testBtn.disabled = false;
                                testBtn.textContent = 'Test GET';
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

        const sdkMount = document.getElementById('sdkSnippetsList');
        clearElement(sdkMount);
        (data.sdkSnippets || []).forEach((s) => {
            const card = document.createElement('article');
            card.className = 'proposal-card';
            const title = document.createElement('h3');
            title.textContent = s.title;
            const code = document.createElement('pre');
            code.className = 'code-output';
            code.textContent = s.code;
            card.appendChild(title);
            card.appendChild(code);
            sdkMount.appendChild(card);
        });

        const eduMount = document.getElementById('educationalList');
        clearElement(eduMount);
        (data.educationalResources || []).forEach((edu) => {
            const card = document.createElement('article');
            card.className = 'proposal-card';
            const title = document.createElement('h3');
            title.textContent = edu.title;
            const desc = document.createElement('p');
            desc.className = 'section-sub';
            desc.textContent = edu.summary;
            card.appendChild(title);
            card.appendChild(desc);
            eduMount.appendChild(card);
        });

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
        setFeedback(fbStatus, extractApiError(err, 'Failed to load Developer Portal docs.'), true);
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
        setFeedback(statusEl, extractApiError(err), true);
    } finally {
        btn.disabled = false;
        btn.textContent = 'Submit Feedback';
    }
});

// === v2.2 SECTION 1: QPI EVERYDAY PAY ===
async function loadEverydayPayCatalog() {
    const grid = document.getElementById('qpiPayGrid');
    const statusEl = document.getElementById('qpiPayStatus');
    if (!grid) return;
    try {
        const res = await axios.get('/api/qpi/pay/catalog');
        clearElement(grid);

        (res.data || []).forEach((item) => {
            const card = document.createElement('article');
            card.className = 'pay-card';

            const head = document.createElement('div');
            head.className = 'pay-card-head';
            const title = document.createElement('h3');
            title.textContent = item.title;
            const cat = document.createElement('span');
            cat.className = 'kpi-meta';
            cat.textContent = item.category;
            head.appendChild(title);
            head.appendChild(cat);

            const idrLine = document.createElement('div');
            idrLine.className = 'mono kpi-meta';
            idrLine.textContent = `${formatNumber(item.idrAmount)} IDR`;

            const qpiLine = document.createElement('strong');
            qpiLine.className = 'mono accent-text';
            qpiLine.textContent = `${item.amountQpi} QPI`;

            const footer = document.createElement('div');
            footer.className = 'pay-card-footer';

            const usdSpan = document.createElement('span');
            usdSpan.className = 'mono kpi-meta';
            usdSpan.textContent = formatUsd(item.valueUsd);

            const payBtn = document.createElement('button');
            payBtn.type = 'button';
            payBtn.className = 'btn-primary btn-sm';
            const baseLabel = `${item.buttonLabel || 'Pay'} with QPI`;
            payBtn.textContent = baseLabel;

            payBtn.addEventListener('click', async () => {
                payBtn.disabled = true;
                payBtn.textContent = 'Processing...';
                try {
                    const payRes = await axios.post('/api/qpi/pay', {
                        address: appState.selectedWalletAddress,
                        itemName: item.title,
                        amountQpi: item.amountQpi,
                        idrAmount: item.idrAmount,
                        type: 'pay',
                        recipient: item.recipient,
                    });
                    setFeedback(statusEl, `${payRes.data.message} · Paid ${item.amountQpi} QPI for ${item.title} · Wallet History +1`);
                    showToast(payRes.data.message);
                    await inspectWallet(appState.selectedWalletAddress);
                    await loadNetworkData();
                } catch (err) {
                    const msg = extractApiError(err);
                    setFeedback(statusEl, msg, true);
                    showToast(msg, true);
                } finally {
                    payBtn.disabled = false;
                    payBtn.textContent = baseLabel;
                }
            });

            footer.appendChild(usdSpan);
            footer.appendChild(payBtn);

            card.appendChild(head);
            card.appendChild(idrLine);
            card.appendChild(qpiLine);
            card.appendChild(footer);
            grid.appendChild(card);
        });
    } catch (err) {
        setFeedback(statusEl, extractApiError(err, 'Unable to load QPI Pay catalog.'), true);
    }
}

// === v2.2 SECTION 2: QPI STAKING ===
function renderStakingSummary() {
    const elStaked = document.getElementById('myStakedQpi');
    const elRewards = document.getElementById('myRewardsQpi');
    const elBal = document.getElementById('stakingWalletBalance');
    if (elStaked) elStaked.textContent = `${formatQpi(appState.staking.stakedQpi)} QPI`;
    if (elRewards) elRewards.textContent = `${appState.staking.rewardsQpi.toFixed(3)} QPI`;
    if (elBal) elBal.textContent = `${formatQpi(appState.staking.balance)} QPI`;
}

async function loadStakingSection() {
    const grid = document.getElementById('qpiStakingPlansGrid');
    const statusEl = document.getElementById('qpiStakingStatus');
    if (!grid) return;
    try {
        const res = await axios.get(`/api/qpi/staking/${encodeURIComponent(appState.selectedWalletAddress)}`);
        const data = res.data;
        appState.staking.stakedQpi = Number(data.stakedQpi || 0);
        appState.staking.balance = Number(data.balance || 0);
        if (data.rewardsQpi > appState.staking.rewardsQpi) {
            appState.staking.rewardsQpi = Number(data.rewardsQpi);
        }
        renderStakingSummary();
        syncActiveWalletDisplay(data.address, data.balance);

        clearElement(grid);
        (data.plans || []).forEach((plan) => {
            const card = document.createElement('article');
            card.className = 'staking-plan-card';

            const title = document.createElement('h3');
            title.textContent = `${plan.name} · ${plan.durationLabel}`;

            const apyEl = document.createElement('strong');
            apyEl.className = 'mono accent-text';
            apyEl.textContent = `APY ${plan.apy}%`;

            const minEl = document.createElement('span');
            minEl.className = 'staking-plan-meta mono';
            minEl.textContent = `Min ${plan.minQpi} QPI · Fixed $314,159/QPI`;

            const form = document.createElement('form');
            form.className = 'staking-inline-form';

            const input = document.createElement('input');
            input.type = 'number';
            input.step = '0.1';
            input.min = String(plan.minQpi);
            input.value = String(plan.minQpi);
            input.setAttribute('aria-label', `${plan.name} stake amount in QPI`);
            input.required = true;

            const stakeBtn = document.createElement('button');
            stakeBtn.type = 'submit';
            stakeBtn.className = 'btn-primary btn-sm';
            stakeBtn.textContent = 'Stake';

            form.addEventListener('submit', async (e) => {
                e.preventDefault();
                stakeBtn.disabled = true;
                stakeBtn.textContent = 'Staking...';
                try {
                    const stakeRes = await axios.post('/api/qpi/stake', {
                        address: appState.selectedWalletAddress,
                        planId: plan.id,
                        amount: Number(input.value),
                    });
                    appState.staking.stakedQpi = Number(stakeRes.data.stakedQpi || 0);
                    appState.staking.balance = Number(stakeRes.data.balance || 0);
                    renderStakingSummary();
                    setFeedback(statusEl, `${stakeRes.data.message} Staked ${input.value} QPI in ${plan.name} (${plan.apy}% APY).`);
                    showToast(stakeRes.data.message);
                    await inspectWallet(appState.selectedWalletAddress);
                } catch (err) {
                    const msg = extractApiError(err);
                    setFeedback(statusEl, msg, true);
                    showToast(msg, true);
                } finally {
                    stakeBtn.disabled = false;
                    stakeBtn.textContent = 'Stake';
                }
            });

            form.appendChild(input);
            form.appendChild(stakeBtn);

            card.appendChild(title);
            card.appendChild(apyEl);
            card.appendChild(minEl);
            card.appendChild(form);
            grid.appendChild(card);
        });
    } catch (err) {
        setFeedback(statusEl, extractApiError(err, 'Unable to load QPI Staking plans.'), true);
    }
}

function startStakingRewardTicker() {
    if (appState.stakingTimerId) clearInterval(appState.stakingTimerId);
    appState.stakingTimerId = window.setInterval(() => {
        if (appState.staking.stakedQpi > 0) {
            appState.staking.rewardsQpi = Number((appState.staking.rewardsQpi + 0.001).toFixed(6));
            renderStakingSummary();
        }
    }, 5000);
}

const claimRewardsBtn = document.getElementById('claimRewardsBtn');
if (claimRewardsBtn) {
    claimRewardsBtn.addEventListener('click', async () => {
        const statusEl = document.getElementById('qpiStakingStatus');
        claimRewardsBtn.disabled = true;
        claimRewardsBtn.textContent = 'Claiming...';
        try {
            const res = await axios.post('/api/qpi/unstake', {
                address: appState.selectedWalletAddress,
                claimOnly: true,
                simulatedRewards: appState.staking.rewardsQpi,
            });
            appState.staking.rewardsQpi = 0;
            appState.staking.balance = Number(res.data.balance || appState.staking.balance);
            renderStakingSummary();
            setFeedback(statusEl, `${res.data.message} Credited ${formatQpi(res.data.claimedRewardsQpi)} QPI to wallet.`);
            showToast(res.data.message);
            await inspectWallet(appState.selectedWalletAddress);
        } catch (err) {
            const msg = extractApiError(err);
            setFeedback(statusEl, msg, true);
            showToast(msg, true);
        } finally {
            claimRewardsBtn.disabled = false;
            claimRewardsBtn.textContent = 'Claim Rewards';
        }
    });
}

const unstakeAllBtn = document.getElementById('unstakeAllBtn');
if (unstakeAllBtn) {
    unstakeAllBtn.addEventListener('click', async () => {
        const statusEl = document.getElementById('qpiStakingStatus');
        unstakeAllBtn.disabled = true;
        unstakeAllBtn.textContent = 'Unstaking...';
        try {
            const res = await axios.post('/api/qpi/unstake', {
                address: appState.selectedWalletAddress,
                claimOnly: false,
                simulatedRewards: appState.staking.rewardsQpi,
            });
            appState.staking.stakedQpi = 0;
            appState.staking.rewardsQpi = 0;
            appState.staking.balance = Number(res.data.balance || appState.staking.balance);
            renderStakingSummary();
            setFeedback(statusEl, `${res.data.message} Returned ${formatQpi(res.data.unstakedQpi)} QPI + rewards.`);
            showToast(res.data.message);
            await inspectWallet(appState.selectedWalletAddress);
        } catch (err) {
            const msg = extractApiError(err);
            setFeedback(statusEl, msg, true);
            showToast(msg, true);
        } finally {
            unstakeAllBtn.disabled = false;
            unstakeAllBtn.textContent = 'Unstake All';
        }
    });
}

// === v2.2 SECTION 3: QPI MERCHANT ===
async function loadMerchants() {
    const listEl = document.getElementById('merchantList');
    const statusEl = document.getElementById('qpiMerchantStatus');
    if (!listEl) return;
    try {
        const res = await axios.get('/api/qpi/merchants');
        clearElement(listEl);

        (res.data || []).forEach((m) => {
            const card = document.createElement('article');
            card.className = 'merchant-card';

            const storeTitle = document.createElement('h3');
            storeTitle.textContent = m.storeName;

            const prodLine = document.createElement('p');
            prodLine.className = 'kpi-meta';
            prodLine.textContent = `Produk: ${m.productName}`;

            const priceLine = document.createElement('strong');
            priceLine.className = 'mono accent-text';
            priceLine.textContent = `${m.priceQpi} QPI (${formatUsd(m.priceUsd || m.priceQpi * PI_VALUE_USD)})`;

            const buyBtn = document.createElement('button');
            buyBtn.type = 'button';
            buyBtn.className = 'btn-primary btn-sm';
            buyBtn.textContent = 'Buy with QPI';
            buyBtn.addEventListener('click', async () => {
                buyBtn.disabled = true;
                buyBtn.textContent = 'Paying...';
                try {
                    const payRes = await axios.post('/api/qpi/pay', {
                        address: appState.selectedWalletAddress,
                        itemName: `${m.storeName} — ${m.productName}`,
                        amountQpi: m.priceQpi,
                        type: 'merchant',
                        recipient: m.storeName,
                    });
                    setFeedback(statusEl, `${payRes.data.message} · Purchased ${m.productName} from ${m.storeName} (${m.priceQpi} QPI).`);
                    showToast(payRes.data.message);
                    await inspectWallet(appState.selectedWalletAddress);
                    await loadNetworkData();
                } catch (err) {
                    const msg = extractApiError(err);
                    setFeedback(statusEl, msg, true);
                    showToast(msg, true);
                } finally {
                    buyBtn.disabled = false;
                    buyBtn.textContent = 'Buy with QPI';
                }
            });

            card.appendChild(storeTitle);
            card.appendChild(prodLine);
            card.appendChild(priceLine);
            card.appendChild(buyBtn);
            listEl.appendChild(card);
        });
    } catch (err) {
        setFeedback(statusEl, extractApiError(err, 'Unable to load QPI Merchants.'), true);
    }
}

const createMerchantForm = document.getElementById('createMerchantForm');
if (createMerchantForm) {
    createMerchantForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const btn = document.getElementById('createMerchantBtn');
        const statusEl = document.getElementById('qpiMerchantStatus');
        btn.disabled = true;
        btn.textContent = 'Creating...';
        try {
            const res = await axios.post('/api/qpi/merchant', {
                storeName: document.getElementById('merchantStoreName').value,
                productName: document.getElementById('merchantProductName').value,
                priceQpi: Number(document.getElementById('merchantPriceQpi').value),
                ownerAddress: appState.selectedWalletAddress,
            });
            document.getElementById('merchantStoreName').value = '';
            document.getElementById('merchantProductName').value = '';
            setFeedback(statusEl, `${res.data.message} Added ${res.data.merchant.storeName}.`);
            showToast(res.data.message);
            await loadMerchants();
        } catch (err) {
            const msg = extractApiError(err);
            setFeedback(statusEl, msg, true);
            showToast(msg, true);
        } finally {
            btn.disabled = false;
            btn.textContent = 'Create Merchant';
        }
    });
}

// === INITIALIZATION ===
(function initApp() {
    const initialHash = (window.location.hash || '').replace('#', '');
    const validModules = ['dashboard', 'wallet', 'marketplace', 'governance', 'quantum', 'bridge', 'docs'];
    const startModule = validModules.includes(initialHash) ? initialHash : 'dashboard';
    switchModule(startModule);
    loadNetworkData();
    loadWalletModule();
    loadEverydayPayCatalog();
    loadStakingSection();
    loadMerchants();
    fetchNFTs();
    startAutoBlockTicker();
    startStakingRewardTicker();
})();
