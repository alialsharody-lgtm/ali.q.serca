// ==============================================
// حاسبة احتياجات الخدمات الأساسية
// Main Application Logic
// ==============================================

// Global state
const state = {
    cityName: '',
    population: 0,
    familySize: 0,
    urbanPopulation: 0,
    results: {},
    lastCalculation: null
};

// DOM Elements
const elements = {
    // Inputs
    cityName: document.getElementById('cityName'),
    population: document.getElementById('population'),
    familySize: document.getElementById('familySize'),
    urbanPopulation: document.getElementById('urbanPopulation'),

    // Buttons
    calculateBtn: document.getElementById('calculateBtn'),
    calculateGapsBtn: document.getElementById('calculateGapsBtn'),
    resetBtn: document.getElementById('resetBtn'),
    printBtn: document.getElementById('printBtn'),
    exportExcelBtn: document.getElementById('exportExcelBtn'),
    shareBtn: document.getElementById('shareBtn'),
    qrBtn: document.getElementById('qrBtn'),
    saveBtn: document.getElementById('saveBtn'),
    themeToggle: document.getElementById('themeToggle'),
    dashboardBtn: document.getElementById('dashboardBtn'),

    // Sections
    resultsSection: document.getElementById('resultsSection'),
    reportContent: document.getElementById('reportContent'),

    // Modals
    qrModal: document.getElementById('qrModal'),
    shareModal: document.getElementById('shareModal'),
};

// ==============================================
// حساب الاحتياجات - Calculations Engine
// ==============================================

/**
 * حساب جميع الاحتياجات الخدمية
 * Calculate all service requirements
 */
function calculateRequirements() {
    // Get input values
    const A = parseFloat(elements.population.value) || 0;
    const D = parseFloat(elements.familySize.value) || 0;
    const U = parseFloat(elements.urbanPopulation.value) || 0;

    // Validation - only population is required
    if (A <= 0) {
        alert('الرجاء إدخال قيمة صحيحة لعدد السكان');
        return;
    }

    // Update state
    state.cityName = elements.cityName.value || 'المدينة';
    state.population = A;
    state.familySize = D;
    state.urbanPopulation = U;
    state.lastCalculation = new Date();

    // Calculate all requirements
    const results = {};

    // ===== 1. خدمات السكن - Housing Services =====
    // عدد المساكن القياسي المطلوبة = عدد السكان ÷ حجم الأسرة
    if (D > 0) {
        results.requiredHousing = Math.round(A / D);
        // الفجوة في عدد المساكن = عدد المساكن القياسي - 0 (لم يعد مستخدم)
        results.housingGap = results.requiredHousing;
        // نسبة الفجوة = (الفجوة ÷ عدد المساكن القياسي) × 100
        results.housingGapPercent = Math.round((results.housingGap / results.requiredHousing) * 100);
    } else {
        results.requiredHousing = 0;
        results.housingGap = 0;
        results.housingGapPercent = 0;
    }

    // ===== 2. المياه والطاقة والنفايات - Utilities =====
    // كمية النفايات المطلوب رفعها يومًا = عدد السكان × 1 كجم ÷ 1000 = طن
    results.waste = Math.round((A * 1) / 1000 * 100) / 100;

    // كمية مياه الشرب المطلوبة يومًا = عدد السكان × 250 لتر ÷ 1000 = م³
    results.drinkingWater = Math.round((A * 250) / 1000 * 100) / 100;

    // كمية مياه المجاري الناتجة يومًا = (عدد السكان الحضر × 200) ÷ 1000 = م³
    if (U > 0) {
        results.sewerWater = Math.round((U * 200) / 1000 * 100) / 100;
    } else {
        // إذا لم يتم إدخال سكان الحضر، لن تحسب هذه القيمة
        results.sewerWater = 0;
    }

    // كمية الطاقة الكهربائية المطلوبة = عدد السكان × 1 ميجاواط
    results.electricity = Math.round(A * 1);

    // ===== 3. الخدمات التعليمية - Education Services =====
    // عدد الشعب الدراسية للمرحلة الابتدائية = (عدد السكان × 0.15) ÷ 30
    results.primaryClasses = Math.round((A * 0.15) / 30);

    // عدد الشعب الدراسية للمرحلة الثانوية = (عدد السكان × 0.13) ÷ 30
    results.secondaryClasses = Math.round((A * 0.13) / 30);

    // عدد الكوادر التعليمية للمرحلة الابتدائية = (السكان × 0.17) ÷ 20
    results.primaryTeachers = Math.round((A * 0.17) / 20);

    // عدد الكوادر التعليمية للمرحلة الثانوية = (السكان × 0.13) ÷ 20
    results.secondaryTeachers = Math.round((A * 0.13) / 20);

    // ===== 4. الخدمات الصحية - Health Services =====
    // عدد المستشفيات العامة المطلوبة = عدد السكان ÷ 100000
    results.hospitals = Math.round(A / 100000);

    // عدد المراكز الصحية المطلوبة = عدد السكان ÷ 10000
    results.healthCenters = Math.round(A / 10000);

    // عدد الأطباء المطلوبين = عدد السكان ÷ 1000
    results.doctors = Math.round(A / 1000);

    // عدد الأسرّة في المستشفيات المطلوبة = عدد السكان ÷ 500
    results.hospitalBeds = Math.round(A / 500);

    // عدد ذوي المهن الصحية المطلوبة = (عدد السكان ÷ 1000) × 8
    results.healthProfessionals = Math.round((A / 1000) * 8);

    // عدد الملاكات التمريضية المطلوبة = (عدد السكان ÷ 1000) × 4
    results.nurses = Math.round((A / 1000) * 4);

    // عدد سيارات الإسعاف المطلوبة = عدد السكان ÷ 20000 (المعيار الدولي)
    results.ambulances = Math.round(A / 20000);

    // ===== 5. الخدمات الترفيهية والدينية - Recreation & Religious Services =====
    // مجموع مساحات الملاعب الرياضية = (عدد السكان × 0.13 + 2) م²
    results.sportsFields = Math.round((A * 0.13) + 2);

    // مجموع مساحات الساحات والحدائق العامة = عدد السكان × 10 م² (المعيار الدولي)
    results.parks = Math.round(A * 10);

    // عدد المساجد الرئيسية المطلوبة = عدد السكان ÷ 5000
    results.mosques = Math.round(A / 5000);

    // عدد مراكز الشباب المطلوبة = عدد السكان ÷ 38000
    results.youthCenters = Math.round(A / 38000);

    // Store results
    state.results = results;

    // Save to localStorage
    try {
        localStorage.setItem('needsData', JSON.stringify(results));
        console.log('✅ تم حفظ بيانات الاحتياجات');
    } catch (error) {
        console.error('خطأ في حفظ البيانات:', error);
    }

    // Display results
    displayResults();

    // Display charts
    displayCharts();

    // Show results section with animation
    elements.resultsSection.classList.remove('hidden');
    elements.resultsSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

// ==============================================
// عرض النتائج - Display Results
// ==============================================

/**
 * عرض جميع النتائج في الواجهة
 * Display all results in the UI
 */
/**
 * عرض جميع النتائج في الواجهة
 * Display all results in the UI
 */
function displayResults() {
    const { results, cityName, population, familySize, urbanPopulation, lastCalculation } = state;

    // Update report header
    // We use a cleaner approach: set text content directly if element allows, or rebuild safely

    // City Name
    const reportCityEl = document.getElementById('reportCity');
    // reportCityEl.textContent = `${window.i18n.t('common.report')}: ${cityName}`;
    // Better: use template if possible, or just concat
    reportCityEl.textContent = cityName; // Just the city name is cleaner, or use the label

    // Date
    document.getElementById('reportDate').textContent =
        `${window.i18n.t('common.date')}: ${formatDate(lastCalculation)}`;

    // Update report inputs
    // We will use standard labels via i18n
    const t = (key) => window.i18n.t(key);

    document.getElementById('reportInputs').innerHTML = `
        <div><strong>${t('input.population')}:</strong> ${formatNumber(population)}</div>
        <div><strong>${t('input.familySize')}:</strong> ${familySize > 0 ? formatNumber(familySize) : '-'}</div>
        <div><strong>${t('input.urbanPopulation')}:</strong> ${urbanPopulation > 0 ? formatNumber(urbanPopulation) : '-'}</div>
    `;

    // Update all result values
    updateResultValue('requiredHousing', results.requiredHousing, '');
    updateResultValue('housingGap', results.housingGap, '');
    updateResultValue('housingGapPercent', results.housingGapPercent, '%');

    updateResultValue('waste', results.waste, '');
    updateResultValue('drinkingWater', results.drinkingWater, '');
    updateResultValue('sewerWater', results.sewerWater, '');
    updateResultValue('electricity', results.electricity, '');

    updateResultValue('primaryClasses', results.primaryClasses, '');
    updateResultValue('secondaryClasses', results.secondaryClasses, '');
    updateResultValue('primaryTeachers', results.primaryTeachers, '');
    updateResultValue('secondaryTeachers', results.secondaryTeachers, '');

    updateResultValue('hospitals', results.hospitals, '');
    updateResultValue('healthCenters', results.healthCenters, '');
    updateResultValue('doctors', results.doctors, '');
    updateResultValue('hospitalBeds', results.hospitalBeds, '');
    updateResultValue('healthProfessionals', results.healthProfessionals, '');
    updateResultValue('nurses', results.nurses, '');
    updateResultValue('ambulances', results.ambulances, '');

    updateResultValue('sportsFields', results.sportsFields, '');
    updateResultValue('parks', results.parks, '');
    updateResultValue('mosques', results.mosques, '');
    updateResultValue('youthCenters', results.youthCenters, '');
}

/**
 * تحديث قيمة نتيجة واحدة
 * Update a single result value
 */
function updateResultValue(id, value, unit) {
    const element = document.getElementById(`result_${id}`);
    if (element) {
        // We removed hardcoded units from JS because they should be in the label or separate
        // But if we want units, we should probably add them to the translation or just show number
        // For now, simpler to just show number as labels describe the unit often (e.g. "Area in m2")
        // Or we can append unit if passed.
        element.textContent = `${formatNumber(value)} ${unit}`;
    }
}

// ==============================================
// عرض المخططات - Display Charts
// ==============================================

/**
 * عرض المخططات البيانية
 * Display interactive charts
 */
function displayCharts() {
    const { results } = state;

    if (!window.chartsManager || !results) {
        return;
    }

    try {
        // عرض المخططات
        window.chartsManager.createServicesCharts(results);

        // عرض قسم المخططات
        const chartsSection = document.getElementById('chartsSection');
        if (chartsSection) {
            chartsSection.classList.remove('hidden');
        }

        console.log('✅ تم عرض المخططات البيانية');
    } catch (error) {
        console.error('خطأ في عرض المخططات:', error);
    }
}

// ==============================================
// التصدير والطباعة - Export & Print
// ==============================================

/**
 * طباعة التقرير
 * Print the report
 */
function printReport() {
    window.print();
}

/**
 * تصدير إلى Excel
 * Export to Excel using SheetJS
 */
function exportToExcel() {
    const { cityName, population, familySize, currentHousing, results, lastCalculation } = state;

    // Create workbook
    const wb = XLSX.utils.book_new();

    // Prepare data
    const data = [
        ['تقرير احتياجات الخدمات الأساسية'],
        ['اسم المدينة:', cityName],
        ['تاريخ الإعداد:', formatDate(lastCalculation)],
        [],
        ['المدخلات'],
        ['عدد السكان', population],
        ['حجم الأسرة', familySize],
        ['عدد المساكن الحالية', currentHousing],
        [],
        ['خدمات السكن'],
        ['عدد المساكن القياسي المطلوبة', results.requiredHousing],
        ['الفجوة في عدد المساكن', results.housingGap],
        ['نسبة الفجوة (%)', results.housingGapPercent],
        [],
        ['المياه والطاقة والنفايات'],
        ['كمية النفايات يوميًا (طن)', results.waste],
        ['كمية مياه الشرب يوميًا (م³)', results.drinkingWater],
        ['كمية مياه المجاري يوميًا (م³)', results.sewerWater],
        ['كمية الطاقة الكهربائية (ميجاواط)', results.electricity],
        [],
        ['الخدمات التعليمية'],
        ['عدد الشعب الابتدائية', results.primaryClasses],
        ['عدد الشعب الثانوية', results.secondaryClasses],
        ['عدد المعلمين - ابتدائي', results.primaryTeachers],
        ['عدد المعلمين - ثانوي', results.secondaryTeachers],
        [],
        ['الخدمات الصحية'],
        ['عدد المستشفيات', results.hospitals],
        ['عدد المراكز الصحية', results.healthCenters],
        ['عدد الأطباء', results.doctors],
        ['عدد الأسرّة', results.hospitalBeds],
        ['عدد ذوي المهن الصحية', results.healthProfessionals],
        ['عدد الممرضين', results.nurses],
        ['عدد سيارات الإسعاف', results.ambulances],
        [],
        ['الخدمات الترفيهية والدينية'],
        ['مساحات الملاعب (م²)', results.sportsFields],
        ['مساحات الحدائق (م²)', results.parks],
        ['عدد المساجد', results.mosques],
        ['عدد مراكز الشباب', results.youthCenters],
    ];

    // Create worksheet
    const ws = XLSX.utils.aoa_to_sheet(data);

    // Add worksheet to workbook
    XLSX.utils.book_append_sheet(wb, ws, 'التقرير');

    // Save file
    const filename = `تقرير_${cityName}_${formatDateForFilename(lastCalculation)}.xlsx`;
    XLSX.writeFile(wb, filename);
}

// ==============================================
// إعادة التعيين - Reset
// ==============================================

/**
 * إعادة تعيين جميع الحقول
 * Reset all fields
 */
function resetForm() {
    elements.cityName.value = window.i18n.currentLang === 'ar' ? 'المدينة النموذجية' : 'Model City';
    elements.population.value = '';
    elements.familySize.value = '';
    elements.urbanPopulation.value = '';
    elements.resultsSection.classList.add('hidden');

    // Reset state
    state.results = {};
    state.lastCalculation = null;

    // Clear saved input data from localStorage
    localStorage.removeItem('inputData');
}

// ==============================================
// Theme Toggle - تبديل الوضع الليلي
// ==============================================

function toggleTheme() {
    const currentTheme = document.documentElement.getAttribute('data-theme');
    const newTheme = currentTheme === 'dark' ? 'light' : 'dark';

    document.documentElement.setAttribute('data-theme', newTheme);
    localStorage.setItem('theme', newTheme);

    // Update button emoji
    elements.themeToggle.textContent = newTheme === 'dark' ? '☀️' : '🌙';
}

// Load saved theme
function loadTheme() {
    const savedTheme = localStorage.getItem('theme') || 'light';
    document.documentElement.setAttribute('data-theme', savedTheme);
    elements.themeToggle.textContent = savedTheme === 'dark' ? '☀️' : '🌙';
}

// ==============================================
// مساعدات - Utility Functions
// ==============================================

/**
 * تنسيق الأرقام
 * Format numbers with commas and 2 decimal places
 */
/**
 * تنسيق الأرقام
 * Format numbers with commas and 2 decimal places
 */
function formatNumber(num) {
    if (num === null || num === undefined) return '0';
    return num.toLocaleString(window.i18n.currentLang === 'ar' ? 'ar-EG' : 'en-US', {
        minimumFractionDigits: 0,
        maximumFractionDigits: 0
    });
}

/**
 * تنسيق التاريخ
 * Format date
 */
function formatDate(date) {
    if (!date) return '';
    return new Intl.DateTimeFormat(window.i18n.currentLang === 'ar' ? 'ar-EG' : 'en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    }).format(date);
}

/**
 * تنسيق التاريخ لاسم الملف
 * Format date for filename
 */
function formatDateForFilename(date) {
    if (!date) return 'report';
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
}

/**
 * التحقق من وجود البيانات المحفوظة في URL
 * Check for saved data in URL parameters
 */
function loadFromURL() {
    const params = new URLSearchParams(window.location.search);

    if (params.has('city')) {
        elements.cityName.value = decodeURIComponent(params.get('city'));
    }
    if (params.has('pop')) {
        elements.population.value = params.get('pop');
    }
    if (params.has('fam')) {
        elements.familySize.value = params.get('fam');
    }
    if (params.has('house')) {
        elements.currentHousing.value = params.get('house');
    }

    // Auto-calculate if all parameters are present
    if (params.has('pop') && params.has('fam')) {
        setTimeout(() => calculateRequirements(), 500);
    }
}

// ==============================================
// Modal Management - إدارة النوافذ المنبثقة
// ==============================================

/**
 * فتح نافذة منبثقة
 * Open a modal
 */
function openModal(modal) {
    modal.classList.remove('hidden');
    document.body.style.overflow = 'hidden';
}

/**
 * إغلاق نافذة منبثقة
 * Close a modal
 */
function closeModal(modal) {
    modal.classList.add('hidden');
    document.body.style.overflow = 'auto';
}

// ==============================================
// Event Listeners - مستمعي الأحداث
// ==============================================

function initializeEventListeners() {
    // Calculate button
    elements.calculateBtn.addEventListener('click', calculateRequirements);

    // Reset button
    elements.resetBtn.addEventListener('click', resetForm);

    // Print button
    elements.printBtn.addEventListener('click', printReport);

    // Export Excel button
    elements.exportExcelBtn.addEventListener('click', exportToExcel);

    // Share button
    elements.shareBtn.addEventListener('click', () => {
        if (window.sharingManager) {
            window.sharingManager.createShareLink();
        }
    });

    // QR button
    elements.qrBtn.addEventListener('click', () => {
        if (window.sharingManager) {
            window.sharingManager.generateQRCode();
        }
    });

    // Save button
    elements.saveBtn.addEventListener('click', () => {
        if (window.storageManager) {
            window.storageManager.saveReport(state);
        }
    });

    // Dashboard button
    elements.dashboardBtn.addEventListener('click', () => {
        window.location.href = 'dashboard.html';
    });

    // Gaps button - navigate to gaps page
    elements.calculateGapsBtn.addEventListener('click', () => {
        window.location.href = 'gaps.html';
    });

    // Theme toggle
    elements.themeToggle.addEventListener('click', toggleTheme);

    // Close modals
    document.querySelectorAll('.modal-close').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const modal = e.target.closest('.modal');
            closeModal(modal);
        });
    });

    // Close modals on backdrop click
    document.querySelectorAll('.modal').forEach(modal => {
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                closeModal(modal);
            }
        });
    });

    // Enter key to calculate
    [elements.population, elements.familySize].forEach(input => {
        input.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                calculateRequirements();
            }
        });
    });
}

// ==============================================
// تهيئة التطبيق - App Initialization
// ==============================================

/**
 * حفظ البيانات المدخلة في localStorage
 * Save input data to localStorage
 */
function saveInputData() {
    const inputData = {
        cityName: elements.cityName.value,
        population: elements.population.value,
        familySize: elements.familySize.value,
        urbanPopulation: elements.urbanPopulation.value
    };
    localStorage.setItem('inputData', JSON.stringify(inputData));
}

/**
 * استعادة البيانات المدخلة من localStorage
 * Restore input data from localStorage
 */
function restoreInputData() {
    try {
        const savedData = localStorage.getItem('inputData');
        if (savedData) {
            const inputData = JSON.parse(savedData);
            if (inputData.cityName) elements.cityName.value = inputData.cityName;
            if (inputData.population) elements.population.value = inputData.population;
            if (inputData.familySize) elements.familySize.value = inputData.familySize;
            if (inputData.urbanPopulation) elements.urbanPopulation.value = inputData.urbanPopulation;
            console.log('✅ تم استعادة البيانات المحفوظة');
        }
    } catch (error) {
        console.error('خطأ في استعادة البيانات:', error);
    }
}


function initializeApp() {
    console.log('🚀 تطبيق حاسبة احتياجات الخدمات الأساسية');

    // Theme and Language are handled by their respective managers' constructors
    // Just hook up the buttons

    // Initialize event listeners
    initializeEventListeners();

    // Hook up Language Toggle
    const langBtn = document.getElementById('langToggle');
    if (langBtn) {
        // Set initial text
        langBtn.textContent = window.i18n.currentLang === 'ar' ? '🌐 EN' : '🌐 AR';

        langBtn.addEventListener('click', () => {
            const newLang = window.i18n.toggleLanguage();
            langBtn.textContent = newLang === 'ar' ? '🌐 EN' : '🌐 AR';

            // Re-calculate if results are showing to translate them (or reload page)
            // For now, simpler to reload or just let the dynamic text update
            // But results generated in JS need re-generation
            if (!elements.resultsSection.classList.contains('hidden')) {
                displayResults();
            }
        });
    }

    // Hook up Theme Toggle (Override existing listener if any)
    const themeBtn = document.getElementById('themeToggle');
    if (themeBtn) {
        themeBtn.addEventListener('click', () => {
            const mode = window.themeManager.toggleMode();
            themeBtn.textContent = mode === 'dark' ? '☀️' : '🌙';
        });
    }

    // Hook up Theme Settings
    const themeSettingsBtn = document.getElementById('themeSettingsBtn');
    if (themeSettingsBtn) {
        themeSettingsBtn.addEventListener('click', () => {
            const modal = document.getElementById('themeModal');
            if (modal) openModal(modal); // Using existing openModal function from app.js
        });
    }

    // Add input listeners to save data
    [elements.cityName, elements.population, elements.familySize, elements.urbanPopulation].forEach(input => {
        input.addEventListener('input', saveInputData);
    });

    // Load data from URL if present
    loadFromURL();

    // If no URL params, restore saved data
    if (!window.location.search) {
        restoreInputData();
    }

    console.log('✅ التطبيق جاهز للاستخدام');
}

// Start the app when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initializeApp);
} else {
    initializeApp();
}

