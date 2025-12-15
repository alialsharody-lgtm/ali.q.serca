// ==============================================
// PWA Installation Manager
// تثبيت تطبيق الويب التقدمي
// ==============================================

class PWAInstallManager {
    constructor() {
        this.installPrompt = null;
        this.installBanner = document.getElementById('installBanner');
        this.installBtn = document.getElementById('installBtn');
        this.dismissBtn = document.getElementById('dismissBtn');

        this.initializeEventListeners();
        this.checkInstallability();
    }

    /**
     * التحقق من إمكانية التثبيت
     * Check if app can be installed
     */
    checkInstallability() {
        // Check if already installed
        if (window.matchMedia('(display-mode: standalone)').matches) {
            console.log('التطبيق مثبت بالفعل');
            return;
        }

        // Check if dismissed before
        const dismissed = localStorage.getItem('pwa-install-dismissed');
        if (dismissed) {
            const dismissedDate = new Date(dismissed);
            const daysSinceDismissed = (new Date() - dismissedDate) / (1000 * 60 * 60 * 24);

            // Show again after 7 days
            if (daysSinceDismissed < 7) {
                return;
            }
        }

        // Show banner after 10 seconds
        setTimeout(() => {
            this.showInstallBanner();
        }, 10000);
    }

    /**
     * عرض شعار التثبيت
     * Show install banner
     */
    showInstallBanner() {
        if (this.installBanner && this.installPrompt) {
            this.installBanner.classList.remove('hidden');
        }
    }

    /**
     * إخفاء شعار التثبيت
     * Hide install banner
     */
    hideInstallBanner() {
        if (this.installBanner) {
            this.installBanner.classList.add('hidden');
        }
    }

    /**
     * تثبيت التطبيق
     * Install the app
     */
    async installApp() {
        if (!this.installPrompt) {
            alert('التثبيت غير متاح حاليًا');
            return;
        }

        // Show the install prompt
        this.installPrompt.prompt();

        // Wait for the user's response
        const { outcome } = await this.installPrompt.userChoice;

        if (outcome === 'accepted') {
            console.log('تم قبول التثبيت');
        } else {
            console.log('تم رفض التثبيت');
        }

        // Clear the prompt
        this.installPrompt = null;
        this.hideInstallBanner();
    }

    /**
     * رفض التثبيت
     * Dismiss installation
     */
    dismissInstall() {
        this.hideInstallBanner();
        localStorage.setItem('pwa-install-dismissed', new Date().toISOString());
    }

    /**
     * تهيئة مستمعي الأحداث
     * Initialize event listeners
     */
    initializeEventListeners() {
        // Capture the install prompt event
        window.addEventListener('beforeinstallprompt', (e) => {
            // Prevent the default prompt
            e.preventDefault();

            // Store the event for later use
            this.installPrompt = e;

            console.log('حدث التثبيت جاهز');

            // Show install banner
            this.showInstallBanner();
        });

        // Listen for successful installation
        window.addEventListener('appinstalled', () => {
            console.log('تم تثبيت التطبيق بنجاح');
            this.installPrompt = null;
            this.hideInstallBanner();
        });

        // Install button click
        if (this.installBtn) {
            this.installBtn.addEventListener('click', () => this.installApp());
        }

        // Dismiss button click
        if (this.dismissBtn) {
            this.dismissBtn.addEventListener('click', () => this.dismissInstall());
        }
    }
}

// Initialize PWA install manager
window.pwaInstallManager = new PWAInstallManager();
