/**
 * projections.js - Future Growth Projections Logic
 */

const elements = {
    growthRate: document.getElementById('growthRate'),
    projectionYears: document.getElementById('projectionYears'),
    calculateBtn: document.getElementById('calculateProjBtn'),
    resultsSection: document.getElementById('projResultsSection'),
    currentPopValue: document.getElementById('currentPopValue'),
    futurePopValue: document.getElementById('futurePopValue'),
    yearsLabel: document.getElementById('yearsLabel'),
    popIncreaseLabel: document.getElementById('popIncreaseLabel'),
    projTableBody: document.getElementById('projTableBody'),

    homeBtn: document.getElementById('homeBtn'),
    dashboardBtn: document.getElementById('dashboardBtn'),
    themeSettingsBtn: document.getElementById('themeSettingsBtn'),
    themeToggle: document.getElementById('themeToggle')
};

let baseData = {}; // To hold current population and needs

// Standard Factors (Should match app.js ideally, or be passed in)
// We will approximate or try to read from stored requirements if possible.
// Better to re-calculate based on per-capita norms.
const norms = {
    housing: { divisor: 5 }, // Population / 5 (avg family size default)
    schools: { factor: 0.28, divisor: 30 }, // (Pop * 28% students) / 30 per class (simplified)
    hospitals: { divisor: 100000 },
    doctors: { divisor: 1000 },
    electricity: { factor: 0.001 }, // 1 MW per 1000? No, 1 MW per X. app.js says: Pop * 1 MW?? No, let's check app.js formula logic.
    // Checking app.js logic via memory/previous reads:
    // Electricity: "Population * 1 Megawatt" -> IDK, seems high. 
    // Wait, previous file read `app.js`: `SewerWater = ...`, `Electricity = Population * 1 MW` line 235 of index.html output diff?
    // Let's rely on proportional growth. 
    // Future Need = Current Need * (Future Pop / Current Pop)
    // This is the safest way without duplicating all Formulas.
};

function init() {
    loadBaseData();
    setupEventListeners();
}

function loadBaseData() {
    try {
        // We need Current Population and Current Needs
        const storedInputs = localStorage.getItem('inputData');
        const storedNeeds = localStorage.getItem('needsData');

        if (storedInputs && storedNeeds) {
            const inputs = JSON.parse(storedInputs);
            const needs = JSON.parse(storedNeeds);

            baseData = {
                population: parseFloat(inputs.population) || 0,
                needs: needs
            };
        } else {
            alert('يرجى حساب الاحتياجات الأساسية أولاً من الصفحة الرئيسية');
        }
    } catch (e) { console.error(e); }
}

function calculateProjections() {
    if (!baseData.population) {
        alert('لا توجد بيانات سكانية');
        return;
    }

    const rate = parseFloat(elements.growthRate.value) / 100;
    const years = parseInt(elements.projectionYears.value);

    // Future Population Formula: P = P0 * (1 + r)^t
    const futurePop = Math.round(baseData.population * Math.pow((1 + rate), years));
    const increase = futurePop - baseData.population;
    const growthFactor = futurePop / baseData.population;

    // Display Summary
    elements.currentPopValue.textContent = baseData.population.toLocaleString();
    elements.futurePopValue.textContent = futurePop.toLocaleString();
    elements.yearsLabel.textContent = years;
    elements.popIncreaseLabel.textContent = `زيادة: +${increase.toLocaleString()} (${(rate * 100).toFixed(1)}% سنوياً)`;

    // Calculate Future Needs based on Growth Factor
    // We assume needs scale linearly with population for basic services
    const futureNeeds = {};
    const needsTableData = [];

    // Define keys we want to project
    const keysToProject = [
        { key: 'requiredHousing', label: 'وحدات سكنية' },
        { key: 'primaryClasses', label: 'شعب دراسية (ابتدائي)' },
        { key: 'secondaryClasses', label: 'شعب دراسية (ثانوي)' },
        { key: 'hospitals', label: 'مستشفيات' },
        { key: 'doctors', label: 'أطباء' },
        { key: 'electricity', label: 'كهرباء (م.و)' },
        { key: 'drinkingWater', label: 'مياه شرب (م³)' }
    ];

    let html = '';

    keysToProject.forEach(item => {
        const currentReq = baseData.needs[item.key] || 0;
        const futureReq = Math.round(currentReq * growthFactor);
        const reqIncrease = futureReq - currentReq;

        html += `
            <tr>
                <td>${item.label}</td>
                <td>${currentReq.toLocaleString()}</td>
                <td>${futureReq.toLocaleString()}</td>
                <td class="text-success">+${reqIncrease.toLocaleString()}</td>
            </tr>
        `;

        needsTableData.push({ ...item, current: currentReq, future: futureReq });
    });

    elements.projTableBody.innerHTML = html;

    // Charts
    renderGrowthChart(baseData.population, rate, years);

    elements.resultsSection.classList.remove('hidden');
    elements.resultsSection.scrollIntoView({ behavior: 'smooth' });
}

// Chart Logic
let growthChart = null;

function renderGrowthChart(startPop, rate, years) {
    const ctx = document.getElementById('growthChart').getContext('2d');
    if (growthChart) growthChart.destroy();

    const labels = [];
    const data = [];

    let currentPop = startPop;
    for (let i = 0; i <= years; i++) {
        labels.push(`Year ${i}`);
        data.push(Math.round(currentPop));
        currentPop = currentPop * (1 + rate);
    }

    growthChart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: labels,
            datasets: [{
                label: 'تطور عدد السكان',
                data: data,
                borderColor: '#2563eb',
                tension: 0.1,
                fill: true,
                backgroundColor: 'rgba(37, 99, 235, 0.1)'
            }]
        },
        options: {
            responsive: true,
            plugins: {
                title: { display: true, text: 'سيناريو النمو السكاني' }
            }
        }
    });
}

function setupEventListeners() {
    elements.calculateBtn.addEventListener('click', calculateProjections);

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
