// ==============================================
// نظام المشاركة - Sharing System
// QR Code Generation & Link Sharing
// ==============================================

class SharingManager {
    constructor() {
        this.shareModal = document.getElementById('shareModal');
        this.qrModal = document.getElementById('qrModal');
        this.shareLink = document.getElementById('shareLink');
        this.copyLinkBtn = document.getElementById('copyLinkBtn');
        this.qrContainer = document.getElementById('qrcode');

        this.initializeEventListeners();
    }

    /**
     * إنشاء رابط مشاركة
     * Create shareable link with URL parameters
     */
    createShareLink() {
        const { cityName, population, familySize, currentHousing } = window.state || {};

        if (!population || !familySize) {
            alert('الرجاء حساب الاحتياجات أولاً');
            return;
        }

        // Create URL with parameters
        const params = new URLSearchParams({
            city: cityName,
            pop: population,
            fam: familySize,
            house: currentHousing
        });

        const shareUrl = `${window.location.origin}${window.location.pathname}?${params.toString()}`;

        // Display share link
        this.shareLink.value = shareUrl;
        this.openModal(this.shareModal);
    }

    /**
     * نسخ الرابط إلى الحافظة
     * Copy link to clipboard
     */
    copyLink() {
        this.shareLink.select();
        document.execCommand('copy');

        // Visual feedback
        const originalText = this.copyLinkBtn.textContent;
        this.copyLinkBtn.textContent = '✓ تم النسخ';
        this.copyLinkBtn.style.background = 'linear-gradient(135deg, #10b981, #059669)';
        this.copyLinkBtn.style.color = 'white';

        setTimeout(() => {
            this.copyLinkBtn.textContent = originalText;
            this.copyLinkBtn.style.background = '';
            this.copyLinkBtn.style.color = '';
        }, 2000);

        // Try modern clipboard API
        if (navigator.clipboard) {
            navigator.clipboard.writeText(this.shareLink.value);
        }
    }

    /**
     * إنشاء رمز QR
     * Generate QR Code
     */
    generateQRCode() {
        const { cityName, population, familySize, currentHousing } = window.state || {};

        if (!population || !familySize) {
            alert('الرجاء حساب الاحتياجات أولاً');
            return;
        }

        // Create URL with parameters
        const params = new URLSearchParams({
            city: cityName,
            pop: population,
            fam: familySize,
            house: currentHousing
        });

        const shareUrl = `${window.location.origin}${window.location.pathname}?${params.toString()}`;

        // Clear previous QR code
        this.qrContainer.innerHTML = '';

        // Generate new QR code
        if (typeof QRCode !== 'undefined') {
            new QRCode(this.qrContainer, {
                text: shareUrl,
                width: 256,
                height: 256,
                colorDark: '#2563eb',
                colorLight: '#ffffff',
                correctLevel: QRCode.CorrectLevel.H
            });

            // Open modal
            this.openModal(this.qrModal);
        } else {
            alert('مكتبة QR Code غير متوفرة');
        }
    }

    /**
     * مشاركة عبر Web Share API
     * Share via Web Share API (Mobile)
     */
    async shareViaAPI() {
        const { cityName, population, familySize } = window.state || {};

        if (!population || !familySize) {
            alert('الرجاء حساب الاحتياجات أولاً');
            return;
        }

        const params = new URLSearchParams({
            city: cityName,
            pop: population,
            fam: familySize,
            house: window.state.currentHousing
        });

        const shareUrl = `${window.location.origin}${window.location.pathname}?${params.toString()}`;

        if (navigator.share) {
            try {
                await navigator.share({
                    title: `تقرير احتياجات: ${cityName}`,
                    text: `تقرير احتياجات الخدمات الأساسية لـ ${cityName} (${population.toLocaleString('ar-EG')} نسمة)`,
                    url: shareUrl
                });
            } catch (err) {
                console.log('Share cancelled or failed:', err);
            }
        } else {
            // Fallback to copy link
            this.createShareLink();
        }
    }

    /**
     * فتح نافذة منبثقة
     * Open modal
     */
    openModal(modal) {
        modal.classList.remove('hidden');
        document.body.style.overflow = 'hidden';
    }

    /**
     * إغلاق نافذة منبثقة
     * Close modal
     */
    closeModal(modal) {
        modal.classList.add('hidden');
        document.body.style.overflow = 'auto';
    }

    /**
     * تهيئة مستمعي الأحداث
     * Initialize event listeners
     */
    initializeEventListeners() {
        // Copy link button
        if (this.copyLinkBtn) {
            this.copyLinkBtn.addEventListener('click', () => this.copyLink());
        }
    }
}

// Initialize sharing manager
window.sharingManager = new SharingManager();
