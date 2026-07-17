// ========================================
// Enhanced Electrical Grid System - Core App
// ========================================

// ---- FIREBASE CONFIGURATION ----
// TODO: User should replace this with their actual Firebase config
const firebaseConfig = {
    apiKey: "YOUR_API_KEY",
    authDomain: "your-project.firebaseapp.com",
    databaseURL: "https://your-project.firebaseio.com",
    projectId: "your-project",
    storageBucket: "your-project.appspot.com",
    messagingSenderId: "your-sender-id",
    appId: "your-app-id"
};

// Initialize Firebase if not already initialized
if (!firebase.apps.length) {
    firebase.initializeApp(firebaseConfig);
}
const db = firebase.database();
const fs = firebase.firestore();

// ---- STATE MANAGEMENT ----
let currentDistrict = 'central';
let isSyncing = false;
let currentPage = 'dashboard';

// ---- UTILITY FUNCTIONS ----
const $ = id => document.getElementById(id);
const rand = (min, max) => Math.random() * (max - min) + min;
const randInt = (min, max) => Math.floor(rand(min, max + 1));

// ---- TOAST NOTIFICATION SYSTEM ----
function createToastContainer() {
    if (!document.querySelector('.toast-container')) {
        const container = document.createElement('div');
        container.className = 'toast-container';
        document.body.appendChild(container);
    }
}

function showToast(message, type = 'info', duration = 3000) {
    createToastContainer();
    const container = document.querySelector('.toast-container');
    const icons = { success: '✓', warning: '⚠', error: '✕', info: 'ℹ' };
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.innerHTML = `
        <span class="toast-icon">${icons[type]}</span>
        <span class="toast-message">${message}</span>
        <button class="toast-close" onclick="this.parentElement.remove()">×</button>
    `;
    container.appendChild(toast);
    setTimeout(() => {
        toast.style.animation = 'toastOut 0.3s ease forwards';
        setTimeout(() => toast.remove(), 300);
    }, duration);
}

// ---- PARTICLE BACKGROUND ----
function initParticles() {
    const canvas = $('particleCanvas');
    const ctx = canvas.getContext('2d');
    let particles = [];
    const resize = () => { canvas.width = window.innerWidth; canvas.height = window.innerHeight; };
    resize();
    window.addEventListener('resize', resize);
    for (let i = 0; i < 40; i++) {
        particles.push({ x: rand(0, canvas.width), y: rand(0, canvas.height), vx: rand(-0.3, 0.3), vy: rand(-0.3, 0.3), r: rand(1, 2.5), o: rand(0.1, 0.4) });
    }
    function animate() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        particles.forEach(p => {
            p.x += p.vx; p.y += p.vy;
            if (p.x < 0 || p.x > canvas.width) p.vx *= -1;
            if (p.y < 0 || p.y > canvas.height) p.vy *= -1;
            ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(59, 130, 246, ${p.o})`; ctx.fill();
        });
        for (let i = 0; i < particles.length; i++) {
            for (let j = i + 1; j < particles.length; j++) {
                const dx = particles[i].x - particles[j].x, dy = particles[i].y - particles[j].y;
                const dist = Math.sqrt(dx * dx + dy * dy);
                if (dist < 150) {
                    ctx.beginPath(); ctx.moveTo(particles[i].x, particles[i].y);
                    ctx.lineTo(particles[j].x, particles[j].y);
                    ctx.strokeStyle = `rgba(59, 130, 246, ${0.04 * (1 - dist / 150)})`;
                    ctx.stroke();
                }
            }
        }
        requestAnimationFrame(animate);
    }
    animate();
}

// ---- CLOCK ----
function updateClock() {
    const now = new Date();
    $('currentTime').textContent = now.toLocaleTimeString('en-US', { hour12: false });
    $('currentDate').textContent = now.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' });
}

// ---- DISTRICT MANAGEMENT ----
function initDistrictSelector() {
    const selector = $('districtSelector');
    if (!selector) return;

    selector.addEventListener('change', (e) => {
        const district = e.target.value;
        switchDistrict(district);
    });
}

function switchDistrict(district) {
    currentDistrict = district;
    isSyncing = true;
    updateSyncStatus();
    
    showToast(`Switching to ${district.charAt(0).toUpperCase() + district.slice(1)} view...`, 'info');
    
    // Simulate data fetch from Firebase
    setTimeout(() => {
        fetchDistrictData(district);
        isSyncing = false;
        updateSyncStatus();
    }, 1200);
}

function updateSyncStatus() {
    const statusDot = document.querySelector('.status-dot');
    const statusText = $('syncStatus');
    const syncBtn = $('syncNowBtn');
    
    if (isSyncing) {
        statusDot.className = 'status-dot warning';
        if (statusText) statusText.textContent = 'Syncing...';
        if (syncBtn) syncBtn.classList.add('spinning');
    } else {
        statusDot.className = 'status-dot online';
        if (statusText) statusText.textContent = `Connected: ${currentDistrict.charAt(0).toUpperCase() + currentDistrict.slice(1)}`;
        if (syncBtn) syncBtn.classList.remove('spinning');
        
        const now = new Date();
        if ($('lastSyncTime')) {
            $('lastSyncTime').textContent = now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
        }
    }
}

async function fetchDistrictData(district) {
    // This is where real Firebase fetching would happen
    // Example: db.ref('districts/' + district).on('value', snapshot => { ... });
    
    console.log(`Fetching data for district: ${district}`);
    
    // Re-render components with "new" data (simulated by random numbers for now)
    refreshDashboardData();
}

function refreshDashboardData() {
    // Randomize some KPIs to show "new district" data
    if ($('kpiPower')) $('kpiPower').textContent = randInt(1500, 4500).toLocaleString();
    if ($('kpiTransformers')) $('kpiTransformers').textContent = randInt(80, 200);
    if ($('kpiEfficiency')) $('kpiEfficiency').textContent = (rand(92, 99)).toFixed(1);
    
    // Re-render maps and charts
    renderDashboard();
    
    if (currentPage === 'transformers') renderTransformers();
    if (currentPage === 'wirebreakage') renderWireFaultMap();
    if (currentPage === 'energy') renderEnergyPage();
}

// ---- NAVIGATION ----
function initNavigation() {
    const navItems = document.querySelectorAll('.nav-item');
    const pages = document.querySelectorAll('.page');
    const titles = {
        dashboard: ['Dashboard Overview', 'Real-time electrical grid monitoring'],
        transformers: ['Transformer Monitoring', 'Live transformer health & performance'],
        energy: ['Energy Monitor', 'Power generation & consumption analytics'],
        wirebreakage: ['Wire Breakage Detection', 'Real-time fault detection & wire integrity'],
        analytics: ['System Analytics', 'Comprehensive grid performance analytics'],
        costestimation: ['Cost Estimation', 'Electricity billing & cost analysis'],
        smartmeters: ['Smart Meters', 'Real-time individual user energy monitoring'],
        alerts: ['Alert Management', 'System alerts & notification center']
    };
    navItems.forEach(item => {
        item.addEventListener('click', e => {
            e.preventDefault();
            navigateToPage(item.dataset.page);
        });
    });
    $('menuToggle').addEventListener('click', () => $('sidebar').classList.toggle('open'));
    $('viewAllAlerts')?.addEventListener('click', () => navigateToPage('alerts'));
}

function navigateToPage(page) {
    currentPage = page;
    const navItems = document.querySelectorAll('.nav-item');
    const pages = document.querySelectorAll('.page');
    const titles = {
        dashboard: ['Dashboard Overview', 'Real-time electrical grid monitoring'],
        transformers: ['Transformer Monitoring', 'Live transformer health & performance'],
        energy: ['Energy Monitor', 'Power generation & consumption analytics'],
        wirebreakage: ['Wire Breakage Detection', 'Real-time fault detection & wire integrity'],
        analytics: ['System Analytics', 'Comprehensive grid performance analytics'],
        costestimation: ['Cost Estimation', 'Electricity billing & cost analysis'],
        smartmeters: ['Smart Meters', 'Real-time individual user energy monitoring'],
        alerts: ['Alert Management', 'System alerts & notification center']
    };
    navItems.forEach(n => n.classList.remove('active'));
    document.querySelector(`[data-page="${page}"]`)?.classList.add('active');
    pages.forEach(p => p.classList.remove('active'));
    $(`page-${page}`)?.classList.add('active');
    if (titles[page]) {
        $('pageTitle').textContent = titles[page][0];
        $('pageSubtitle').textContent = titles[page][1];
    }
    if (page === 'transformers' && !transformersRendered) renderTransformers();
    if (page === 'wirebreakage') renderWireFaultMap();
    if (page === 'alerts' && !alertsRendered) renderAlertsTable();
    if (page === 'analytics' && !analyticsRendered) renderAnalytics();
    if (page === 'energy' && !energyRendered) renderEnergyPage();
    if (page === 'costestimation' && !costEstimationRendered) renderCostEstimation();
    if (page === 'smartmeters' && !smartMetersRendered) renderSmartMeters();
    // Close sidebar on mobile
    $('sidebar').classList.remove('open');
}

// ---- KPI CARD CLICK HANDLERS ----
function initKPICards() {
    $('kpi-power')?.addEventListener('click', () => navigateToPage('energy'));
    $('kpi-transformers')?.addEventListener('click', () => navigateToPage('transformers'));
    $('kpi-efficiency')?.addEventListener('click', () => navigateToPage('analytics'));
    $('kpi-alerts')?.addEventListener('click', () => navigateToPage('alerts'));
}

// ---- NOTIFICATION BELL ----
function initNotificationBell() {
    const bell = $('notificationBell');
    const dropdown = $('notifDropdown');
    
    bell.addEventListener('click', (e) => {
        e.stopPropagation();
        dropdown.classList.toggle('active');
        if (dropdown.classList.contains('active')) renderNotifications();
    });

    document.addEventListener('click', (e) => {
        if (!bell.contains(e.target)) dropdown.classList.remove('active');
    });

    $('clearNotifs')?.addEventListener('click', (e) => {
        e.stopPropagation();
        $('notifList').innerHTML = '<div style="text-align:center;padding:30px;color:var(--text-muted);font-size:13px;">No notifications</div>';
        $('notifCount').textContent = '0';
        showToast('All notifications cleared', 'success');
    });

    $('notifViewAll')?.addEventListener('click', (e) => {
        e.stopPropagation();
        dropdown.classList.remove('active');
        navigateToPage('alerts');
    });
}

function renderNotifications() {
    const notifs = [
        { severity: 'critical', title: 'Transformer T-089 Overheating', time: '2 min ago', unread: true },
        { severity: 'critical', title: 'Wire Break - Line L-247', time: '8 min ago', unread: true },
        { severity: 'warning', title: 'Oil Level Low - T-034', time: '15 min ago', unread: true },
        { severity: 'warning', title: 'Voltage Fluctuation Zone C', time: '23 min ago', unread: false },
        { severity: 'info', title: 'Maintenance Scheduled T-112', time: '30 min ago', unread: false },
    ];
    $('notifList').innerHTML = notifs.map(n => `
        <div class="notif-item ${n.unread ? 'unread' : ''}" onclick="handleNotifClick('${n.severity}', '${n.title}')">
            <div class="notif-dot ${n.severity}"></div>
            <div class="notif-content">
                <div class="notif-title">${n.title}</div>
                <div class="notif-time">${n.time}</div>
            </div>
        </div>
    `).join('');
}

window.handleNotifClick = function(severity, title) {
    $('notifDropdown').classList.remove('active');
    navigateToPage('alerts');
    showToast(`Viewing alert: ${title}`, 'info');
};

// ---- SEARCH FUNCTIONALITY ----
function initSearch() {
    const searchInput = $('searchInput');
    searchInput.addEventListener('input', (e) => {
        const query = e.target.value.toLowerCase().trim();
        if (query.length < 2) return;

        // Search across systems
        const results = [];
        if ('transformer'.includes(query) || 'temp'.includes(query) || 'oil'.includes(query)) {
            results.push({ page: 'transformers', label: 'Transformer Monitoring' });
        }
        if ('energy'.includes(query) || 'power'.includes(query) || 'consumption'.includes(query) || 'generation'.includes(query)) {
            results.push({ page: 'energy', label: 'Energy Monitor' });
        }
        if ('wire'.includes(query) || 'break'.includes(query) || 'fault'.includes(query) || 'detection'.includes(query)) {
            results.push({ page: 'wirebreakage', label: 'Wire Breakage Detection' });
        }
        if ('alert'.includes(query) || 'warning'.includes(query) || 'critical'.includes(query)) {
            results.push({ page: 'alerts', label: 'Alert Management' });
        }
        if ('analytics'.includes(query) || 'health'.includes(query) || 'efficiency'.includes(query)) {
            results.push({ page: 'analytics', label: 'System Analytics' });
        }

        // Also search transformer names
        transformerData.forEach(t => {
            if (t.name.toLowerCase().includes(query) || t.id.toLowerCase().includes(query) || t.location.toLowerCase().includes(query)) {
                results.push({ page: 'transformers', label: `${t.name} (${t.id})`, action: () => {
                    navigateToPage('transformers');
                    setTimeout(() => openTransformerModal(t.id), 300);
                }});
            }
        });

        if (results.length > 0) {
            const first = results[0];
            // Navigate on Enter key
            searchInput.onkeydown = (ev) => {
                if (ev.key === 'Enter') {
                    if (first.action) first.action();
                    else navigateToPage(first.page);
                    searchInput.value = '';
                    searchInput.onkeydown = null;
                    showToast(`Navigated to ${first.label}`, 'info');
                }
            };
        }
    });

    // Alert search on Alerts page
    $('alertSearchInput')?.addEventListener('input', (e) => {
        const query = e.target.value.toLowerCase().trim();
        document.querySelectorAll('#alertsTableBody tr').forEach(row => {
            const text = row.textContent.toLowerCase();
            row.style.display = !query || text.includes(query) ? '' : 'none';
        });
    });
}

// ---- CHART HELPERS ----
function drawLine(ctx, points, color, w, h, pad = 40, fill = false, lineWidth = 2) {
    if (!points.length) return;
    const maxV = Math.max(...points) * 1.1 || 1, minV = Math.min(...points) * 0.9;
    const range = maxV - minV || 1;
    const xStep = (w - pad * 2) / (points.length - 1);
    ctx.beginPath();
    ctx.lineWidth = lineWidth;
    ctx.strokeStyle = color;
    ctx.lineJoin = 'round';
    points.forEach((v, i) => {
        const x = pad + i * xStep, y = h - pad - ((v - minV) / range) * (h - pad * 2);
        i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
    });
    ctx.stroke();
    if (fill) {
        const lastX = pad + (points.length - 1) * xStep;
        ctx.lineTo(lastX, h - pad); ctx.lineTo(pad, h - pad); ctx.closePath();
        const grad = ctx.createLinearGradient(0, 0, 0, h);
        grad.addColorStop(0, color.replace(')', ', 0.3)').replace('rgb', 'rgba'));
        grad.addColorStop(1, color.replace(')', ', 0.02)').replace('rgb', 'rgba'));
        ctx.fillStyle = grad; ctx.fill();
    }
}

function drawGrid(ctx, w, h, pad = 40, rows = 5, cols = 6) {
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.06)';
    ctx.lineWidth = 1;
    for (let i = 0; i <= rows; i++) {
        const y = pad + i * ((h - pad * 2) / rows);
        ctx.beginPath(); ctx.moveTo(pad, y); ctx.lineTo(w - pad, y); ctx.stroke();
    }
    for (let i = 0; i <= cols; i++) {
        const x = pad + i * ((w - pad * 2) / cols);
        ctx.beginPath(); ctx.moveTo(x, pad); ctx.lineTo(x, h - pad); ctx.stroke();
    }
}

function drawLabels(ctx, w, h, pad, labels, values) {
    ctx.font = '10px Inter'; ctx.fillStyle = '#64748b';
    labels.forEach((l, i) => { ctx.fillText(l, pad + i * ((w - pad * 2) / (labels.length - 1)) - 10, h - 10); });
    if (values) values.forEach((v, i) => { ctx.fillText(v, 5, h - pad - i * ((h - pad * 2) / (values.length - 1)) + 4); });
}

function drawDonut(ctx, cx, cy, r, data, colors) {
    let start = -Math.PI / 2;
    const total = data.reduce((a, b) => a + b, 0);
    data.forEach((v, i) => {
        const angle = (v / total) * Math.PI * 2;
        ctx.beginPath(); ctx.arc(cx, cy, r, start, start + angle);
        ctx.arc(cx, cy, r * 0.6, start + angle, start, true);
        ctx.closePath(); ctx.fillStyle = colors[i]; ctx.fill();
        start += angle;
    });
}

function drawGauge(canvasId, value, max, color1, color2) {
    const canvas = $(canvasId); if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const w = canvas.width, h = canvas.height, cx = w / 2, cy = h / 2, r = Math.min(w, h) / 2 - 10;
    ctx.clearRect(0, 0, w, h);
    ctx.beginPath(); ctx.arc(cx, cy, r, 0.75 * Math.PI, 0.25 * Math.PI);
    ctx.lineWidth = 12; ctx.strokeStyle = 'rgba(255,255,255,0.06)'; ctx.lineCap = 'round'; ctx.stroke();
    const pct = Math.min(value / max, 1);
    const endAngle = 0.75 * Math.PI + pct * 1.5 * Math.PI;
    const grad = ctx.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, color1); grad.addColorStop(1, color2);
    ctx.beginPath(); ctx.arc(cx, cy, r, 0.75 * Math.PI, endAngle);
    ctx.lineWidth = 12; ctx.strokeStyle = grad; ctx.lineCap = 'round'; ctx.stroke();
}

function generateData(count, min, max) {
    const data = [];
    let v = rand(min + (max - min) * 0.3, max - (max - min) * 0.3);
    for (let i = 0; i < count; i++) {
        v += rand(-((max - min) * 0.08), (max - min) * 0.08);
        v = Math.max(min, Math.min(max, v));
        data.push(v);
    }
    return data;
}

// ---- DASHBOARD CHART RANGE BUTTONS (24H/7D/30D) ----
function initChartRangeButtons() {
    const btns = document.querySelectorAll('#page-dashboard .chart-controls .chart-btn');
    btns.forEach(btn => {
        btn.addEventListener('click', () => {
            btns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            const range = btn.dataset.range;
            renderEnergyChartWithRange(range);
            showToast(`Chart updated to ${btn.textContent} view`, 'info');
        });
    });
}

function renderEnergyChartWithRange(range) {
    const ec = $('energyChart');
    if (!ec) return;
    const ctx = ec.getContext('2d'), w = ec.width, h = ec.height;
    ctx.clearRect(0, 0, w, h);
    drawGrid(ctx, w, h);
    let dataPoints, labels;
    if (range === '24h') {
        dataPoints = 24;
        labels = Array.from({ length: 24 }, (_, i) => `${i}:00`).filter((_, i) => i % 4 === 0);
    } else if (range === '7d') {
        dataPoints = 7;
        labels = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    } else {
        dataPoints = 30;
        labels = Array.from({ length: 30 }, (_, i) => `${i + 1}`).filter((_, i) => i % 5 === 0);
    }
    const gen = generateData(dataPoints, 2500, 3500);
    const con = generateData(dataPoints, 2000, 3000);
    const loss = generateData(dataPoints, 50, 200);
    drawLine(ctx, gen, 'rgb(0, 212, 255)', w, h, 40, true);
    drawLine(ctx, con, 'rgb(123, 47, 247)', w, h, 40, true);
    drawLine(ctx, loss, 'rgb(255, 71, 87)', w, h, 40, false);
    drawLabels(ctx, w, h, 40, labels, ['0', '1000', '2000', '3000']);
}

// ---- DASHBOARD CHARTS ----
function renderDashboard() {
    renderEnergyChartWithRange('24h');
    const dc = $('distributionChart');
    if (dc) {
        const ctx = dc.getContext('2d');
        ctx.clearRect(0, 0, dc.width, dc.height);
        drawDonut(ctx, 150, 150, 110, [38, 27, 25, 10], ['#00d4ff', '#7b2ff7', '#ffa502', '#2ed573']);
    }
    renderGridMap();
    renderRecentAlerts();
}

function renderGridMap() {
    const canvas = $('gridMapCanvas'); if (!canvas) return;
    const ctx = canvas.getContext('2d'), w = canvas.width, h = canvas.height;
    ctx.clearRect(0, 0, w, h);
    ctx.strokeStyle = 'rgba(0, 212, 255, 0.05)'; ctx.lineWidth = 1;
    for (let i = 0; i < 20; i++) {
        ctx.beginPath(); ctx.moveTo(i * (w / 20), 0); ctx.lineTo(i * (w / 20), h); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(0, i * (h / 10)); ctx.lineTo(w, i * (h / 10)); ctx.stroke();
    }
    const nodes = [];
    for (let i = 0; i < 18; i++) {
        const status = Math.random() > 0.15 ? (Math.random() > 0.2 ? 'online' : 'warning') : 'offline';
        nodes.push({ x: rand(60, w - 60), y: rand(40, h - 40), status, name: `SS-${String(i + 1).padStart(3, '0')}` });
    }
    for (let i = 0; i < nodes.length - 1; i++) {
        const j = (i + 1) % nodes.length;
        ctx.beginPath(); ctx.moveTo(nodes[i].x, nodes[i].y); ctx.lineTo(nodes[j].x, nodes[j].y);
        ctx.strokeStyle = nodes[i].status === 'offline' || nodes[j].status === 'offline' ? 'rgba(255,71,87,0.4)' : 'rgba(0,212,255,0.2)';
        ctx.lineWidth = 2; ctx.stroke();
    }
    for (let i = 0; i < 8; i++) {
        const a = randInt(0, nodes.length - 1), b = randInt(0, nodes.length - 1);
        if (a !== b) {
            ctx.beginPath(); ctx.moveTo(nodes[a].x, nodes[a].y); ctx.lineTo(nodes[b].x, nodes[b].y);
            ctx.strokeStyle = 'rgba(0,212,255,0.08)'; ctx.lineWidth = 1; ctx.stroke();
        }
    }
    nodes.forEach(n => {
        const color = n.status === 'online' ? '#2ed573' : n.status === 'warning' ? '#ffa502' : '#ff4757';
        const r = parseInt(color.slice(1, 3), 16), g = parseInt(color.slice(3, 5), 16), b = parseInt(color.slice(5, 7), 16);
        ctx.beginPath(); ctx.arc(n.x, n.y, 16, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${r},${g},${b},0.15)`; ctx.fill();
        ctx.beginPath(); ctx.arc(n.x, n.y, 6, 0, Math.PI * 2);
        ctx.fillStyle = color; ctx.fill();
        ctx.beginPath(); ctx.arc(n.x, n.y, 9, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(${r},${g},${b},0.5)`; ctx.lineWidth = 1.5; ctx.stroke();
        ctx.font = '9px JetBrains Mono'; ctx.fillStyle = '#94a3b8'; ctx.fillText(n.name, n.x - 15, n.y + 22);
    });
}

// ---- RECENT ALERTS (clickable) ----
const recentAlertData = [
    { severity: 'critical', title: 'Transformer T-089 Overheating', desc: 'Temperature exceeded 95°C threshold', time: '2 min ago', source: 'T-089' },
    { severity: 'critical', title: 'Wire Break Detected - Line L-247', desc: 'Sector 7, Zone B - Immediate attention required', time: '8 min ago', source: 'L-247' },
    { severity: 'warning', title: 'Transformer T-034 Oil Level Low', desc: 'Oil level at 42%, below 50% threshold', time: '15 min ago', source: 'T-034' },
    { severity: 'warning', title: 'Voltage Fluctuation - Grid Zone C', desc: 'Voltage deviation of ±8% detected', time: '23 min ago', source: 'Zone C' },
    { severity: 'info', title: 'Scheduled Maintenance - T-112', desc: 'Maintenance window begins in 2 hours', time: '30 min ago', source: 'T-112' },
    { severity: 'info', title: 'Load Balancing Activated', desc: 'Automatic load redistribution in progress', time: '45 min ago', source: 'System' },
];

function renderRecentAlerts() {
    const list = $('recentAlertsList');
    list.innerHTML = recentAlertData.map((a, i) => `
        <div class="alert-item ${a.severity}" onclick="handleRecentAlertClick(${i})">
            <div class="alert-severity"></div>
            <div class="alert-content">
                <div class="alert-title">${a.title}</div>
                <div class="alert-desc">${a.desc}</div>
            </div>
            <div class="alert-time">${a.time}</div>
        </div>
    `).join('');
}

window.handleRecentAlertClick = function(index) {
    const alert = recentAlertData[index];
    openAlertDetailModal({
        severity: alert.severity,
        id: `ALT-${String(index + 1).padStart(3, '0')}`,
        desc: `${alert.title} - ${alert.desc}`,
        source: alert.source,
        time: alert.time,
        status: 'active'
    });
};

// ---- ALERT DETAIL MODAL ----
const alertsData = [
    { severity: 'critical', id: 'ALT-001', desc: 'Transformer T-089 temperature exceeded 95°C', source: 'T-089', time: '11:42 AM', status: 'active' },
    { severity: 'critical', id: 'ALT-002', desc: 'Wire break detected on Line L-247', source: 'L-247', time: '11:34 AM', status: 'active' },
    { severity: 'warning', id: 'ALT-003', desc: 'Transformer T-034 oil level critical (42%)', source: 'T-034', time: '11:27 AM', status: 'acknowledged' },
    { severity: 'warning', id: 'ALT-004', desc: 'Voltage deviation of ±8% in Grid Zone C', source: 'Zone C', time: '11:19 AM', status: 'acknowledged' },
    { severity: 'warning', id: 'ALT-005', desc: 'High harmonic distortion detected', source: 'SS-012', time: '11:05 AM', status: 'active' },
    { severity: 'info', id: 'ALT-006', desc: 'Scheduled maintenance for Transformer T-112', source: 'T-112', time: '10:50 AM', status: 'acknowledged' },
    { severity: 'info', id: 'ALT-007', desc: 'Load balancing activated in Zone A', source: 'Zone A', time: '10:32 AM', status: 'resolved' },
    { severity: 'warning', id: 'ALT-008', desc: 'Phase imbalance detected at Substation SS-007', source: 'SS-007', time: '10:15 AM', status: 'active' },
    { severity: 'critical', id: 'ALT-009', desc: 'Ground fault detected on Line L-312', source: 'L-312', time: '10:02 AM', status: 'acknowledged' },
    { severity: 'info', id: 'ALT-010', desc: 'Capacitor bank CB-04 switched off', source: 'CB-04', time: '09:48 AM', status: 'resolved' },
    { severity: 'warning', id: 'ALT-011', desc: 'Transformer T-067 cooling fan failure', source: 'T-067', time: '09:30 AM', status: 'active' },
    { severity: 'info', id: 'ALT-012', desc: 'Firmware update available for RTU-15', source: 'RTU-15', time: '09:15 AM', status: 'resolved' },
];

function openAlertDetailModal(alert) {
    const priorities = { critical: 'High', warning: 'Medium', info: 'Low' };
    const teams = ['Team Alpha', 'Team Beta', 'Team Gamma', 'Team Delta'];
    $('alertModalTitle').textContent = 'Alert Details';
    $('alertModalSeverity').textContent = alert.severity;
    $('alertModalSeverity').className = `severity-indicator ${alert.severity}`;
    $('alertModalId').textContent = alert.id;
    $('alertModalSource').textContent = alert.source;
    $('alertModalTime').textContent = alert.time;
    $('alertModalStatus').textContent = alert.status.charAt(0).toUpperCase() + alert.status.slice(1);
    $('alertModalPriority').textContent = priorities[alert.severity] || 'Medium';
    $('alertModalAssigned').textContent = teams[randInt(0, 3)];
    $('alertModalDesc').textContent = alert.desc;
    $('alertDetailModal').classList.add('active');

    // Action buttons
    $('alertAcknowledgeBtn').onclick = () => {
        showToast(`Alert ${alert.id} acknowledged`, 'warning');
        $('alertDetailModal').classList.remove('active');
        // Update table row if visible
        const rows = document.querySelectorAll('#alertsTableBody tr');
        rows.forEach(row => {
            if (row.textContent.includes(alert.id)) {
                const statusCell = row.querySelector('.alert-status');
                if (statusCell) { statusCell.textContent = 'acknowledged'; statusCell.className = 'alert-status acknowledged'; }
            }
        });
    };
    $('alertResolveBtn').onclick = () => {
        showToast(`Alert ${alert.id} marked as resolved`, 'success');
        $('alertDetailModal').classList.remove('active');
        const rows = document.querySelectorAll('#alertsTableBody tr');
        rows.forEach(row => {
            if (row.textContent.includes(alert.id)) {
                const statusCell = row.querySelector('.alert-status');
                if (statusCell) { statusCell.textContent = 'resolved'; statusCell.className = 'alert-status resolved'; }
            }
        });
    };
    $('alertEscalateBtn').onclick = () => {
        showToast(`Alert ${alert.id} escalated to management`, 'error');
        $('alertDetailModal').classList.remove('active');
    };
}

function initAlertDetailModal() {
    $('closeAlertModal')?.addEventListener('click', () => $('alertDetailModal').classList.remove('active'));
    $('alertDetailModal')?.addEventListener('click', e => {
        if (e.target === $('alertDetailModal')) $('alertDetailModal').classList.remove('active');
    });
}

// ---- TRANSFORMER PAGE ----
let transformersRendered = false;
const transformerData = [];
function generateTransformers() {
    const zones = ['Zone A', 'Zone B', 'Zone C', 'Zone D'];
    const capacities = ['100 MVA', '250 MVA', '500 MVA', '315 MVA', '160 MVA'];
    const voltages = ['220/66 kV', '132/33 kV', '66/11 kV', '400/220 kV', '33/11 kV'];
    for (let i = 0; i < 24; i++) {
        const statusRoll = Math.random();
        const status = statusRoll > 0.15 ? (statusRoll > 0.3 ? 'online' : 'warning') : 'offline';
        transformerData.push({
            id: `T-${String(i + 1).padStart(3, '0')}`, name: `Transformer ${String(i + 1).padStart(3, '0')}`,
            status, temp: status === 'offline' ? randInt(20, 35) : randInt(55, 98),
            load: status === 'offline' ? 0 : randInt(30, 95), oil: randInt(40, 100),
            voltage: randInt(85, 100), location: `${zones[randInt(0, 3)]} - Sector ${randInt(1, 8)}`,
            capacity: capacities[randInt(0, 4)], voltageRating: voltages[randInt(0, 4)],
            lastMaintenance: `2026-${String(randInt(1, 3)).padStart(2, '0')}-${String(randInt(1, 28)).padStart(2, '0')}`,
            uptime: `${(rand(95, 99.9)).toFixed(1)}%`, cooling: ['ONAN', 'ONAF', 'OFAF', 'ODAF'][randInt(0, 3)]
        });
    }
}
generateTransformers();

function renderTransformers() {
    transformersRendered = true;
    const grid = $('transformerGrid');
    grid.innerHTML = transformerData.map(t => `
        <div class="transformer-card ${t.status}" onclick="openTransformerModal('${t.id}')">
            <div class="transformer-card-header">
                <div><div class="transformer-name">${t.name}</div><div class="transformer-id">${t.id}</div></div>
                <span class="status-badge ${t.status}">${t.status}</span>
            </div>
            <div class="transformer-metrics">
                <div class="t-metric"><span class="t-metric-label">Temp</span><span class="t-metric-value">${t.temp}°C</span>
                    <div class="t-metric-bar"><div class="t-metric-fill temp" style="width:${t.temp}%"></div></div></div>
                <div class="t-metric"><span class="t-metric-label">Load</span><span class="t-metric-value">${t.load}%</span>
                    <div class="t-metric-bar"><div class="t-metric-fill load" style="width:${t.load}%"></div></div></div>
                <div class="t-metric"><span class="t-metric-label">Oil</span><span class="t-metric-value">${t.oil}%</span>
                    <div class="t-metric-bar"><div class="t-metric-fill oil" style="width:${t.oil}%"></div></div></div>
                <div class="t-metric"><span class="t-metric-label">Voltage</span><span class="t-metric-value">${t.voltage}%</span>
                    <div class="t-metric-bar"><div class="t-metric-fill voltage" style="width:${t.voltage}%"></div></div></div>
            </div>
        </div>
    `).join('');
}

window.openTransformerModal = function(id) {
    const t = transformerData.find(x => x.id === id); if (!t) return;
    $('modalTransformerName').textContent = t.name;
    $('modalTransformerStatus').textContent = t.status;
    $('modalTransformerStatus').className = `status-badge ${t.status}`;
    $('gaugeValTemp').textContent = `${t.temp}°C`;
    $('gaugeValLoad').textContent = `${t.load}%`;
    $('gaugeValOil').textContent = `${t.oil}%`;
    $('gaugeValVoltage').textContent = `${t.voltage}%`;
    $('modalTLocation').textContent = t.location;
    $('modalTCapacity').textContent = t.capacity;
    $('modalTVoltage').textContent = t.voltageRating;
    $('modalTMaintenance').textContent = t.lastMaintenance;
    $('modalTUptime').textContent = t.uptime;
    $('modalTCooling').textContent = t.cooling;
    drawGauge('gaugeTemp', t.temp, 120, '#ffa502', '#ff6348');
    drawGauge('gaugeLoad', t.load, 100, '#00d4ff', '#7b2ff7');
    drawGauge('gaugeOil', t.oil, 100, '#2ed573', '#17c0eb');
    drawGauge('gaugeVoltage', t.voltage, 100, '#1e90ff', '#00d4ff');
    const tc = $('transformerTempChart');
    if (tc) {
        const ctx = tc.getContext('2d'), w = tc.width, h = tc.height;
        ctx.clearRect(0, 0, w, h); drawGrid(ctx, w, h, 40, 4, 6);
        drawLine(ctx, generateData(48, t.temp - 15, t.temp + 10), 'rgb(255, 165, 2)', w, h, 40, true);
    }
    $('transformerModal').classList.add('active');
};

$('closeTransformerModal')?.addEventListener('click', () => $('transformerModal').classList.remove('active'));
$('transformerModal')?.addEventListener('click', e => { if (e.target === $('transformerModal')) $('transformerModal').classList.remove('active'); });

// ---- ENERGY PAGE ----
let energyRendered = false;
function renderEnergyPage() {
    energyRendered = true;
    const rp = $('realtimePowerChart');
    if (rp) {
        const ctx = rp.getContext('2d'), w = rp.width, h = rp.height;
        ctx.clearRect(0, 0, w, h); drawGrid(ctx, w, h, 40, 5, 8);
        drawLine(ctx, generateData(60, 2800, 3400), 'rgb(0, 212, 255)', w, h, 40, true);
        drawLine(ctx, generateData(60, 2400, 3000), 'rgb(123, 47, 247)', w, h, 40, true);
        drawLabels(ctx, w, h, 40, ['00:00', '03:00', '06:00', '09:00', '12:00', '15:00', '18:00', '21:00', '24:00']);
    }
    const es = $('energySourcesChart');
    if (es) {
        const ctx = es.getContext('2d');
        ctx.clearRect(0, 0, es.width, es.height);
        drawDonut(ctx, 150, 150, 110, [32, 24, 18, 16, 10], ['#ffd32a', '#17c0eb', '#1e90ff', '#ff6348', '#7b2ff7']);
    }
    const pd = $('peakDemandChart');
    if (pd) {
        const ctx = pd.getContext('2d'), w = pd.width, h = pd.height;
        ctx.clearRect(0, 0, w, h); drawGrid(ctx, w, h, 40, 4, 6);
        const data = generateData(12, 2000, 3200);
        const pad = 40, barW = (w - pad * 2) / data.length * 0.6;
        const max = Math.max(...data) * 1.1;
        data.forEach((v, i) => {
            const x = pad + i * ((w - pad * 2) / data.length) + barW * 0.3;
            const bh = (v / max) * (h - pad * 2);
            const grad = ctx.createLinearGradient(x, h - pad - bh, x, h - pad);
            grad.addColorStop(0, '#00d4ff'); grad.addColorStop(1, '#7b2ff740');
            ctx.fillStyle = grad; ctx.beginPath();
            ctx.roundRect(x, h - pad - bh, barW, bh, [4, 4, 0, 0]); ctx.fill();
        });
    }
    const vs = $('voltageStabilityChart');
    if (vs) {
        const ctx = vs.getContext('2d'), w = vs.width, h = vs.height;
        ctx.clearRect(0, 0, w, h); drawGrid(ctx, w, h, 40, 4, 6);
        drawLine(ctx, generateData(30, 0.92, 1.05), 'rgb(46, 213, 115)', w, h, 40, true);
    }
    const fc = $('frequencyChart');
    if (fc) {
        const ctx = fc.getContext('2d'), w = fc.width, h = fc.height;
        ctx.clearRect(0, 0, w, h); drawGrid(ctx, w, h, 40, 4, 6);
        drawLine(ctx, generateData(60, 49.8, 50.2), 'rgb(30, 144, 255)', w, h, 40, true);
        const pad = 40, yRef = pad + (0.5) * (h - pad * 2);
        ctx.setLineDash([5, 5]); ctx.strokeStyle = 'rgba(255,71,87,0.5)'; ctx.lineWidth = 1;
        ctx.beginPath(); ctx.moveTo(pad, yRef); ctx.lineTo(w - pad, yRef); ctx.stroke();
        ctx.setLineDash([]);
        ctx.font = '10px JetBrains Mono'; ctx.fillStyle = '#ff4757'; ctx.fillText('50.0 Hz', w - pad + 5, yRef + 4);
    }
}

// ---- WIRE BREAKAGE PAGE ----
function renderWireFaultMap() {
    const canvas = $('wireFaultMap'); if (!canvas) return;
    const ctx = canvas.getContext('2d'), w = canvas.width, h = canvas.height;
    ctx.clearRect(0, 0, w, h);
    ctx.strokeStyle = 'rgba(0, 212, 255, 0.04)'; ctx.lineWidth = 1;
    for (let i = 0; i <= 20; i++) {
        ctx.beginPath(); ctx.moveTo(i * (w / 20), 0); ctx.lineTo(i * (w / 20), h); ctx.stroke();
        if (i <= 10) { ctx.beginPath(); ctx.moveTo(0, i * (h / 10)); ctx.lineTo(w, i * (h / 10)); ctx.stroke(); }
    }
    const segments = [];
    for (let i = 0; i < 30; i++) {
        const sr = Math.random();
        const status = sr > 0.1 ? (sr > 0.2 ? 'healthy' : 'degraded') : 'broken';
        segments.push({ x1: rand(40, w - 40), y1: rand(40, h - 40), x2: rand(40, w - 40), y2: rand(40, h - 40), status });
    }
    segments.forEach(s => {
        const col = s.status === 'healthy' ? '#2ed573' : s.status === 'degraded' ? '#ffa502' : '#ff4757';
        const r = parseInt(col.slice(1, 3), 16), g = parseInt(col.slice(3, 5), 16), b = parseInt(col.slice(5, 7), 16);
        ctx.beginPath(); ctx.moveTo(s.x1, s.y1); ctx.lineTo(s.x2, s.y2);
        ctx.strokeStyle = `rgba(${r},${g},${b},0.6)`; ctx.lineWidth = s.status === 'broken' ? 3 : 2;
        if (s.status === 'broken') { ctx.setLineDash([8, 6]); } else { ctx.setLineDash([]); }
        ctx.stroke(); ctx.setLineDash([]);
        [{ x: s.x1, y: s.y1 }, { x: s.x2, y: s.y2 }].forEach(p => {
            ctx.beginPath(); ctx.arc(p.x, p.y, 4, 0, Math.PI * 2);
            ctx.fillStyle = col; ctx.fill();
        });
        if (s.status === 'broken') {
            const mx = (s.x1 + s.x2) / 2, my = (s.y1 + s.y2) / 2;
            ctx.beginPath(); ctx.arc(mx, my, 12, 0, Math.PI * 2);
            ctx.fillStyle = 'rgba(255,71,87,0.2)'; ctx.fill();
            ctx.font = 'bold 14px Inter'; ctx.fillStyle = '#ff4757'; ctx.fillText('⚡', mx - 7, my + 5);
        }
    });
    renderDetectionTimeline();
    const ws = $('wireStressChart');
    if (ws) {
        const ctx2 = ws.getContext('2d'), w2 = ws.width, h2 = ws.height;
        ctx2.clearRect(0, 0, w2, h2); drawGrid(ctx2, w2, h2, 40, 4, 8);
        drawLine(ctx2, generateData(48, 20, 90), 'rgb(255, 71, 87)', w2, h2, 40, true);
        drawLine(ctx2, generateData(48, 10, 60), 'rgb(255, 165, 2)', w2, h2, 40, true);
        drawLine(ctx2, generateData(48, 5, 40), 'rgb(46, 213, 115)', w2, h2, 40, false);
    }
    const ft = $('faultTypeChart');
    if (ft) {
        const ctx2 = ft.getContext('2d');
        ctx2.clearRect(0, 0, ft.width, ft.height);
        drawDonut(ctx2, 150, 150, 110, [35, 28, 22, 15], ['#ff4757', '#ffa502', '#2ed573', '#1e90ff']);
    }
}

function renderDetectionTimeline() {
    const events = [
        { type: 'fault', title: 'Wire Break - Line L-247', desc: 'Zone B, Sector 7', time: '11:32 AM' },
        { type: 'degraded', title: 'Insulation Degradation - L-089', desc: 'Zone A, Sector 3', time: '11:15 AM' },
        { type: 'restored', title: 'Line L-156 Restored', desc: 'Repair completed', time: '10:48 AM' },
        { type: 'fault', title: 'High Impedance Fault - L-312', desc: 'Zone D, Sector 1', time: '10:22 AM' },
        { type: 'degraded', title: 'Sag Detection - L-078', desc: 'Zone C, Sector 5', time: '09:55 AM' },
        { type: 'restored', title: 'Line L-201 Restored', desc: 'Auto-recloser successful', time: '09:30 AM' },
        { type: 'fault', title: 'Phase-to-Ground Fault - L-445', desc: 'Zone A, Sector 8', time: '09:10 AM' },
        { type: 'degraded', title: 'Corona Discharge - L-167', desc: 'Zone B, Sector 2', time: '08:45 AM' },
    ];
    const icons = { fault: '⚡', degraded: '⚠', restored: '✓' };
    $('detectionTimeline').innerHTML = events.map((e, i) => `
        <div class="detection-event ${e.type}" onclick="handleDetectionClick(${i})" style="cursor:pointer">
            <div class="detection-icon">${icons[e.type]}</div>
            <div class="detection-info"><div class="detection-title">${e.title}</div><div class="detection-desc">${e.desc}</div></div>
            <div class="detection-time">${e.time}</div>
        </div>
    `).join('');
}

window.handleDetectionClick = function(index) {
    const events = [
        { type: 'fault', title: 'Wire Break - Line L-247', desc: 'Zone B, Sector 7 - Physical wire breakage detected by impedance monitoring', time: '11:32 AM', source: 'L-247' },
        { type: 'degraded', title: 'Insulation Degradation - L-089', desc: 'Zone A, Sector 3 - Insulation resistance below threshold', time: '11:15 AM', source: 'L-089' },
        { type: 'restored', title: 'Line L-156 Restored', desc: 'Repair completed - Full service restored', time: '10:48 AM', source: 'L-156' },
        { type: 'fault', title: 'High Impedance Fault - L-312', desc: 'Zone D, Sector 1 - Abnormal impedance readings', time: '10:22 AM', source: 'L-312' },
        { type: 'degraded', title: 'Sag Detection - L-078', desc: 'Zone C, Sector 5 - Wire sag exceeds safe limits', time: '09:55 AM', source: 'L-078' },
        { type: 'restored', title: 'Line L-201 Restored', desc: 'Auto-recloser successful - Line operational', time: '09:30 AM', source: 'L-201' },
        { type: 'fault', title: 'Phase-to-Ground Fault - L-445', desc: 'Zone A, Sector 8 - Ground fault detected', time: '09:10 AM', source: 'L-445' },
        { type: 'degraded', title: 'Corona Discharge - L-167', desc: 'Zone B, Sector 2 - High voltage corona detected', time: '08:45 AM', source: 'L-167' },
    ];
    const e = events[index];
    const severityMap = { fault: 'critical', degraded: 'warning', restored: 'info' };
    openAlertDetailModal({
        severity: severityMap[e.type], id: `WRD-${String(index + 1).padStart(3, '0')}`,
        desc: e.desc, source: e.source, time: e.time, status: e.type === 'restored' ? 'resolved' : 'active'
    });
};

// ---- ANALYTICS PAGE ----
let analyticsRendered = false;
function renderAnalytics() {
    analyticsRendered = true;
    renderAnalyticsTrend('generation');
    drawGauge('healthScoreGauge', 94, 100, '#00d4ff', '#2ed573');
    const uc = $('uptimeChart');
    if (uc) {
        const ctx = uc.getContext('2d'), w = uc.width, h = uc.height;
        ctx.clearRect(0, 0, w, h); drawGrid(ctx, w, h, 40, 4, 6);
        const data = [99.2, 99.5, 99.1, 99.8, 99.6, 99.9, 99.3];
        const pad = 40, barW = (w - pad * 2) / data.length * 0.6;
        data.forEach((v, i) => {
            const x = pad + i * ((w - pad * 2) / data.length) + barW * 0.3;
            const bh = ((v - 98) / 2) * (h - pad * 2);
            const grad = ctx.createLinearGradient(x, h - pad - bh, x, h - pad);
            grad.addColorStop(0, '#2ed573'); grad.addColorStop(1, '#2ed57340');
            ctx.fillStyle = grad; ctx.beginPath(); ctx.roundRect(x, h - pad - bh, barW, bh, [4, 4, 0, 0]); ctx.fill();
        });
    }
    const cc = $('costChart');
    if (cc) {
        const ctx = cc.getContext('2d'), w = cc.width, h = cc.height;
        ctx.clearRect(0, 0, w, h); drawGrid(ctx, w, h, 40, 4, 6);
        drawLine(ctx, generateData(12, 1.2, 2.8), 'rgb(255, 165, 2)', w, h, 40, true);
    }
    const cb = $('carbonChart');
    if (cb) {
        const ctx = cb.getContext('2d'), w = cb.width, h = cb.height;
        ctx.clearRect(0, 0, w, h); drawGrid(ctx, w, h, 40, 4, 6);
        drawLine(ctx, generateData(12, 400, 800).sort((a, b) => b - a), 'rgb(46, 213, 115)', w, h, 40, true);
    }
    initAnalyticsButtons();
}

function renderAnalyticsTrend(type) {
    const mt = $('monthlyTrendChart');
    if (!mt) return;
    const ctx = mt.getContext('2d'), w = mt.width, h = mt.height;
    ctx.clearRect(0, 0, w, h); drawGrid(ctx, w, h, 40, 5, 11);
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    if (type === 'generation') {
        drawLine(ctx, generateData(12, 2800, 3600), 'rgb(0, 212, 255)', w, h, 40, true);
        drawLine(ctx, generateData(12, 2400, 3100), 'rgb(123, 47, 247)', w, h, 40, true);
    } else if (type === 'consumption') {
        drawLine(ctx, generateData(12, 2200, 3200), 'rgb(123, 47, 247)', w, h, 40, true);
        drawLine(ctx, generateData(12, 1800, 2800), 'rgb(255, 165, 2)', w, h, 40, true);
    } else {
        drawLine(ctx, generateData(12, 93, 99), 'rgb(46, 213, 115)', w, h, 40, true);
    }
    drawLabels(ctx, w, h, 40, months);
}

function initAnalyticsButtons() {
    const btns = document.querySelectorAll('#page-analytics .chart-controls .chart-btn');
    btns.forEach(btn => {
        btn.addEventListener('click', () => {
            btns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            const type = btn.textContent.toLowerCase();
            renderAnalyticsTrend(type);
            showToast(`Showing ${btn.textContent} trend data`, 'info');
        });
    });
}

// ---- ALERTS PAGE ----
let alertsRendered = false;
function renderAlertsTable() {
    alertsRendered = true;
    $('alertsTableBody').innerHTML = alertsData.map((a, i) => `
        <tr data-index="${i}">
            <td><span class="severity-indicator ${a.severity}">● ${a.severity}</span></td>
            <td style="font-family:'JetBrains Mono';font-size:12px;color:var(--text-primary)">${a.id}</td>
            <td style="color:var(--text-primary)">${a.desc}</td>
            <td style="font-family:'JetBrains Mono';font-size:12px">${a.source}</td>
            <td style="font-family:'JetBrains Mono';font-size:12px">${a.time}</td>
            <td><span class="alert-status ${a.status}">${a.status}</span></td>
            <td><button class="action-btn" onclick="handleAlertViewClick(${i})">View</button></td>
        </tr>
    `).join('');

    // Filter buttons
    document.querySelectorAll('.filter-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            const filter = btn.dataset.filter;
            document.querySelectorAll('#alertsTableBody tr').forEach(row => {
                if (filter === 'all') {
                    row.style.display = '';
                } else {
                    const severity = row.querySelector('.severity-indicator')?.textContent.toLowerCase() || '';
                    row.style.display = severity.includes(filter) ? '' : 'none';
                }
            });
            const visible = document.querySelectorAll('#alertsTableBody tr[style=""], #alertsTableBody tr:not([style])').length;
            showToast(`Showing ${filter === 'all' ? 'all' : filter} alerts (${visible})`, 'info');
        });
    });
}

window.handleAlertViewClick = function(index) {
    openAlertDetailModal(alertsData[index]);
};

// ---- COST ESTIMATION PAGE ----
let costEstimationRendered = false;

// Tariff slab data
const tariffSlabs = [
    { slab: 'Slab 1', min: 0, max: 100, rate: 4.50, label: '0 – 100' },
    { slab: 'Slab 2', min: 100, max: 300, rate: 6.20, label: '101 – 300' },
    { slab: 'Slab 3', min: 300, max: 600, rate: 8.50, label: '301 – 600' },
    { slab: 'Slab 4', min: 600, max: 1000, rate: 10.80, label: '601 – 1,000' },
    { slab: 'Slab 5', min: 1000, max: Infinity, rate: 12.50, label: '1,001+' },
];

// Monthly consumption data by sector (in MWh, simulating a full grid system)
const sectorData = [
    { name: 'Residential', color: '#00d4ff', percentage: 38, peakRatio: 0.35 },
    { name: 'Commercial', color: '#7b2ff7', percentage: 27, peakRatio: 0.45 },
    { name: 'Industrial', color: '#ffa502', percentage: 25, peakRatio: 0.55 },
    { name: 'Public', color: '#2ed573', percentage: 10, peakRatio: 0.25 },
];

// Generate monthly cost data (12 months)
function generateMonthlyCostData() {
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const data = [];
    // Base total consumption ~ 2847 MW => monthly kWh
    const baseMonthlyMWh = 2847;
    for (let i = 0; i < 12; i++) {
        // Seasonal variation: higher in summer (Jun-Aug) and winter (Dec-Feb)
        let seasonFactor = 1.0;
        if (i >= 5 && i <= 7) seasonFactor = 1.15;  // Summer
        else if (i === 11 || i <= 1) seasonFactor = 1.10;  // Winter
        else if (i >= 3 && i <= 4) seasonFactor = 0.90;  // Spring
        else seasonFactor = 0.95;  // Fall
        
        const totalMWh = baseMonthlyMWh * seasonFactor * rand(0.95, 1.05);
        const totalKWh = totalMWh * 1000; // Convert to kWh for billing
        
        const sectors = sectorData.map(s => {
            const sectorKWh = totalKWh * (s.percentage / 100) * rand(0.92, 1.08);
            const peakKWh = sectorKWh * s.peakRatio;
            const offPeakKWh = sectorKWh - peakKWh;
            return {
                name: s.name,
                color: s.color,
                kWh: sectorKWh,
                peakKWh,
                offPeakKWh,
            };
        });
        
        data.push({ month: months[i], totalKWh, sectors });
    }
    return data;
}

function calculateSlabCost(totalKWh) {
    let remaining = totalKWh;
    let totalCost = 0;
    const slabBreakdown = [];
    
    for (const slab of tariffSlabs) {
        const slabRange = slab.max === Infinity ? remaining : Math.min(slab.max - slab.min, remaining);
        if (slabRange <= 0) {
            slabBreakdown.push({ ...slab, usage: 0, cost: 0, active: false });
            continue;
        }
        const usage = Math.min(slabRange, remaining);
        const cost = usage * slab.rate;
        totalCost += cost;
        remaining -= usage;
        slabBreakdown.push({ ...slab, usage, cost, active: true });
    }
    
    return { totalCost, slabBreakdown };
}

function renderCostEstimation() {
    costEstimationRendered = true;
    
    const monthlyData = generateMonthlyCostData();
    const currentMonth = monthlyData[2]; // March (current)
    const lastMonth = monthlyData[1]; // February
    
    // Calculate costs
    const peakRate = 11.50; // ₹/kWh peak rate
    const offPeakRate = 6.80; // ₹/kWh off-peak rate
    const demandCharge = 450.00; // ₹/kW
    const fuelSurcharge = 1.25; // ₹/kWh
    const taxRate = 0.12; // 12%
    
    // Calculate current month total cost
    let totalEnergyCost = 0;
    let totalPeakCost = 0;
    let totalOffPeakCost = 0;
    const sectorCosts = [];
    
    currentMonth.sectors.forEach(s => {
        const peakCost = s.peakKWh * peakRate;
        const offPeakCost = s.offPeakKWh * offPeakRate;
        const sectorCost = peakCost + offPeakCost;
        totalEnergyCost += sectorCost;
        totalPeakCost += peakCost;
        totalOffPeakCost += offPeakCost;
        sectorCosts.push({
            ...s,
            peakCost,
            offPeakCost,
            totalCost: sectorCost
        });
    });
    
    const fuelSurchargeTotal = currentMonth.totalKWh * fuelSurcharge;
    const demandChargeTotal = demandCharge * (currentMonth.totalKWh / 1000 / 720) * 1000; // Approximate peak demand
    const subtotal = totalEnergyCost + fuelSurchargeTotal + demandChargeTotal;
    const taxes = subtotal * taxRate;
    const grandTotal = subtotal + taxes;
    const dailyAvg = grandTotal / 31; // March has 31 days
    
    // Calculate projected next month
    const projectedTotal = grandTotal * rand(0.96, 1.04);
    
    // Update KPI cards with animated counting
    animateValue('costTotalBill', 0, grandTotal, 1500, '₹', true);
    animateValue('costDailyAvg', 0, dailyAvg, 1200, '₹', true);
    animateValue('costPeakCharges', 0, totalPeakCost, 1300, '₹', true);
    animateValue('costProjected', 0, projectedTotal, 1400, '₹', true);
    
    // Render cost trend chart
    renderCostTrendChart(monthlyData, 'total');
    
    // Render sector donut chart
    renderCostSectorChart(sectorCosts);
    
    // Render tariff table
    const { slabBreakdown } = calculateSlabCost(currentMonth.totalKWh / 1000); // Scale down for display
    renderTariffTable(slabBreakdown);
    
    // Render bill summary
    renderBillSummary(totalEnergyCost, totalPeakCost, totalOffPeakCost, fuelSurchargeTotal, demandChargeTotal, taxes, grandTotal);
    
    // Render cost breakdown table
    renderCostBreakdownTable(sectorCosts, grandTotal);
    
    // Initialize interactive buttons
    initCostEstimationButtons(monthlyData);
}

function animateValue(elementId, start, end, duration, prefix = '', format = false) {
    const el = $(elementId);
    if (!el) return;
    const startTime = performance.now();
    function update(currentTime) {
        const elapsed = currentTime - startTime;
        const progress = Math.min(elapsed / duration, 1);
        // Ease out cubic
        const eased = 1 - Math.pow(1 - progress, 3);
        const current = start + (end - start) * eased;
        if (format) {
            el.textContent = prefix + current.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 0 });
        } else {
            el.textContent = prefix + Math.round(current);
        }
        if (progress < 1) requestAnimationFrame(update);
    }
    requestAnimationFrame(update);
}

function renderCostTrendChart(monthlyData, viewType) {
    const canvas = $('costTrendChart');
    if (!canvas) return;
    const ctx = canvas.getContext('2d'), w = canvas.width, h = canvas.height;
    ctx.clearRect(0, 0, w, h);
    drawGrid(ctx, w, h, 40, 5, 11);
    
    const peakRate = 0.14, offPeakRate = 0.07;
    
    if (viewType === 'total') {
        const totalCosts = monthlyData.map(m => {
            let cost = 0;
            m.sectors.forEach(s => cost += s.peakKWh * peakRate + s.offPeakKWh * offPeakRate);
            return cost;
        });
        const peakCosts = monthlyData.map(m => {
            let cost = 0;
            m.sectors.forEach(s => cost += s.peakKWh * peakRate);
            return cost;
        });
        const offPeakCosts = monthlyData.map(m => {
            let cost = 0;
            m.sectors.forEach(s => cost += s.offPeakKWh * offPeakRate);
            return cost;
        });
        drawLine(ctx, totalCosts, 'rgb(0, 212, 255)', w, h, 40, true, 3);
        drawLine(ctx, offPeakCosts, 'rgb(46, 213, 115)', w, h, 40, true);
        drawLine(ctx, peakCosts, 'rgb(255, 71, 87)', w, h, 40, false);
    } else if (viewType === 'sector') {
        const colors = ['rgb(0, 212, 255)', 'rgb(123, 47, 247)', 'rgb(255, 165, 2)', 'rgb(46, 213, 115)'];
        sectorData.forEach((s, si) => {
            const sectorCosts = monthlyData.map(m => {
                const sec = m.sectors[si];
                return sec.peakKWh * peakRate + sec.offPeakKWh * offPeakRate;
            });
            drawLine(ctx, sectorCosts, colors[si], w, h, 40, si === 0, 2);
        });
    } else {
        // By tariff view - show slab costs
        const slabCosts = monthlyData.map(m => {
            const { totalCost } = calculateSlabCost(m.totalKWh / 1000);
            return totalCost;
        });
        const demandCosts = monthlyData.map(m => m.totalKWh / 1000 / 720 * 1000 * 12.5);
        drawLine(ctx, slabCosts, 'rgb(0, 212, 255)', w, h, 40, true, 3);
        drawLine(ctx, demandCosts, 'rgb(255, 165, 2)', w, h, 40, true);
    }
    
    const months = monthlyData.map(m => m.month);
    drawLabels(ctx, w, h, 40, months);
}

function renderCostSectorChart(sectorCosts) {
    const canvas = $('costSectorChart');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    const data = sectorCosts.map(s => s.totalCost);
    const colors = sectorCosts.map(s => s.color);
    drawDonut(ctx, 150, 150, 110, data, colors);
    
    // Draw center text
    const total = data.reduce((a, b) => a + b, 0);
    ctx.textAlign = 'center';
    ctx.font = 'bold 20px JetBrains Mono';
    ctx.fillStyle = '#f1f5f9';
    ctx.fillText('₹' + (total / 1000).toFixed(0) + 'K', 150, 148);
    ctx.font = '11px Inter';
    ctx.fillStyle = '#94a3b8';
    ctx.fillText('Total Cost', 150, 166);
    ctx.textAlign = 'start';
    
    // Update sector stats
    const statsEl = $('costSectorStats');
    statsEl.innerHTML = sectorCosts.map(s => {
        const pct = ((s.totalCost / total) * 100).toFixed(1);
        return `<div class="dist-stat">
            <span class="dist-dot" style="background:${s.color}"></span>${s.name}
            <strong>₹${(s.totalCost / 1000).toFixed(1)}K (${pct}%)</strong>
        </div>`;
    }).join('');
}

function renderTariffTable(slabBreakdown) {
    const tbody = $('tariffTableBody');
    tbody.innerHTML = slabBreakdown.map(s => `
        <tr class="${s.active ? 'slab-active' : 'slab-inactive'}">
            <td style="font-weight:600;color:var(--text-primary)">${s.slab}</td>
            <td style="font-family:'JetBrains Mono';font-size:12px;color:var(--text-primary)">${s.label} kWh</td>
            <td>
                <span class="tariff-rate-badge">₹${s.rate.toFixed(2)}</span>
            </td>
            <td style="font-family:'JetBrains Mono';font-size:12px;color:var(--text-primary)">${s.usage > 0 ? s.usage.toLocaleString('en-US', {maximumFractionDigits: 0}) : '—'}</td>
            <td style="font-family:'JetBrains Mono';font-size:12px;font-weight:600;color:${s.cost > 0 ? 'var(--accent-primary)' : 'var(--text-muted)'}">
                ${s.cost > 0 ? '₹' + s.cost.toLocaleString('en-US', {minimumFractionDigits: 2, maximumFractionDigits: 2}) : '—'}
            </td>
            <td>
                <span class="slab-status ${s.active ? 'active' : 'unused'}">${s.active ? 'Applied' : 'Not Reached'}</span>
            </td>
        </tr>
    `).join('');
}

function renderBillSummary(energyCost, peakCost, offPeakCost, fuelSurcharge, demandCharge, taxes, grandTotal) {
    const el = $('billSummary');
    el.innerHTML = `
        <div class="bill-header-info">
            <div class="bill-period">
                <span class="bill-period-label">Billing Period</span>
                <span class="bill-period-value">Mar 1 – Mar 31, 2026</span>
            </div>
            <div class="bill-due">
                <span class="bill-period-label">Due Date</span>
                <span class="bill-period-value" style="color:var(--accent-warning)">Apr 15, 2026</span>
            </div>
        </div>
        <div class="bill-line-items">
            <div class="bill-line">
                <span>Peak Energy Charges</span>
                <span class="bill-amt">₹${peakCost.toLocaleString('en-US', {minimumFractionDigits: 2, maximumFractionDigits: 2})}</span>
            </div>
            <div class="bill-line">
                <span>Off-Peak Energy Charges</span>
                <span class="bill-amt">₹${offPeakCost.toLocaleString('en-US', {minimumFractionDigits: 2, maximumFractionDigits: 2})}</span>
            </div>
            <div class="bill-line">
                <span>Demand Charges</span>
                <span class="bill-amt">₹${demandCharge.toLocaleString('en-US', {minimumFractionDigits: 2, maximumFractionDigits: 2})}</span>
            </div>
            <div class="bill-line">
                <span>Fuel Surcharge</span>
                <span class="bill-amt">₹${fuelSurcharge.toLocaleString('en-US', {minimumFractionDigits: 2, maximumFractionDigits: 2})}</span>
            </div>
            <div class="bill-line">
                <span>Taxes & Fees (12%)</span>
                <span class="bill-amt">₹${taxes.toLocaleString('en-US', {minimumFractionDigits: 2, maximumFractionDigits: 2})}</span>
            </div>
            <div class="bill-divider"></div>
            <div class="bill-line total">
                <span>Total Amount Due</span>
                <span class="bill-total">₹${grandTotal.toLocaleString('en-US', {minimumFractionDigits: 2, maximumFractionDigits: 2})}</span>
            </div>
        </div>
        <button class="bill-download-btn" onclick="handleDownloadBill()">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="16" height="16"><path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4M7 10l5 5 5-5M12 15V3"/></svg>
            Download Invoice
        </button>
    `;
}

function renderCostBreakdownTable(sectorCosts, grandTotal) {
    const tbody = $('costBreakdownBody');
    tbody.innerHTML = sectorCosts.map(s => {
        const pct = ((s.totalCost / grandTotal) * 100).toFixed(1);
        const avgRate = s.totalCost / s.kWh;
        return `
        <tr>
            <td>
                <div style="display:flex;align-items:center;gap:8px">
                    <span class="dist-dot" style="background:${s.color}"></span>
                    <span style="color:var(--text-primary);font-weight:600">${s.name}</span>
                </div>
            </td>
            <td style="font-family:'JetBrains Mono';font-size:12px;color:var(--text-primary)">${(s.kWh / 1000).toLocaleString('en-US', {minimumFractionDigits: 1, maximumFractionDigits: 1})} MWh</td>
            <td style="font-family:'JetBrains Mono';font-size:12px;color:var(--accent-danger)">${(s.peakKWh / 1000).toLocaleString('en-US', {minimumFractionDigits: 1, maximumFractionDigits: 1})} MWh</td>
            <td style="font-family:'JetBrains Mono';font-size:12px;color:var(--accent-tertiary)">${(s.offPeakKWh / 1000).toLocaleString('en-US', {minimumFractionDigits: 1, maximumFractionDigits: 1})} MWh</td>
            <td>
                <span class="tariff-rate-badge">₹${avgRate.toFixed(3)}/kWh</span>
            </td>
            <td style="font-family:'JetBrains Mono';font-size:13px;font-weight:700;color:var(--accent-primary)">₹${(s.totalCost).toLocaleString('en-US', {minimumFractionDigits: 0, maximumFractionDigits: 0})}</td>
            <td>
                <div class="cost-pct-bar-container">
                    <div class="cost-pct-bar" style="width:${pct}%;background:${s.color}"></div>
                    <span class="cost-pct-label">${pct}%</span>
                </div>
            </td>
        </tr>`;
    }).join('');
    
    // Add total row
    const totalKWh = sectorCosts.reduce((a, s) => a + s.kWh, 0);
    const totalPeakKWh = sectorCosts.reduce((a, s) => a + s.peakKWh, 0);
    const totalOffPeakKWh = sectorCosts.reduce((a, s) => a + s.offPeakKWh, 0);
    const totalCost = sectorCosts.reduce((a, s) => a + s.totalCost, 0);
    tbody.innerHTML += `
    <tr style="background:rgba(0,212,255,0.05);font-weight:700">
        <td style="color:var(--text-primary)">Total</td>
        <td style="font-family:'JetBrains Mono';font-size:12px;color:var(--text-primary)">${(totalKWh / 1000).toLocaleString('en-US', {minimumFractionDigits: 1, maximumFractionDigits: 1})} MWh</td>
        <td style="font-family:'JetBrains Mono';font-size:12px;color:var(--accent-danger)">${(totalPeakKWh / 1000).toLocaleString('en-US', {minimumFractionDigits: 1, maximumFractionDigits: 1})} MWh</td>
        <td style="font-family:'JetBrains Mono';font-size:12px;color:var(--accent-tertiary)">${(totalOffPeakKWh / 1000).toLocaleString('en-US', {minimumFractionDigits: 1, maximumFractionDigits: 1})} MWh</td>
        <td><span class="tariff-rate-badge">Blended</span></td>
        <td style="font-family:'JetBrains Mono';font-size:13px;font-weight:800;color:var(--accent-primary)">₹${totalCost.toLocaleString('en-US', {minimumFractionDigits: 0, maximumFractionDigits: 0})}</td>
        <td><span style="color:var(--text-primary);font-size:13px">100%</span></td>
    </tr>`;
}

function initCostEstimationButtons(monthlyData) {
    // Cost trend view buttons
    const trendBtns = document.querySelectorAll('[data-cost-view]');
    trendBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            trendBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            renderCostTrendChart(monthlyData, btn.dataset.costView);
            showToast(`Showing ${btn.textContent} cost view`, 'info');
        });
    });
    
    // Month buttons for breakdown table
    const monthBtns = document.querySelectorAll('[data-cost-month]');
    monthBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            monthBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            showToast(`Showing ${btn.textContent.toLowerCase()} cost breakdown`, 'info');
        });
    });
    
    // Edit tariff button
    $('editTariffBtn')?.addEventListener('click', () => {
        showToast('Tariff rate editor coming soon. Contact admin to modify rates.', 'warning');
    });
}

window.handleDownloadBill = function() {
    showToast('Invoice PDF generated and downloading...', 'success');
};

// ---- SMART METERS PAGE ----
let smartMetersRendered = false;
let metersData = [];

function generateSmartMetersData() {
    const sectors = ['Residential', 'Commercial', 'Industrial'];
    const statuses = ['Online', 'Online', 'Online', 'Warning', 'Offline'];
    const meters = [];
    
    for (let i = 1; i <= 24; i++) {
        const sector = sectors[Math.floor(Math.random() * sectors.length)];
        const status = i % 8 === 0 ? 'Offline' : (i % 5 === 0 ? 'Warning' : 'Online');
        const id = `SM-${i.toString().padStart(3, '0')}`;
        
        // Random usage data
        const voltage = 220 + rand(-5, 5);
        const current = sector === 'Industrial' ? rand(5, 50) : (sector === 'Commercial' ? rand(2, 20) : rand(0.5, 8));
        const powerFactor = 0.85 + rand(0, 0.14);
        const demand = (voltage * current * powerFactor) / 1000;
        
        meters.push({
            id,
            customer: `Customer ${id}`,
            address: `${randInt(100, 999)} Electra Lane`,
            sector,
            status,
            voltage,
            current,
            powerFactor,
            demand,
            dailyProfile: Array.from({length: 24}, () => rand(0.2, 5))
        });
    }
    return meters;
}

function renderSmartMeters() {
    smartMetersRendered = true;
    metersData = generateSmartMetersData();
    
    updateMeterKPIs();
    renderMetersGrid(metersData);
    initMeterFilters();
    initMeterSearch();
}

function updateMeterKPIs() {
    const active = metersData.filter(m => m.status !== 'Offline').length;
    const offline = metersData.filter(m => m.status === 'Offline').length;
    const anomalies = metersData.filter(m => m.status === 'Warning').length;
    const totalDemand = metersData.reduce((sum, m) => sum + m.demand, 0);
    
    animateValue('metersActive', 0, active, 1000);
    animateValue('metersDemand', 0, totalDemand, 1000, '', true);
    animateValue('metersAnomalies', 0, anomalies, 1000);
    animateValue('metersOffline', 0, offline, 1000);
}

function renderMetersGrid(meters) {
    const grid = $('smartMetersGrid');
    if (!grid) return;
    
    grid.innerHTML = meters.map((m, index) => `
        <div class="transformer-card ${m.status.toLowerCase()}" onclick="openMeterDetail(${index})">
            <div class="transformer-card-header">
                <div style="display:flex;align-items:center;gap:10px">
                    <div class="meter-icon" style="color:var(--accent-primary)">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="20" height="20">
                            <path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/>
                        </svg>
                    </div>
                    <div>
                        <h3 style="margin:0;font-size:16px">${m.id}</h3>
                        <span style="font-size:12px;color:var(--text-muted)">${m.customer}</span>
                    </div>
                </div>
                <span class="status-badge ${m.status.toLowerCase()}">${m.status}</span>
            </div>
            <div class="transformer-stats">
                <div class="stat">
                    <span class="label">Usage</span>
                    <span class="value">${m.demand.toFixed(2)} kW</span>
                </div>
                <div class="stat">
                    <span class="label">Est. Cost</span>
                    <span class="value" style="color:var(--accent-primary);font-weight:700">₹${(m.demand * 6.5 * 24).toFixed(0)}/day</span>
                </div>
            </div>
            <div class="health-bar-container" style="margin-top:12px">
                <div class="health-bar" style="width: ${m.status === 'Online' ? '100%' : (m.status === 'Warning' ? '60%' : '10%')}; background: ${m.status === 'Online' ? 'var(--accent-tertiary)' : (m.status === 'Warning' ? 'var(--accent-warning)' : 'var(--accent-danger)')}"></div>
            </div>
        </div>
    `).join('');
}

function initMeterFilters() {
    const filterBtns = document.querySelectorAll('[data-meter-filter]');
    filterBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            filterBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            const filter = btn.dataset.meterFilter;
            const filtered = filter === 'all' ? metersData : metersData.filter(m => m.sector.toLowerCase() === filter);
            renderMetersGrid(filtered);
        });
    });
}

function initMeterSearch() {
    $('meterSearchInput')?.addEventListener('input', (e) => {
        const query = e.target.value.toLowerCase();
        const filtered = metersData.filter(m => 
            m.id.toLowerCase().includes(query) || 
            m.customer.toLowerCase().includes(query) || 
            m.address.toLowerCase().includes(query)
        );
        renderMetersGrid(filtered);
    });
}

function openMeterDetail(index) {
    const m = metersData[index];
    const modal = $('meterDetailModal');
    
    $('modalMeterId').textContent = `Meter ${m.id}`;
    $('modalMeterStatus').textContent = m.status;
    $('modalMeterStatus').className = `status-badge ${m.status.toLowerCase()}`;
    $('modalMeterCustomer').textContent = m.customer;
    $('modalMeterAddress').textContent = m.address;
    $('modalMeterSector').textContent = m.sector;
    $('modalMeterTariff').textContent = m.sector === 'Industrial' ? 'Industrial Pro' : 'Residential Saver';
    
    modal.classList.add('open');
    
    // Draw gauges
    setTimeout(() => {
        drawGauge($('gaugeMeterCurrent').getContext('2d'), m.current / (m.sector === 'Industrial' ? 60 : 10), 'rgb(0, 212, 255)');
        drawGauge($('gaugeMeterVoltage').getContext('2d'), (m.voltage - 200) / 40, 'rgb(46, 213, 115)');
        drawGauge($('gaugeMeterPowerF').getContext('2d'), m.powerFactor, 'rgb(255, 165, 2)');
        
        $('gaugeValMeterCurrent').textContent = `${m.current.toFixed(1)} A`;
        $('gaugeValMeterVoltage').textContent = `${m.voltage.toFixed(1)} V`;
        $('gaugeValMeterPowerF').textContent = m.powerFactor.toFixed(2);
        
        renderMeterProfileChart(m.dailyProfile);
    }, 100);
}

function renderMeterProfileChart(profileData) {
    const canvas = $('meterDailyProfileChart');
    const ctx = canvas.getContext('2d'), w = canvas.width, h = canvas.height;
    ctx.clearRect(0, 0, w, h);
    drawGrid(ctx, w, h, 30, 4, 12);
    drawLine(ctx, profileData, 'rgb(0, 212, 255)', w, h, 30, true);
    drawLabels(ctx, w, h, 30, ['00:00', '04:00', '08:00', '12:00', '16:00', '20:00']);
}

$('closeMeterModal')?.addEventListener('click', () => $('meterDetailModal').classList.remove('open'));

// ---- REAL-TIME DATA UPDATES ----
function startRealtimeUpdates() {
    setInterval(() => {
        if (isSyncing) return;
        $('kpiPower').innerHTML = (2800 + randInt(-50, 50)).toLocaleString();
        $('kpiEfficiency').textContent = (96 + rand(0, 2)).toFixed(1);
        const alertCount = randInt(3, 8);
        $('kpiAlerts').textContent = alertCount;
        $('alertBadge').textContent = alertCount;
        $('notifCount').textContent = randInt(1, 5);

        // Update smart meters if rendered
        if (smartMetersRendered) {
            metersData.forEach(m => {
                if (m.status !== 'Offline') {
                    m.voltage += rand(-0.5, 0.5);
                    m.current += rand(-0.1, 0.1);
                    m.demand = (m.voltage * m.current * m.powerFactor) / 1000;
                }
            });
            
            // Only re-render if page is active to save performance
            if ($('page-smartmeters').classList.contains('active')) {
                const activeFilter = document.querySelector('[data-meter-filter].active')?.dataset.meterFilter || 'all';
                const filtered = activeFilter === 'all' ? metersData : metersData.filter(m => m.sector.toLowerCase() === activeFilter);
                renderMetersGrid(filtered);
                updateMeterKPIs();
            }
        }
    }, 5000);
}

// ---- INITIALIZATION ----
document.addEventListener('DOMContentLoaded', () => {
    initParticles();
    updateClock();
    setInterval(updateClock, 1000);
    initNavigation();
    initDistrictSelector();
    initKPICards();
    initNotificationBell();
    initSearch();
    initChartRangeButtons();
    initAlertDetailModal();
    renderDashboard();
    startRealtimeUpdates();
    
    $('syncNowBtn')?.addEventListener('click', () => {
        switchDistrict(currentDistrict);
    });

    showToast('EGSM Central Station Connected', 'success');
});
