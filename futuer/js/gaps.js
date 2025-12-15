// ==============================================
// حاسبة الفجوات في الخدمات الأساسية
// Gaps Calculation Logic
// ==============================================

// Service labels mapping
const serviceLabels = {
    // Housing
    requiredHousing: 'عدد المساكن القياسي',

    // Utilities
    waste: 'كمية النفايات اليومية (طن)',
    drinkingWater: 'كمية مياه الشرب اليومية (لتر)',
    sewerWater: 'كمية مياه المجاري اليومية (لتر)',
    electricity: 'الطاقة الكهربائية (ميجاواط)',

    // Education
    primaryClasses: 'الشعب الدراسية - ابتدائي',
    secondaryClasses: 'الشعب الدراسية - ثانوي',
    primaryTeachers: 'المعلمون - ابتدائي',
    secondaryTeachers: 'المعلمون - ثانوي',

    // School Buildings
    primarySchoolBuildings: 'أبنية المدارس الابتدائية',
    secondarySchoolBuildings: 'أبنية المدارس الثانوية',

    // School Counts (Calculated)
    primarySchoolGap: 'فجوة عدد المدارس الابتدائية',
    secondarySchoolGap: 'فجوة عدد المدارس الثانوية',

    // Health
    hospitals: 'المستشفيات العامة',
    healthCenters: 'المراكز الصحية',
    doctors: 'الأطباء',
    hospitalBeds: 'أسرّة المستشفيات',
    healthProfessionals: 'ذوو المهن الصحية',
    nurses: 'الممرضون',
    ambulances: 'سيارات الإسعاف',

    // Transportation
    ruralRoads: 'فجوة الطرق الريفية',
    municipalRoads: 'فجوة الطرق البلدية',

    // Recreation
    sportsFields: 'مساحات الملاعب (كم²)',
    parks: 'مساحات الحدائق (كم²)',
    mosques: 'المساجد الرئيسية',
    youthCenters: 'مراكز الشباب'
};

// Category definitions
const categories = {
    'خدمات السكن': ['requiredHousing'],
    'المياه والطاقة والنفايات': ['waste', 'drinkingWater', 'sewerWater', 'electricity'],
    'الخدمات التعليمية': ['primaryClasses', 'secondaryClasses', 'primaryTeachers', 'secondaryTeachers'],
    'فجوات الأبنية المدرسية': ['primarySchoolBuildings', 'secondarySchoolBuildings', 'primarySchoolGap', 'secondarySchoolGap'],
    'الخدمات الصحية': ['hospitals', 'healthCenters', 'doctors', 'hospitalBeds', 'healthProfessionals', 'nurses', 'ambulances'],
    'قطاع الطرق': ['ruralRoads', 'municipalRoads'],
    'الخدمات الترفيهية والدينية': ['sportsFields', 'parks', 'mosques', 'youthCenters']
};

// DOM Elements
const elements = {
    calculateGapsBtn: document.getElementById('calculateGapsBtn'),
    resetBtn: document.getElementById('resetBtn'),
    saveBtn: document.getElementById('saveBtn'),
    printBtn: document.getElementById('printBtn'),
    homeBtn: document.getElementById('homeBtn'),
    dashboardBtn: document.getElementById('dashboardBtn'),
    themeToggle: document.getElementById('themeToggle'),
    resultsSection: document.getElementById('resultsSection'),
    gapsTableBody: document.getElementById('gapsTableBody')
};

// ==============================================
// Calculate Gaps
// ==============================================

function calculateGaps() {
    // Try to get needs data from localStorage
    let needsData = {};
    let inputData = {};
    try {
        const storedNeeds = localStorage.getItem('needsData');
        const storedInputs = localStorage.getItem('inputData');

        if (storedNeeds) {
            needsData = JSON.parse(storedNeeds);
            console.log('✅ تم تحميل بيانات الاحتياجات من localStorage');
        } else {
            alert('لا توجد بيانات احتياجات محفوظة. يرجى حساب الاحتياجات أولاً من الصفحة الرئيسية.');
            window.location.href = 'index.html';
            return;
        }

        if (storedInputs) {
            inputData = JSON.parse(storedInputs);
        }
    } catch (error) {
        console.error('خطأ في تحميل البيانات:', error);
        alert('حدث خطأ في تحميل البيانات.');
        return;
    }

    // Capture and Save Inputs
    saveGapsInputs();

    // Get special input fields
    const sewerServedPop = parseFloat(document.getElementById('current_sewerServedPopulation')?.value) || 0;
    const primaryStudents = parseFloat(document.getElementById('current_primaryStudents')?.value) || 0;
    const secondaryStudents = parseFloat(document.getElementById('current_secondaryStudents')?.value) || 0;
    const primaryClasses = parseFloat(document.getElementById('current_primaryClasses')?.value) || 0;
    const secondaryClasses = parseFloat(document.getElementById('current_secondaryClasses')?.value) || 0;

    // School Building Inputs
    const currentPrimaryBuildings = parseFloat(document.getElementById('current_primarySchoolBuildings')?.value) || 0;
    const targetPrimarySchools = parseFloat(document.getElementById('target_primarySchools')?.value) || 0;
    const currentSecondaryBuildings = parseFloat(document.getElementById('current_secondarySchoolBuildings')?.value) || 0;
    const targetSecondarySchools = parseFloat(document.getElementById('target_secondarySchools')?.value) || 0;

    // Road Inputs
    const currentRuralRoads = parseFloat(document.getElementById('current_ruralRoads')?.value) || 0;
    const targetRuralRoads = parseFloat(document.getElementById('target_ruralRoads')?.value) || 0;
    const currentMunicipalRoads = parseFloat(document.getElementById('current_municipalRoads')?.value) || 0;
    const targetMunicipalRoads = parseFloat(document.getElementById('target_municipalRoads')?.value) || 0;

    const urbanPopulation = parseFloat(inputData.urbanPopulation) || 0;


    // Get current values from input fields for standard services
    const currentData = {};
    Object.keys(serviceLabels).forEach(key => {
        const inputElement = document.getElementById(`current_${key}`);
        if (inputElement) {
            currentData[key] = parseFloat(inputElement.value) || 0;
        }
    });

    // Calculate gaps with special handling
    const gapsData = {};

    // 1. Process standard items first
    Object.keys(serviceLabels).forEach(key => {
        // Skip special calculated items as we will handle them separately
        if (['primarySchoolBuildings', 'secondarySchoolBuildings', 'primarySchoolGap', 'secondarySchoolGap', 'ruralRoads', 'municipalRoads', 'waste', 'sportsFields', 'parks'].includes(key)) {
            return;
        }

        let required = needsData[key] || 0;
        let current = currentData[key] || 0;

        // Special handling for sewerWater
        if (key === 'sewerWater' && sewerServedPop > 0) {
            current = Math.round((sewerServedPop * 0.2) * 100) / 100;
        }

        // Special handling for primary classes
        if (key === 'primaryClasses' && primaryStudents > 0) {
            required = Math.round(primaryStudents / 30);
        }

        // Special handling for secondary classes
        if (key === 'secondaryClasses' && secondaryStudents > 0) {
            required = Math.round(secondaryStudents / 30);
        }

        // Special handling for primary teachers
        if (key === 'primaryTeachers' && primaryStudents > 0) {
            required = Math.round(primaryStudents / 20);
        }

        // Special handling for secondary teachers
        if (key === 'secondaryTeachers' && secondaryStudents > 0) {
            required = Math.round(secondaryStudents / 20);
        }

        gapsData[key] = {
            required: Math.round(required * 100) / 100,
            current: Math.round(current * 100) / 100,
            gap: Math.round((required - current) * 100) / 100
        };
    });

    // 2. Waste Calculation Update
    // Required = Urban Pop * 1 kg -> Convert to Tons
    // If Urban Pop is not available, fall back to needsData or 0
    // Note: The original request says "Urban Pop * 1 kg", and "Result in Tons". so UrbanPop * 1 / 1000.
    const wasteRequiredTons = urbanPopulation > 0 ? (urbanPopulation * 1) / 1000 : (needsData.waste || 0);
    const wasteCurrent = currentData.waste || 0;
    gapsData.waste = {
        required: Math.round(wasteRequiredTons * 100) / 100,
        current: Math.round(wasteCurrent * 100) / 100,
        gap: Math.round((wasteRequiredTons - wasteCurrent) * 100) / 100
    };


    // 3. School Building Gaps
    // Primary
    gapsData.primarySchoolBuildings = {
        current: currentPrimaryBuildings,
        required: targetPrimarySchools,
        gap: targetPrimarySchools - currentPrimaryBuildings
    };
    // Secondary
    gapsData.secondarySchoolBuildings = {
        current: currentSecondaryBuildings,
        required: targetSecondarySchools,
        gap: targetSecondarySchools - currentSecondaryBuildings
    };

    // 4. School Count Gaps Formula
    // Formula: Gap = [(Students / 30) - Classes] / 12
    // Required = Gap + Schools (This seems like a derived 'Required' just to make the table work: Gap = Req - Cur ?)
    // Request says: Required = [ ... ] + Current Schools
    // Let's implement exactly as requested:

    // Primary School Count Gap
    // Gap = [(PrimaryStudents / 30) - PrimaryClasses] / 12
    const primaryGapValue = (primaryStudents > 0) ? (((primaryStudents / 30) - primaryClasses) / 12) : 0;
    // Required = Gap + Current Schools (using currentPrimaryBuildings as 'Current Schools')
    const primaryRequiredValue = primaryGapValue + currentPrimaryBuildings;

    gapsData.primarySchoolGap = {
        current: currentPrimaryBuildings, // "Current = Number of Primary Schools"
        required: Math.round(primaryRequiredValue * 100) / 100,
        gap: Math.round(primaryGapValue * 100) / 100
    };

    // Secondary School Count Gap
    const secondaryGapValue = (secondaryStudents > 0) ? (((secondaryStudents / 30) - secondaryClasses) / 12) : 0;
    const secondaryRequiredValue = secondaryGapValue + currentSecondaryBuildings;

    gapsData.secondarySchoolGap = {
        current: currentSecondaryBuildings,
        required: Math.round(secondaryRequiredValue * 100) / 100,
        gap: Math.round(secondaryGapValue * 100) / 100
    };


    // 5. Roads Gaps
    // Rural
    gapsData.ruralRoads = {
        current: currentRuralRoads,
        required: targetRuralRoads,
        gap: Math.round((targetRuralRoads - currentRuralRoads) * 100) / 100
    };
    // Municipal
    gapsData.municipalRoads = {
        current: currentMunicipalRoads,
        required: targetMunicipalRoads,
        gap: Math.round((targetMunicipalRoads - currentMunicipalRoads) * 100) / 100
    };

    // 6. Parks and Playgrounds (Convert to km2)
    // Assume input is already in km2 as per label change
    // Needs data is likely in m2 (from app.js). We need to convert Needs to km2.
    // 1 km2 = 1,000,000 m2

    // Sports Fields
    const sportsFieldsRequiredKm2 = (needsData.sportsFields || 0) / 1000000;
    const sportsFieldsCurrent = currentData.sportsFields || 0; // Input is km2
    gapsData.sportsFields = {
        required: parseFloat(sportsFieldsRequiredKm2.toFixed(4)),
        current: sportsFieldsCurrent,
        gap: parseFloat((sportsFieldsRequiredKm2 - sportsFieldsCurrent).toFixed(4))
    };

    // Parks
    const parksRequiredKm2 = (needsData.parks || 0) / 1000000;
    const parksCurrent = currentData.parks || 0;
    gapsData.parks = {
        required: parseFloat(parksRequiredKm2.toFixed(4)),
        current: parksCurrent,
        gap: parseFloat((parksRequiredKm2 - parksCurrent).toFixed(4))
    };


    // Save gaps data to localStorage
    try {
        localStorage.setItem('gapsData', JSON.stringify(gapsData));
        console.log('✅ تم حفظ بيانات الفجوات');
    } catch (error) {
        console.error('خطأ في حفظ البيانات:', error);
    }

    // Display results
    displayResults(gapsData);

    // Display charts
    displayGapsCharts(gapsData);

    // Show results section
    elements.resultsSection.classList.remove('hidden');
    elements.resultsSection.scrollIntoView({ behavior: 'smooth' });
}

// ==============================================
// Persistence Functions
// ==============================================

function saveGapsInputs() {
    const inputs = {};
    const inputElements = document.querySelectorAll('input[type="number"]');
    inputElements.forEach(el => {
        if (el.id) {
            inputs[el.id] = el.value;
        }
    });
    localStorage.setItem('gapsInputs', JSON.stringify(inputs));
}

function restoreGapsInputs() {
    try {
        const storedInputs = localStorage.getItem('gapsInputs');
        if (storedInputs) {
            const inputs = JSON.parse(storedInputs);
            Object.keys(inputs).forEach(key => {
                const el = document.getElementById(key);
                if (el) {
                    el.value = inputs[key];
                }
            });
            console.log('✅ تم استعادة مدخلات الفجوات');
        }
    } catch (error) {
        console.error('خطأ في استعادة المدخلات:', error);
    }
}


// ==============================================
// Display Charts
// ==============================================

function displayGapsCharts(gapsData) {
    if (!window.chartsManager) {
        return;
    }

    try {
        const labels = [];
        const currentValues = [];
        const requiredValues = [];
        const gaps = [];

        // تحضير البيانات للمخططات
        // Exclude complex string keys or non-standard items if necessary, 
        // but for now we graph everything that has valid numbers.
        Object.keys(gapsData).forEach(key => {
            // Skip if gap value is NaN or infinite
            if (!serviceLabels[key] || isNaN(gapsData[key].gap)) return;

            labels.push(serviceLabels[key]);
            currentValues.push(gapsData[key].current);
            requiredValues.push(gapsData[key].required);
            gaps.push(gapsData[key].gap);
        });

        // إنشاء المخططات
        window.chartsManager.createGapsCharts(labels, currentValues, requiredValues, gaps);

        // عرض قسم المخططات
        const chartsSection = document.getElementById('chartsSection');
        if (chartsSection) {
            chartsSection.classList.remove('hidden');
        }

        console.log('✅ تم عرض مخططات الفجوات');
    } catch (error) {
        console.error('خطأ في عرض المخططات:', error);
    }
}

// ==============================================
// Display Results
// ==============================================

function displayResults(gapsData) {
    let html = '';

    Object.keys(categories).forEach(categoryName => {
        const services = categories[categoryName];

        // Check if category has any valid data
        const hasData = services.some(key => gapsData[key]);
        if (!hasData) return;

        // Add category header
        html += `
            <tr class="category-header">
                <td colspan="4">${categoryName}</td>
            </tr>
        `;

        // Add service rows
        services.forEach(serviceKey => {
            if (gapsData[serviceKey]) {
                const data = gapsData[serviceKey];

                // Gap Styling Logic:
                // Gap > 0: Deficit (Red)
                // Gap < 0: Surplus (Green)
                const finalGapClass = data.gap > 0 ? 'gap-negative' : (data.gap < 0 ? 'gap-positive' : '');

                // Gap Display Logic:
                // Gap > 0 (Deficit): Show "-" + Value
                // Gap < 0 (Surplus): Show "+" + Value
                const gapSign = data.gap > 0 ? '-' : '+';
                const displayGap = data.gap === 0 ? '0' : (gapSign + formatNumber(Math.abs(data.gap)));

                html += `
                    <tr>
                        <td style="text-align: right;">${serviceLabels[serviceKey]}</td>
                        <td>${formatNumber(data.current)}</td>
                        <td>${formatNumber(data.required)}</td>
                        <td class="${finalGapClass}">${displayGap}</td>
                    </tr>
                `;
            }
        });
    });

    elements.gapsTableBody.innerHTML = html;
}

// ==============================================
// Utility Functions
// ==============================================

function formatNumber(num) {
    if (num === null || num === undefined) return '0';
    // Check if distinct decimal needed
    const isDecimal = num % 1 !== 0;
    return num.toLocaleString('ar-EG', {
        minimumFractionDigits: isDecimal ? 2 : 0,
        maximumFractionDigits: isDecimal ? 3 : 0
    });
}

function resetForm() {
    // Reset all input fields
    const inputElements = document.querySelectorAll('input[type="number"]');
    inputElements.forEach(el => el.value = '');

    // Clear saved inputs
    localStorage.removeItem('gapsInputs');

    // Hide results
    elements.resultsSection.classList.add('hidden');
}

function printReport() {
    window.print();
}

function saveReport() {
    alert('تم حفظ التقرير في localStorage');
}

// ==============================================
// Theme Toggle
// ==============================================

function toggleTheme() {
    const currentTheme = document.documentElement.getAttribute('data-theme');
    const newTheme = currentTheme === 'dark' ? 'light' : 'dark';

    document.documentElement.setAttribute('data-theme', newTheme);
    localStorage.setItem('theme', newTheme);

    elements.themeToggle.textContent = newTheme === 'dark' ? '☀️' : '🌙';
}

function loadTheme() {
    const savedTheme = localStorage.getItem('theme') || 'light';
    document.documentElement.setAttribute('data-theme', savedTheme);
    elements.themeToggle.textContent = savedTheme === 'dark' ? '☀️' : '🌙';
}

// ==============================================
// Event Listeners
// ==============================================

function initializeEventListeners() {
    // Calculate button
    elements.calculateGapsBtn.addEventListener('click', calculateGaps);

    // Reset button
    elements.resetBtn.addEventListener('click', resetForm);

    // Save button
    if (elements.saveBtn) {
        elements.saveBtn.addEventListener('click', saveReport);
    }

    // Print button
    if (elements.printBtn) {
        elements.printBtn.addEventListener('click', printReport);
    }

    // Navigation buttons
    elements.homeBtn.addEventListener('click', () => {
        window.location.href = 'index.html';
    });

    elements.dashboardBtn.addEventListener('click', () => {
        window.location.href = 'dashboard.html';
    });

    // Theme toggle
    elements.themeToggle.addEventListener('click', toggleTheme);
}

// ==============================================
// Initialize App
// ==============================================

function initializeApp() {
    console.log('🚀 تطبيق حاسبة الفجوات في الخدمات');

    // Load theme
    loadTheme();

    // Restore Inputs
    restoreGapsInputs();

    // Initialize event listeners
    initializeEventListeners();

    console.log('✅ التطبيق جاهز للاستخدام');
}

// Start the app when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initializeApp);
} else {
    initializeApp();
}
