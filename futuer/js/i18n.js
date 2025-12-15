const translations = {
    ar: {
        // Meta
        "app.title": "حاسبة احتياجات الخدمات الأساسية",
        "app.description": "تطبيق ويب تقدمي لحساب احتياجات الخدمات الأساسية للمدن",

        // Navigation
        "nav.home": "🏠 الرئيسية",
        "nav.dashboard": "📊 لوحة التحكم",
        "nav.gaps": "📉 حاسبة الفجوات",

        // Buttons
        "btn.calculate": "🧮 حساب الاحتياجات",
        "btn.calculateGaps": "📊 احسب الفجوات",
        "btn.reset": "🔄 إعادة تعيين",
        "btn.print": "🖨️ طباعة",
        "btn.excel": "📊 Excel",
        "btn.share": "🔗 مشاركة",
        "btn.qr": "📱 QR",
        "btn.save": "💾 حفظ التقرير",
        "btn.install": "تثبيت",
        "btn.copy": "نسخ الرابط",

        // Input Section
        "input.title": "📝 المعلومات الأساسية",
        "input.city": "اسم المدينة",
        "input.population": "عدد السكان (A)",
        "input.familySize": "حجم الأسرة (D)",
        "input.urbanPopulation": "عدد السكان الحضر (U)",
        "input.placeholder.city": "أدخل اسم المدينة...",

        // Results Section
        "results.title": "📈 تقرير الاحتياجات الخدمية",
        "category.housing": "🏘️ خدمات السكن",
        "category.utilities": "💧 المياه والطاقة والنفايات",
        "category.education": "🎓 الخدمات التعليمية",
        "category.health": "🏥 الخدمات الصحية",
        "category.recreation": "⚽ الخدمات الترفيهية والدينية",

        // Result Labels - Housing
        "label.requiredHousing": "عدد المساكن القياسي المطلوبة",
        "label.housingGap": "الفجوة في عدد المساكن",
        "label.housingGapPercent": "نسبة الفجوة",

        // Result Labels - Utilities
        "label.waste": "كمية النفايات المطلوب رفعها يوميًا",
        "label.drinkingWater": "كمية مياه الشرب المطلوبة يوميًا",
        "label.sewerWater": "كمية مياه المجاري الناتجة يوميًا",
        "label.electricity": "كمية الطاقة الكهربائية المطلوبة",

        // Result Labels - Education
        "label.primaryClasses": "عدد الشعب الدراسية للمرحلة الابتدائية",
        "label.secondaryClasses": "عدد الشعب الدراسية للمرحلة الثانوية",
        "label.primaryTeachers": "عدد الكوادر التعليمية للمرحلة الابتدائية",
        "label.secondaryTeachers": "عدد الكوادر التعليمية للمرحلة الثانوية",

        // Result Labels - Health
        "label.hospitals": "عدد المستشفيات العامة المطلوبة",
        "label.healthCenters": "عدد المراكز الصحية المطلوبة",
        "label.doctors": "عدد الأطباء المطلوبين",
        "label.hospitalBeds": "عدد الأسرّة في المستشفيات المطلوبة",
        "label.healthProfessionals": "عدد ذوي المهن الصحية المطلوبة",
        "label.nurses": "عدد الملاكات التمريضية المطلوبة",
        "label.ambulances": "عدد سيارات الإسعاف المطلوبة",

        // Result Labels - Recreation
        "label.sportsFields": "مجموع مساحات الملاعب الرياضية",
        "label.parks": "مجموع مساحات الساحات والحدائق العامة",
        "label.mosques": "عدد المساجد الرئيسية المطلوبة",
        "label.youthCenters": "عدد مراكز الشباب المطلوبة",

        // Common
        "common.city": "المدينة",
        "common.report": "تقرير احتياجات",
        "common.date": "تاريخ الإعداد",

    },
    en: {
        // Meta
        "app.title": "Basic Services Needs Calculator",
        "app.description": "PWA for calculating basic service needs for cities",

        // Navigation
        "nav.home": "🏠 Home",
        "nav.dashboard": "📊 Dashboard",
        "nav.gaps": "📉 Gaps Calculator",

        // Buttons
        "btn.calculate": "🧮 Calculate Needs",
        "btn.calculateGaps": "📊 Calculate Gaps",
        "btn.reset": "🔄 Reset",
        "btn.print": "🖨️ Print",
        "btn.excel": "📊 Excel",
        "btn.share": "🔗 Share",
        "btn.qr": "📱 QR",
        "btn.save": "💾 Save Report",
        "btn.install": "Install",
        "btn.copy": "Copy Link",

        // Input Section
        "input.title": "📝 Basic Information",
        "input.city": "City Name",
        "input.population": "Population (A)",
        "input.familySize": "Family Size (D)",
        "input.urbanPopulation": "Urban Population (U)",
        "input.placeholder.city": "Enter city name...",

        // Results Section
        "results.title": "📈 Service Needs Report",
        "category.housing": "🏘️ Housing Services",
        "category.utilities": "💧 Water, Energy & Waste",
        "category.education": "🎓 Education Services",
        "category.health": "🏥 Health Services",
        "category.recreation": "⚽ Recreation & Religious",

        // Result Labels - Housing
        "label.requiredHousing": "Standard Housing Required",
        "label.housingGap": "Housing Gap",
        "label.housingGapPercent": "Gap Percentage",

        // Result Labels - Utilities
        "label.waste": "Required Daily Waste Removal",
        "label.drinkingWater": "Required Daily Drinking Water",
        "label.sewerWater": "Daily Sewage Production",
        "label.electricity": "Required Electric Power",

        // Result Labels - Education
        "label.primaryClasses": "Primary School Classes",
        "label.secondaryClasses": "Secondary School Classes",
        "label.primaryTeachers": "Primary School Teachers",
        "label.secondaryTeachers": "Secondary School Teachers",

        // Result Labels - Health
        "label.hospitals": "General Hospitals Required",
        "label.healthCenters": "Health Centers Required",
        "label.doctors": "Doctors Required",
        "label.hospitalBeds": "Hospital Beds Required",
        "label.healthProfessionals": "Health Professionals Required",
        "label.nurses": "Nurses Required",
        "label.ambulances": "Ambulances Required",

        // Result Labels - Recreation
        "label.sportsFields": "Total Sports Fields Area",
        "label.parks": "Total Parks & Squares Area",
        "label.mosques": "Main Mosques Required",
        "label.youthCenters": "Youth Centers Required",

        // Common
        "common.city": "City",
        "common.report": "Needs Report",
        "common.date": "Date Prepared",
    }
};

class I18nManager {
    constructor() {
        this.currentLang = localStorage.getItem('lang') || 'ar';
        this.updateDirection();
    }

    setLanguage(lang) {
        if (!translations[lang]) return;
        this.currentLang = lang;
        localStorage.setItem('lang', lang);
        this.updateDirection();
        this.applyTranslations();
    }

    toggleLanguage() {
        const newLang = this.currentLang === 'ar' ? 'en' : 'ar';
        this.setLanguage(newLang);
        return newLang;
    }

    updateDirection() {
        document.documentElement.setAttribute('lang', this.currentLang);
        document.documentElement.setAttribute('dir', this.currentLang === 'ar' ? 'rtl' : 'ltr');
    }

    t(key) {
        return translations[this.currentLang][key] || key;
    }

    applyTranslations() {
        document.querySelectorAll('[data-i18n]').forEach(element => {
            const key = element.getAttribute('data-i18n');
            const translation = this.t(key);

            if (element.tagName === 'INPUT' && element.getAttribute('placeholder')) {
                element.placeholder = translation;
            } else {
                element.textContent = translation;
            }
        });

        // Dispatch event for other components to listen to
        window.dispatchEvent(new CustomEvent('languageChanged', { detail: { lang: this.currentLang } }));
    }
}

const i18n = new I18nManager();
window.i18n = i18n;

// Initialize on load
document.addEventListener('DOMContentLoaded', () => {
    i18n.applyTranslations();
});
