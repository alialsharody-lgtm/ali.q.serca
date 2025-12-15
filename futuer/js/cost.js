/**
 * cost.js - Cost & Budget Calculator Logic
 * Handles retrieving gaps, applying unit costs, and calculating total budget requirements.
 */

// Default Unit Costs (Estimates in Local Currency)
// These can be modified by the user
const defaultCosts = {
    // Housing
    housingGap: 50000000, // Cost per housing unit

    // Utilities
    waste: 50000,         // Cost per ton of waste management capacity
    drinkingWater: 1000,  // Cost per liter/day capacity (network + treatment)
    sewerWater: 1200,     // Cost per liter/day capacity (network + treatment)
    electricity: 1000000000, // Cost per MW (generation + grid) - 1 Billion

    // Education (Buildings)
    primarySchoolGap: 1500000000,   // Cost per new Primary School
    secondarySchoolGap: 2000000000, // Cost per new Secondary School

    // Education (Staff/Classes - Operational cost? Usually capital cost is focus, assume classroom equipment)
    // We focus on BUILDINGS as capital cost mostly. 

    // Health
    hospitals: 50000000000,     // 50 Billion per Hospital
    healthCenters: 2000000000,  // 2 Billion per Health Center
    ambulances: 100000000,      // 100 Million per Ambulance

    // Roads
    ruralRoads: 200000000,      // Cost per KM
    municipalRoads: 400000000,  // Cost per KM

    // Recreation
    parks: 50000000,            // Cost per km2 (Development)
    sportsFields: 100000000,    // Cost per km2
    mosques: 1000000000,        // Cost per Mosque
    youthCenters: 500000000     // Cost per Center
};

// Labels for display
const costLabels = {
    housingGap: 'الوحدات السكنية',
    waste: 'إدارة النفايات (طن)',
    drinkingWater: 'مياه الشرب (لتر)',
    sewerWater: 'الصرف الصحي (لتر)',
    electricity: 'الكهرباء (ميجاواط)',
    primarySchoolGap: 'مدارس ابتدائية جديدة',
    secondarySchoolGap: 'مدارس ثانوية جديدة',
    hospitals: 'مستشفيات عامة',
    healthCenters: 'مراكز صحية',
    ambulances: 'سيارات إسعاف',
    ruralRoads: 'طرق ريفية (كم)',
    municipalRoads: 'طرق بلدية (كم)',
    parks: 'حدائق وتشجير (كم²)',
    sportsFields: 'ملاعب رياضية (كم²)',
    mosques: 'مساجد',
    youthCenters: 'مراكز شباب'
};

const elements = {
    costInputsContainer: document.getElementById('costInputsContainer'),
    availableBudget: document.getElementById('availableBudget'),
    calculateBtn: document.getElementById('calculateCostBtn'),
    saveBtn: document.getElementById('saveCostBtn'),
    resultsSection: document.getElementById('costResultsSection'),
    totalCostValue: document.getElementById('totalCostValue'),
    budgetStatusValue: document.getElementById('budgetStatusValue'),
    budgetStatusLabel: document.getElementById('budgetStatusLabel'),
    costTableBody: document.getElementById('costTableBody'),

    // Nav
    homeBtn: document.getElementById('homeBtn'),
    gapsBtn: document.getElementById('gapsBtn'),
    themeSettingsBtn: document.getElementById('themeSettingsBtn'),
    themeToggle: document.getElementById('themeToggle')
};

let gapsData = {};
let currentCosts = { ...defaultCosts };

// ==============================================
// Initialization
// ==============================================

function init() {
    loadGapsData();
    loadSavedCosts();
    renderCostInputs();
    setupEventListeners();

    // Check if we came from a calculation, maybe auto-calc?
    // For now, let user review costs first.
}

function loadGapsData() {
    try {
        const stored = localStorage.getItem('gapsData');
        if (stored) {
            gapsData = JSON.parse(stored);
        } else {
            alert('يرجى حساب الفجوات أولاً!');
            // Optional: Redirect or show empty state
        }
    } catch (e) {
        console.error('Error loading gaps', e);
    }
}

function loadSavedCosts() {
    try {
        const saved = localStorage.getItem('unitCosts');
        if (saved) {
            currentCosts = { ...defaultCosts, ...JSON.parse(saved) };
        }
    } catch (e) { console.error('Error loading costs', e); }
}

// ==============================================
// Rendering
// ==============================================

function renderCostInputs() {
    const container = elements.costInputsContainer;
    container.innerHTML = '';

    // Only render inputs for items that correspond to gaps
    // We iterate through our defined cost drivers

    Object.keys(defaultCosts).forEach(key => {
        const label = costLabels[key] || key;
        const val = currentCosts[key];

        // Check if we have a gap for this item (optional, but good UX to show all valid cost drivers)
        // If we want to hide irrelevant ones, we check gapsData[key].
        // But maybe the user wants to set costs even if gap is 0 currently.

        const div = document.createElement('div');
        div.className = 'input-group';
        div.innerHTML = `
            <label class="input-label">${label} <small>(تكلفة الوحدة)</small></label>
            <input type="number" id="cost_${key}" class="input-field cost-input" value="${val}" min="0">
        `;
        container.appendChild(div);
    });
}

// ==============================================
// Calculation
// ==============================================

function calculateCosts() {
    // 1. Update currentCosts from inputs
    Object.keys(defaultCosts).forEach(key => {
        const input = document.getElementById(`cost_${key}`);
        if (input) {
            currentCosts[key] = parseFloat(input.value) || 0;
        }
    });

    // 2. Calculate Total
    let totalCost = 0;
    const breakdown = [];

    Object.keys(currentCosts).forEach(key => {
        // Find gap value
        // Note: gapsData keys match defaultCosts keys usually
        let gapValue = 0;

        if (gapsData[key] && gapsData[key].gap) {
            gapValue = Math.max(0, gapsData[key].gap); // Only pay for deficits
        }

        if (gapValue > 0 && currentCosts[key] > 0) {
            const itemCost = gapValue * currentCosts[key];
            totalCost += itemCost;

            breakdown.push({
                key: key,
                label: costLabels[key],
                gap: gapValue,
                unitCost: currentCosts[key],
                total: itemCost
            });
        }
    });

    // 3. Render Results
    renderResults(totalCost, breakdown);
    renderChart(breakdown);

    // 4. Save costs for convenience
    localStorage.setItem('unitCosts', JSON.stringify(currentCosts));

    // 5. Show section
    elements.resultsSection.classList.remove('hidden');
    elements.resultsSection.scrollIntoView({ behavior: 'smooth' });
}

function renderResults(total, breakdown) {
    // Total
    elements.totalCostValue.textContent = formatCurrency(total);

    // Budget Status
    const available = parseFloat(elements.availableBudget.value) || 0;
    if (available > 0) {
        const diff = available - total;
        elements.budgetStatusValue.textContent = formatCurrency(Math.abs(diff));
        elements.budgetStatusValue.className = `stat-value ${diff >= 0 ? 'text-success' : 'text-danger'}`;
        elements.budgetStatusLabel.textContent = diff >= 0 ? 'فائض موازنة ✅' : 'عجز موازنة ⚠️';
    } else {
        elements.budgetStatusValue.textContent = '-';
        elements.budgetStatusLabel.textContent = 'لم يتم تحديد موازنة';
        elements.budgetStatusValue.className = 'stat-value';
    }

    // Table
    const tbody = elements.costTableBody;
    tbody.innerHTML = '';

    breakdown.forEach(item => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>${item.label}</td>
            <td>${formatNumber(item.gap)}</td>
            <td>${formatCurrency(item.unitCost)}</td>
            <td>${formatCurrency(item.total)}</td>
        `;
        tbody.appendChild(tr);
    });
}

// ==============================================
// Utilities
// ==============================================

function formatNumber(num) {
    return num.toLocaleString('en-US', { maximumFractionDigits: 2 });
}

function formatCurrency(num) {
    // Using simple format, maybe add 'IQD' or symbol
    return num.toLocaleString('en-US', { style: 'currency', currency: 'IQD', minimumFractionDigits: 0 }).replace('IQD', '').trim();
}

// ==============================================
// Chart
// ==============================================
let myChart = null;

function renderChart(breakdown) {
    const ctx = document.getElementById('costChart').getContext('2d');

    if (myChart) myChart.destroy();

    const labels = breakdown.map(i => i.label);
    const data = breakdown.map(i => i.total);

    myChart = new Chart(ctx, {
        type: 'pie',
        data: {
            labels: labels,
            datasets: [{
                label: 'التكلفة',
                data: data,
                backgroundColor: [
                    '#2563eb', '#059669', '#7c3aed', '#ea580c', '#db2777', '#0891b2', '#ca8a04', '#4b5563'
                ]
            }]
        },
        options: {
            responsive: true,
            plugins: {
                legend: { position: 'bottom' },
                title: { display: true, text: 'توزيع التكاليف' }
            }
        }
    });
}

// ==============================================
// Events
// ==============================================

function setupEventListeners() {
    elements.calculateBtn.addEventListener('click', calculateCosts);

    if (elements.saveBtn) {
        elements.saveBtn.addEventListener('click', () => {
            // Save inputs
            Object.keys(defaultCosts).forEach(key => {
                const input = document.getElementById(`cost_${key}`);
                if (input) currentCosts[key] = parseFloat(input.value) || 0;
            });
            localStorage.setItem('unitCosts', JSON.stringify(currentCosts));
            alert('تم حفظ تقديرات التكلفة');
        });
    }

    // Nav
    elements.homeBtn.addEventListener('click', () => window.location.href = 'index.html');
    elements.gapsBtn.addEventListener('click', () => window.location.href = 'gaps.html');

    // Theme
    if (elements.themeSettingsBtn) {
        elements.themeSettingsBtn.addEventListener('click', () => {
            const modal = document.getElementById('themeModal');
            if (modal) {
                modal.classList.remove('hidden');
                modal.classList.add('flex');
            }
        });
    }

    // Close modal logic (generic)
    document.querySelectorAll('.modal-close').forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.target.closest('.modal').classList.add('hidden');
            e.target.closest('.modal').classList.remove('flex');
        });
    });
}

// Start
document.addEventListener('DOMContentLoaded', init);
