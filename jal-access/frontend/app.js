const apiBase = 'http://localhost:4000/api';
let dailyChartInstance;
let farmerChartInstance;

const showSection = (sectionId) => {
  const section = document.getElementById(sectionId);
  if (section) section.scrollIntoView({ behavior: 'smooth' });
};

const goToLogin = () => {
  document.getElementById('landingPage').classList.add('hidden');
  document.getElementById('loginPage').classList.remove('hidden');
};

const showLanding = () => {
  document.getElementById('loginPage').classList.add('hidden');
  document.getElementById('landingPage').classList.remove('hidden');
};

const showDashboard = () => {
  document.getElementById('landingPage').classList.add('hidden');
  document.getElementById('loginPage').classList.add('hidden');
  document.getElementById('dashboardPage').classList.remove('hidden');
  showDashboardTab('overview');
  loadDashboard();
};

const showDashboardTab = (tab) => {
  ['overviewTab', 'reportsTab', 'scheduleTab', 'usageTab'].forEach((id) => {
    document.getElementById(id).classList.add('hidden');
  });
  document.getElementById(`${tab}Tab`).classList.remove('hidden');
};

const handleLogin = async (event) => {
  event.preventDefault();
  const form = event.target;
  const email = form.email.value.trim();
  const password = form.password.value.trim();

  try {
    const response = await fetch(`${apiBase}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });
    const data = await response.json();
    if (!response.ok) {
      showToast(data.error || 'Login failed');
      return;
    }
    localStorage.setItem('jalAccessToken', data.token);
    localStorage.setItem('jalAccessUser', JSON.stringify(data.user));
    showToast('Login successful');
    showDashboard();
  } catch (error) {
    showToast('Unable to reach the API');
  }
};

const getAuthHeader = () => {
  const token = localStorage.getItem('jalAccessToken');
  return token ? { Authorization: `Bearer ${token}` } : {}; 
};

const loadDashboard = async () => {
  try {
    document.getElementById('welcomeText').innerText = `Hello, ${JSON.parse(localStorage.getItem('jalAccessUser') || '{}').name || 'User'}`;
    const response = await fetchJson('/reports/dashboard');
    const metrics = response.metrics || {};
    document.getElementById('kpiFarmers').innerText = metrics.total_farmers;
    document.getElementById('kpiSchedules').innerText = metrics.active_schedules;
    document.getElementById('kpiWater').innerText = `${metrics.water_consumed} L`;
    document.getElementById('kpiRevenue').innerText = `₹${metrics.revenue_collected}`;
    renderPendingApprovals();
    renderDailyUsage();
    renderFarmerSummary();
    renderPaymentSummary();
    renderSchedulePreview();
    renderUsagePreview();
  } catch (error) {
    showToast('Dashboard load error');
  }
};

const fetchJson = async (path) => {
  const response = await fetch(`${apiBase}${path}`, { headers: { 'Content-Type': 'application/json', ...getAuthHeader() } });
  if (!response.ok) {
    const errorBody = await response.json().catch(() => ({}));
    throw new Error(errorBody.error || 'Request failed');
  }
  return response.json();
};

const renderPendingApprovals = async () => {
  try {
    const data = await fetchJson('/reports/pending-requests');
    const container = document.getElementById('pendingList');
    container.innerHTML = '';
    if (!data.pending.length) {
      container.innerHTML = '<p>No pending approvals.</p>';
      return;
    }
    data.pending.slice(0, 5).forEach((row) => {
      const element = document.createElement('div');
      element.className = 'data-row';
      element.innerHTML = `<span>${row.first_name} ${row.last_name}</span><span>${row.tubewell_name}</span><span>${new Date(row.requested_date).toLocaleDateString()}</span><span>${row.status}</span>`;
      container.appendChild(element);
    });
  } catch (error) {
    document.getElementById('pendingList').innerHTML = '<p>Unable to load pending approvals.</p>';
  }
};

const renderDailyUsage = async () => {
  try {
    const data = await fetchJson('/reports/daily-usage');
    const labels = data.report.map((row) => new Date(row.day).toLocaleDateString());
    const values = data.report.map((row) => row.total_liters);
    const ctx = document.getElementById('dailyChart');
    if (dailyChartInstance) dailyChartInstance.destroy();
    dailyChartInstance = new Chart(ctx, {
      type: 'line',
      data: { labels, datasets: [{ label: 'Liters per day', data: values, borderColor: '#1d8ddc', backgroundColor: 'rgba(29, 141, 220, 0.18)', fill: true }] },
      options: { responsive: true, plugins: { legend: { display: false } } }
    });
  } catch (error) {
    showToast('Unable to load daily usage report');
  }
};

const renderFarmerSummary = async () => {
  try {
    const data = await fetchJson('/reports/farmer-summary');
    const labels = data.summary.slice(0, 5).map((row) => `${row.first_name} ${row.last_name}`);
    const liters = data.summary.slice(0, 5).map((row) => row.liters_consumed || 0);
    const ctx = document.getElementById('farmerChart');
    if (farmerChartInstance) farmerChartInstance.destroy();
    farmerChartInstance = new Chart(ctx, {
      type: 'bar',
      data: { labels, datasets: [{ label: 'Liters consumed', data: liters, backgroundColor: '#28a592' }] },
      options: { responsive: true, plugins: { legend: { display: false } } }
    });
  } catch (error) {
    showToast('Unable to load farmer summary');
  }
};

const renderPaymentSummary = async () => {
  try {
    const data = await fetchJson('/reports/payment-summary');
    const container = document.getElementById('paymentSummary');
    container.innerHTML = data.summary.map((row) => `<div class="summary-row"><span>${row.status}</span><span>${row.count}</span><span>₹${row.total_amount || 0}</span></div>`).join('') || '<p>No payment data.</p>';
  } catch (error) {
    document.getElementById('paymentSummary').innerHTML = '<p>Unable to load payments.</p>';
  }
};

const renderSchedulePreview = async () => {
  try {
    const data = await fetchJson('/schedules');
    const container = document.getElementById('schedulePreview');
    container.innerHTML = '';
    data.schedules.slice(0, 6).forEach((row) => {
      const element = document.createElement('div');
      element.className = 'data-row';
      element.innerHTML = `<span>${row.tubewell_name}</span><span>${row.farmer_first_name} ${row.farmer_last_name}</span><span>${new Date(row.start_time).toLocaleString()}</span><span>${new Date(row.end_time).toLocaleString()}</span>`;
      container.appendChild(element);
    });
  } catch (error) {
    document.getElementById('schedulePreview').innerHTML = '<p>Unable to load schedule calendar.</p>';
  }
};

const renderUsagePreview = async () => {
  try {
    const data = await fetchJson('/usage');
    const container = document.getElementById('usagePreview');
    container.innerHTML = '';
    data.logs.slice(0, 6).forEach((row) => {
      const element = document.createElement('div');
      element.className = 'data-row';
      element.innerHTML = `<span>${row.farmer_first_name} ${row.farmer_last_name}</span><span>${row.tubewell_name}</span><span>${new Date(row.start_time).toLocaleString()}</span><span>${row.liters_consumed} L</span>`;
      container.appendChild(element);
    });
  } catch (error) {
    document.getElementById('usagePreview').innerHTML = '<p>Unable to load usage logs.</p>';
  }
};

const logout = () => {
  localStorage.removeItem('jalAccessToken');
  localStorage.removeItem('jalAccessUser');
  document.getElementById('dashboardPage').classList.add('hidden');
  document.getElementById('landingPage').classList.remove('hidden');
  showToast('Logged out successfully');
};

const showToast = (message) => {
  const toast = document.getElementById('toast');
  toast.textContent = message;
  toast.classList.remove('hidden');
  setTimeout(() => toast.classList.add('hidden'), 3200);
};

window.addEventListener('load', () => {
  if (localStorage.getItem('jalAccessToken')) {
    showDashboard();
  }
});
