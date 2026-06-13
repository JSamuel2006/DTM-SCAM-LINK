/* ============================================
   ASPIDA — AI Cybersecurity Platform
   Main Application Logic
   ============================================ */

// ==========================================
// Navigation
// ==========================================

function navigateTo(pageId) {
  // Deactivate all pages
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  // Activate target page
  const target = document.getElementById(`page-${pageId}`);
  if (target) target.classList.add('active');

  // Update sidebar nav
  document.querySelectorAll('.nav-item').forEach(item => {
    item.classList.toggle('active', item.dataset.page === pageId);
  });

  // Update bottom nav
  document.querySelectorAll('.bottom-nav-item').forEach(item => {
    item.classList.toggle('active', item.dataset.page === pageId);
  });

  // Close sidebar on mobile
  closeSidebar();

  // Initialize page-specific elements
  if (pageId === 'dashboard') initDashboard();
  if (pageId === 'analytics') initAnalytics();
  if (pageId === 'history') renderHistory();
}

// Sidebar nav click handlers
document.querySelectorAll('.nav-item').forEach(item => {
  item.addEventListener('click', (e) => {
    e.preventDefault();
    navigateTo(item.dataset.page);
  });
});

// Bottom nav click handlers
document.querySelectorAll('.bottom-nav-item').forEach(item => {
  item.addEventListener('click', (e) => {
    e.preventDefault();
    navigateTo(item.dataset.page);
  });
});

// Mobile sidebar
function toggleSidebar() {
  document.getElementById('sidebar').classList.toggle('open');
  document.getElementById('overlay').classList.toggle('active');
  document.getElementById('hamburger').classList.toggle('active');
}

function closeSidebar() {
  document.getElementById('sidebar').classList.remove('open');
  document.getElementById('overlay').classList.remove('active');
  document.getElementById('hamburger').classList.remove('active');
}

// ==========================================
// Counter Animation
// ==========================================

function animateCounters() {
  document.querySelectorAll('.stat-value').forEach(el => {
    const target = parseFloat(el.dataset.target);
    const suffix = el.dataset.suffix || '';
    const isDecimal = String(target).includes('.');
    const duration = 1800;
    const startTime = performance.now();

    function updateCounter(currentTime) {
      const elapsed = currentTime - startTime;
      const progress = Math.min(elapsed / duration, 1);
      // Ease out cubic
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = target * eased;

      if (isDecimal) {
        el.textContent = current.toFixed(1) + suffix;
      } else {
        el.textContent = Math.floor(current).toLocaleString() + suffix;
      }

      if (progress < 1) {
        requestAnimationFrame(updateCounter);
      } else {
        if (isDecimal) {
          el.textContent = target.toFixed(1) + suffix;
        } else {
          el.textContent = target.toLocaleString() + suffix;
        }
      }
    }

    requestAnimationFrame(updateCounter);
  });
}

// ==========================================
// Dashboard — Trend Chart
// ==========================================

let trendChartInstance = null;

function initTrendChart() {
  const ctx = document.getElementById('trendChart');
  if (!ctx) return;

  if (trendChartInstance) {
    trendChartInstance.destroy();
  }

  const labels = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  const scamData = [42, 38, 55, 47, 62, 35, 28];
  const safeData = [320, 350, 290, 380, 410, 360, 395];

  trendChartInstance = new Chart(ctx, {
    type: 'line',
    data: {
      labels,
      datasets: [
        {
          label: 'Scam Links',
          data: scamData,
          borderColor: '#ef4444',
          backgroundColor: 'rgba(239, 68, 68, 0.08)',
          borderWidth: 2.5,
          fill: true,
          tension: 0.4,
          pointRadius: 4,
          pointHoverRadius: 7,
          pointBackgroundColor: '#ef4444',
          pointBorderColor: '#0a0e1a',
          pointBorderWidth: 2,
          pointHoverBackgroundColor: '#fff',
          pointHoverBorderColor: '#ef4444',
        },
        {
          label: 'Safe Links',
          data: safeData,
          borderColor: '#3b82f6',
          backgroundColor: 'rgba(59, 130, 246, 0.06)',
          borderWidth: 2.5,
          fill: true,
          tension: 0.4,
          pointRadius: 4,
          pointHoverRadius: 7,
          pointBackgroundColor: '#3b82f6',
          pointBorderColor: '#0a0e1a',
          pointBorderWidth: 2,
          pointHoverBackgroundColor: '#fff',
          pointHoverBorderColor: '#3b82f6',
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      interaction: {
        mode: 'index',
        intersect: false,
      },
      scales: {
        x: {
          grid: { color: 'rgba(255,255,255,0.03)', drawBorder: false },
          ticks: { color: '#5a6478', font: { family: "'Inter'", size: 12 } },
          border: { display: false }
        },
        y: {
          grid: { color: 'rgba(255,255,255,0.03)', drawBorder: false },
          ticks: { color: '#5a6478', font: { family: "'Inter'", size: 12 } },
          border: { display: false }
        }
      },
      plugins: {
        legend: {
          position: 'top',
          align: 'end',
          labels: {
            color: '#8892a8',
            usePointStyle: true,
            pointStyle: 'circle',
            padding: 20,
            font: { family: "'Inter'", size: 12, weight: '500' }
          }
        },
        tooltip: {
          backgroundColor: 'rgba(10, 14, 30, 0.92)',
          titleColor: '#e8ecf4',
          bodyColor: '#8892a8',
          borderColor: 'rgba(59, 130, 246, 0.2)',
          borderWidth: 1,
          cornerRadius: 12,
          padding: 14,
          titleFont: { family: "'Inter'", weight: '600' },
          bodyFont: { family: "'Inter'" },
          displayColors: true,
          boxPadding: 6,
        }
      }
    }
  });
}

function initDashboard() {
  animateCounters();
  initTrendChart();
}

// ==========================================
// Analytics — Pie & Bar Charts
// ==========================================

let pieChartInstance = null;
let barChartInstance = null;

function initAnalytics() {
  initPieChart();
  initBarChart();
}

function initPieChart() {
  const ctx = document.getElementById('pieChart');
  if (!ctx) return;
  if (pieChartInstance) pieChartInstance.destroy();

  pieChartInstance = new Chart(ctx, {
    type: 'doughnut',
    data: {
      labels: ['WhatsApp', 'Instagram', 'Telegram', 'SMS', 'Other'],
      datasets: [{
        data: [42, 22, 18, 12, 6],
        backgroundColor: [
          'rgba(34, 197, 94, 0.8)',
          'rgba(168, 85, 247, 0.8)',
          'rgba(59, 130, 246, 0.8)',
          'rgba(245, 158, 11, 0.8)',
          'rgba(107, 114, 128, 0.8)',
        ],
        borderColor: 'rgba(10, 14, 30, 0.9)',
        borderWidth: 3,
        hoverOffset: 8,
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      cutout: '65%',
      plugins: {
        legend: {
          position: 'bottom',
          labels: {
            color: '#8892a8',
            usePointStyle: true,
            pointStyle: 'circle',
            padding: 16,
            font: { family: "'Inter'", size: 12, weight: '500' }
          }
        },
        tooltip: {
          backgroundColor: 'rgba(10, 14, 30, 0.92)',
          titleColor: '#e8ecf4',
          bodyColor: '#8892a8',
          borderColor: 'rgba(59, 130, 246, 0.2)',
          borderWidth: 1,
          cornerRadius: 12,
          padding: 14,
          titleFont: { family: "'Inter'", weight: '600' },
          bodyFont: { family: "'Inter'" },
          callbacks: {
            label: function(context) {
              return ` ${context.label}: ${context.parsed}%`;
            }
          }
        }
      }
    }
  });
}

function initBarChart() {
  const ctx = document.getElementById('barChart');
  if (!ctx) return;
  if (barChartInstance) barChartInstance.destroy();

  barChartInstance = new Chart(ctx, {
    type: 'bar',
    data: {
      labels: ['WhatsApp', 'Instagram', 'Telegram', 'SMS', 'Other'],
      datasets: [{
        label: 'Scam Links Detected',
        data: [356, 186, 152, 102, 51],
        backgroundColor: [
          'rgba(34, 197, 94, 0.65)',
          'rgba(168, 85, 247, 0.65)',
          'rgba(59, 130, 246, 0.65)',
          'rgba(245, 158, 11, 0.65)',
          'rgba(107, 114, 128, 0.65)',
        ],
        borderColor: [
          'rgba(34, 197, 94, 0.9)',
          'rgba(168, 85, 247, 0.9)',
          'rgba(59, 130, 246, 0.9)',
          'rgba(245, 158, 11, 0.9)',
          'rgba(107, 114, 128, 0.9)',
        ],
        borderWidth: 1,
        borderRadius: 8,
        borderSkipped: false,
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      scales: {
        x: {
          grid: { display: false },
          ticks: { color: '#5a6478', font: { family: "'Inter'", size: 12 } },
          border: { display: false }
        },
        y: {
          grid: { color: 'rgba(255,255,255,0.03)', drawBorder: false },
          ticks: { color: '#5a6478', font: { family: "'Inter'", size: 12 } },
          border: { display: false }
        }
      },
      plugins: {
        legend: { display: false },
        tooltip: {
          backgroundColor: 'rgba(10, 14, 30, 0.92)',
          titleColor: '#e8ecf4',
          bodyColor: '#8892a8',
          borderColor: 'rgba(59, 130, 246, 0.2)',
          borderWidth: 1,
          cornerRadius: 12,
          padding: 14,
          titleFont: { family: "'Inter'", weight: '600' },
          bodyFont: { family: "'Inter'" },
        }
      }
    }
  });
}

// ==========================================
// Scan Page
// ==========================================

// Platform chip selection
document.querySelectorAll('.platform-chip').forEach(chip => {
  chip.addEventListener('click', () => {
    document.querySelectorAll('.platform-chip').forEach(c => c.classList.remove('active'));
    chip.classList.add('active');
  });
});

// Simulated scan results
const scanResults = {
  safe: {
    score: 12,
    label: 'Safe',
    color: '#22c55e',
    badgeClass: 'badge-green',
    explanation: 'This URL has been analyzed by our AI engine and appears to be legitimate. The domain has a valid SSL certificate, established registration history, and no known phishing indicators.',
    domain: {
      name: 'example.com',
      registrar: 'GoDaddy, LLC',
      created: 'Jan 15, 2010',
      ssl: 'Valid (Let\'s Encrypt)',
      country: 'United States',
      reputation: 'Trusted'
    }
  },
  suspicious: {
    score: 58,
    label: 'Suspicious',
    color: '#eab308',
    badgeClass: 'badge-yellow',
    explanation: 'This URL shows some suspicious characteristics. The domain was recently registered and uses misleading subdomain patterns. We recommend exercising caution before sharing personal information.',
    domain: {
      name: 'secure-login.xyz',
      registrar: 'Namecheap, Inc.',
      created: 'Mar 28, 2026',
      ssl: 'Valid (Free)',
      country: 'Netherlands',
      reputation: 'Unknown'
    }
  },
  scam: {
    score: 94,
    label: 'Scam Detected',
    color: '#ef4444',
    badgeClass: 'badge-red',
    explanation: 'HIGH RISK: This URL is flagged as a scam. It mimics a legitimate banking website and attempts to harvest login credentials. The domain was registered 2 days ago and is linked to known phishing networks.',
    domain: {
      name: 'bank-secure-verify.tk',
      registrar: 'Freenom',
      created: 'Apr 13, 2026',
      ssl: 'None',
      country: 'Unknown',
      reputation: 'Malicious'
    }
  }
};

function performScan() {
  const urlInput = document.getElementById('scan-url-input');
  const url = urlInput.value.trim();

  if (!url) {
    urlInput.focus();
    urlInput.style.borderColor = '#ef4444';
    setTimeout(() => { urlInput.style.borderColor = ''; }, 1500);
    return;
  }

  // Show loading
  document.getElementById('scan-loading').classList.remove('hidden');
  document.getElementById('scan-result').classList.add('hidden');

  // Simulate AI analysis
  setTimeout(() => {
    document.getElementById('scan-loading').classList.add('hidden');

    // Determine result based on URL content
    let resultType = 'safe';
    const lowerUrl = url.toLowerCase();
    if (lowerUrl.includes('scam') || lowerUrl.includes('phish') || lowerUrl.includes('hack') || lowerUrl.includes('.tk') || lowerUrl.includes('free-money') || lowerUrl.includes('verify-now')) {
      resultType = 'scam';
    } else if (lowerUrl.includes('suspicious') || lowerUrl.includes('login') || lowerUrl.includes('.xyz') || lowerUrl.includes('secure-') || lowerUrl.includes('promo')) {
      resultType = 'suspicious';
    }

    showScanResult(resultType, url);
    addToHistory(url, resultType);
  }, 2500);
}

function showScanResult(type, url) {
  const result = scanResults[type];

  document.getElementById('scan-result').classList.remove('hidden');

  // Animate risk score ring
  const ring = document.getElementById('risk-ring-progress');
  const circumference = 2 * Math.PI * 52;
  const offset = circumference - (result.score / 100) * circumference;
  ring.style.stroke = result.color;
  ring.style.strokeDasharray = circumference;
  setTimeout(() => {
    ring.style.strokeDashoffset = offset;
  }, 100);

  // Animate score number
  const scoreEl = document.getElementById('risk-score-value');
  animateNumber(scoreEl, 0, result.score, 1500);

  // Label
  const labelEl = document.getElementById('risk-label');
  labelEl.textContent = result.label;
  labelEl.style.color = result.color;

  // Badges
  const badgesEl = document.getElementById('result-badges');
  badgesEl.innerHTML = `
    <span class="badge ${result.badgeClass}">
      <span class="risk-dot risk-dot--${type}"></span>
      ${result.label}
    </span>
    <span class="badge badge-green" style="opacity: ${type === 'safe' ? 1 : 0.3}">
      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>
      SSL Check
    </span>
  `;

  // Explanation
  document.getElementById('result-explanation').innerHTML = `<p>${result.explanation}</p>`;

  // Domain info
  const d = result.domain;
  document.getElementById('domain-details').innerHTML = `
    <div class="domain-detail">
      <span class="domain-detail-label">Domain</span>
      <span class="domain-detail-value">${d.name}</span>
    </div>
    <div class="domain-detail">
      <span class="domain-detail-label">Registrar</span>
      <span class="domain-detail-value">${d.registrar}</span>
    </div>
    <div class="domain-detail">
      <span class="domain-detail-label">Created</span>
      <span class="domain-detail-value">${d.created}</span>
    </div>
    <div class="domain-detail">
      <span class="domain-detail-label">SSL</span>
      <span class="domain-detail-value">${d.ssl}</span>
    </div>
    <div class="domain-detail">
      <span class="domain-detail-label">Country</span>
      <span class="domain-detail-value">${d.country}</span>
    </div>
    <div class="domain-detail">
      <span class="domain-detail-label">Reputation</span>
      <span class="domain-detail-value" style="color: ${result.color}">${d.reputation}</span>
    </div>
  `;

  // Scroll to result
  document.getElementById('scan-result').scrollIntoView({ behavior: 'smooth', block: 'center' });
}

function animateNumber(el, start, end, duration) {
  const startTime = performance.now();
  function update(currentTime) {
    const elapsed = currentTime - startTime;
    const progress = Math.min(elapsed / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3);
    el.textContent = Math.round(start + (end - start) * eased);
    if (progress < 1) requestAnimationFrame(update);
  }
  requestAnimationFrame(update);
}

// ==========================================
// History
// ==========================================

const historyData = [
  { platform: 'WhatsApp', url: 'https://wa-prize-winner.tk/claim', risk: 'Scam', date: '2026-04-15' },
  { platform: 'Instagram', url: 'https://insta-verify-account.xyz/login', risk: 'Suspicious', date: '2026-04-15' },
  { platform: 'Telegram', url: 'https://t.me/crypto_deals_free', risk: 'Scam', date: '2026-04-14' },
  { platform: 'WhatsApp', url: 'https://google.com', risk: 'Safe', date: '2026-04-14' },
  { platform: 'SMS', url: 'https://your-bank-verify.com/2fa', risk: 'Scam', date: '2026-04-14' },
  { platform: 'Manual', url: 'https://github.com/aspida', risk: 'Safe', date: '2026-04-13' },
  { platform: 'Instagram', url: 'https://free-followers-now.net', risk: 'Scam', date: '2026-04-13' },
  { platform: 'WhatsApp', url: 'https://stackoverflow.com', risk: 'Safe', date: '2026-04-13' },
  { platform: 'Telegram', url: 'https://investment-double-profit.tk', risk: 'Scam', date: '2026-04-12' },
  { platform: 'SMS', url: 'https://promo-exclusive-deal.xyz', risk: 'Suspicious', date: '2026-04-12' },
  { platform: 'WhatsApp', url: 'https://amazon.com', risk: 'Safe', date: '2026-04-12' },
  { platform: 'Manual', url: 'https://secure-login-portal.net/auth', risk: 'Suspicious', date: '2026-04-11' },
];

function addToHistory(url, type) {
  const activePlatform = document.querySelector('.platform-chip.active');
  const platform = activePlatform ? activePlatform.dataset.platform : 'Manual';
  const platformName = platform === 'all' ? 'Manual' : platform.charAt(0).toUpperCase() + platform.slice(1);
  const riskMap = { safe: 'Safe', suspicious: 'Suspicious', scam: 'Scam' };

  historyData.unshift({
    platform: platformName,
    url: url,
    risk: riskMap[type],
    date: new Date().toISOString().split('T')[0]
  });
}

function renderHistory() {
  const platformFilter = document.getElementById('filter-platform').value;
  const riskFilter = document.getElementById('filter-risk').value;

  let filtered = historyData;
  if (platformFilter !== 'all') {
    filtered = filtered.filter(h => h.platform === platformFilter);
  }
  if (riskFilter !== 'all') {
    filtered = filtered.filter(h => h.risk === riskFilter);
  }

  const tbody = document.getElementById('history-tbody');
  tbody.innerHTML = '';

  if (filtered.length === 0) {
    tbody.innerHTML = `<tr><td colspan="4" style="text-align:center; padding:40px; color: var(--text-muted);">No results found</td></tr>`;
    return;
  }

  filtered.forEach((item, idx) => {
    const riskClass = item.risk === 'Safe' ? 'safe' : item.risk === 'Suspicious' ? 'suspicious' : 'scam';
    const row = document.createElement('tr');
    row.style.animation = `fadeInRow 0.3s ease ${idx * 0.05}s both`;
    row.innerHTML = `
      <td><span class="platform-badge">${item.platform}</span></td>
      <td style="color: var(--text-primary); font-family: monospace; font-size: 0.82rem;">${item.url}</td>
      <td><span class="risk-tag risk-tag--${riskClass}"><span class="risk-dot risk-dot--${riskClass}"></span>${item.risk}</span></td>
      <td>${formatDate(item.date)}</td>
    `;
    tbody.appendChild(row);
  });
}

function formatDate(dateStr) {
  const d = new Date(dateStr);
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

// Inject row animation
const styleSheet = document.createElement('style');
styleSheet.textContent = `
  @keyframes fadeInRow {
    from { opacity: 0; transform: translateY(8px); }
    to { opacity: 1; transform: translateY(0); }
  }
`;
document.head.appendChild(styleSheet);

// Filter change handlers
document.getElementById('filter-platform').addEventListener('change', renderHistory);
document.getElementById('filter-risk').addEventListener('change', renderHistory);

// ==========================================
// Scan input — Enter key
// ==========================================
document.getElementById('scan-url-input').addEventListener('keydown', (e) => {
  if (e.key === 'Enter') performScan();
});

// ==========================================
// Initialize on load
// ==========================================
document.addEventListener('DOMContentLoaded', () => {
  initDashboard();
  renderHistory();
});

// Handle window resize for chart responsiveness
let resizeTimeout;
window.addEventListener('resize', () => {
  clearTimeout(resizeTimeout);
  resizeTimeout = setTimeout(() => {
    if (trendChartInstance) trendChartInstance.resize();
    if (pieChartInstance) pieChartInstance.resize();
    if (barChartInstance) barChartInstance.resize();
  }, 250);
});
