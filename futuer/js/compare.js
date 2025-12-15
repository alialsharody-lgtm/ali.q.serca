/**
 * compare.js - Multi-City Comparison Logic
 */

const elements = {
    compareBtn: document.getElementById('compareBtn'),
    cityHelper: document.getElementById('citySelectionHelper'),
    resultsSection: document.getElementById('resultsSection'),
    tableHeaderRow: document.getElementById('tableHeaderRow'),
    tableBody: document.getElementById('tableBody'),

    homeBtn: document.getElementById('homeBtn'),
    dashboardBtn: document.getElementById('dashboardBtn'),
    themeSettingsBtn: document.getElementById('themeSettingsBtn'),
    themeToggle: document.getElementById('themeToggle')
};

let allReports = [];
let selectedReports = [];

function init() {
    loadReports();
    setupEventListeners();
}

async function loadReports() {
    try {
        allReports = await window.storageManager.getAllReports();

        if (allReports.length === 0) {
            elements.cityHelper.innerHTML = '<p style="color:red;">لا توجد تقارير محفوظة. يرجى حفظ بعض التقارير أولاً.</p>';
            elements.compareBtn.disabled = true;
            return;
        }

        renderCitySelection();
    } catch (e) {
        console.error(e);
        elements.cityHelper.innerHTML = '<p>خطأ في تحميل التقارير.</p>';
    }
}

function renderCitySelection() {
    let html = '';

    allReports.forEach(report => {
        // Use ID for value, show City Name + Date
        const date = new Date(report.timestamp).toLocaleDateString();
        html += `
            <label class="checkbox-card" style="border: 1px solid var(--border-color); padding: 0.5rem 1rem; border-radius: 8px; cursor: pointer; display: flex; align-items: center; gap: 0.5rem; background: var(--bg-card);">
                <input type="checkbox" value="${report.id}" class="city-checkbox">
                <span><strong>${report.cityName}</strong> <small>(${date})</small></span>
            </label>
        `;
    });

    elements.cityHelper.innerHTML = html;
}

function handleCompare() {
    const checkboxes = document.querySelectorAll('.city-checkbox:checked');
    const ids = Array.from(checkboxes).map(cb => parseInt(cb.value));

    if (ids.length < 2) {
        alert('يرجى اختيار مدينتين أو أكثر للمقارنة.');
        return;
    }

    selectedReports = allReports.filter(r => ids.includes(r.id));

    renderComparisonTable();
    renderComparisonChart();

    elements.resultsSection.classList.remove('hidden');
    elements.resultsSection.scrollIntoView({ behavior: 'smooth' });
}

function renderComparisonTable() {
    // 1. Headers
    let headerHtml = '<th>المؤشر</th>';
    selectedReports.forEach(r => {
        headerHtml += `<th>${r.cityName}</th>`;
    });
    elements.tableHeaderRow.innerHTML = headerHtml;

    // 2. Rows
    // Define metrics to compare (from results)
    const metrics = [
        { key: 'population', label: 'عدد السكان', source: 'root' },
        { key: 'requiredHousing', label: 'المساكن المطلوبة', source: 'results' },
        { key: 'housingGap', label: 'فجوة السكن', source: 'results' },
        { key: 'primaryClasses', label: 'فصول ابتدائي', source: 'results' },
        { key: 'hospitals', label: 'مستشفيات', source: 'results' },
        { key: 'doctors', label: 'أطباء', source: 'results' },
        { key: 'electricity', label: 'كهرباء (م.و)', source: 'results' },
        { key: 'waste', label: 'نفايات (طن)', source: 'results' }
    ];

    let bodyHtml = '';

    metrics.forEach(metric => {
        bodyHtml += `<tr><td><strong>${metric.label}</strong></td>`;

        selectedReports.forEach(r => {
            let val = 0;
            if (metric.source === 'root') {
                val = r[metric.key];
            } else {
                val = r.results[metric.key] || 0;
            }
            bodyHtml += `<td>${val.toLocaleString()}</td>`;
        });

        bodyHtml += `</tr>`;
    });

    elements.tableBody.innerHTML = bodyHtml;
}

let chart = null;
function renderComparisonChart() {
    const ctx = document.getElementById('comparisonChart').getContext('2d');
    if (chart) chart.destroy();

    // Dataset: Population (Bar)
    const labels = selectedReports.map(r => r.cityName);
    const dataPop = selectedReports.map(r => r.population);

    chart = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: labels,
            datasets: [{
                label: 'عدد السكان',
                data: dataPop,
                backgroundColor: '#3b82f6',
                borderRadius: 4
            }]
        },
        options: {
            responsive: true,
            plugins: { title: { display: true, text: 'مقارنة حجم السكان' } }
        }
    });
}

function setupEventListeners() {
    elements.compareBtn.addEventListener('click', handleCompare);

    elements.homeBtn.addEventListener('click', () => window.location.href = 'index.html');
    elements.dashboardBtn.addEventListener('click', () => window.location.href = 'dashboard.html');

    if (elements.themeSettingsBtn) {
        elements.themeSettingsBtn.addEventListener('click', () => {
            const modal = document.getElementById('themeModal');
            if (modal) {
                modal.classList.remove('hidden');
                modal.classList.add('flex');
            }
        });
    }

    document.querySelectorAll('.modal-close').forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.target.closest('.modal').classList.add('hidden');
            e.target.closest('.modal').classList.remove('flex');
        });
    });
}

document.addEventListener('DOMContentLoaded', init);
