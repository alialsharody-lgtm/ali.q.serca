// ==============================================
// نظام التخزين - Storage System
// IndexedDB for Offline Storage
// ==============================================

class StorageManager {
    constructor() {
        this.dbName = 'ServicesCalculatorDB';
        this.dbVersion = 1;
        this.storeName = 'reports';
        this.db = null;

        this.initializeDB();
    }

    /**
     * تهيئة قاعدة البيانات
     * Initialize IndexedDB
     */
    async initializeDB() {
        return new Promise((resolve, reject) => {
            const request = indexedDB.open(this.dbName, this.dbVersion);

            request.onerror = () => {
                console.error('فشل فتح قاعدة البيانات');
                reject(request.error);
            };

            request.onsuccess = () => {
                this.db = request.result;
                console.log('تم فتح قاعدة البيانات بنجاح');
                resolve(this.db);
            };

            request.onupgradeneeded = (event) => {
                const db = event.target.result;

                // Create object store if it doesn't exist
                if (!db.objectStoreNames.contains(this.storeName)) {
                    const objectStore = db.createObjectStore(this.storeName, {
                        keyPath: 'id',
                        autoIncrement: true
                    });

                    // Create indexes
                    objectStore.createIndex('cityName', 'cityName', { unique: false });
                    objectStore.createIndex('timestamp', 'timestamp', { unique: false });

                    console.log('تم إنشاء مخزن البيانات');
                }
            };
        });
    }

    /**
     * حفظ تقرير جديد
     * Save a new report
     */
    async saveReport(stateData) {
        if (!this.db) {
            await this.initializeDB();
        }

        const { cityName, population, familySize, currentHousing, results, lastCalculation } = stateData;

        if (!population || !familySize || !results) {
            alert('لا توجد بيانات لحفظها. الرجاء حساب الاحتياجات أولاً.');
            return;
        }

        const report = {
            cityName,
            population,
            familySize,
            currentHousing,
            results,
            timestamp: lastCalculation || new Date(),
            createdAt: new Date()
        };

        return new Promise((resolve, reject) => {
            const transaction = this.db.transaction([this.storeName], 'readwrite');
            const objectStore = transaction.objectStore(this.storeName);
            const request = objectStore.add(report);

            request.onsuccess = () => {
                console.log('تم حفظ التقرير بنجاح');
                alert('✅ تم حفظ التقرير بنجاح');
                resolve(request.result);
            };

            request.onerror = () => {
                console.error('فشل حفظ التقرير');
                alert('❌ فشل حفظ التقرير');
                reject(request.error);
            };
        });
    }

    /**
     * جلب جميع التقارير
     * Get all reports
     */
    async getAllReports() {
        if (!this.db) {
            await this.initializeDB();
        }

        return new Promise((resolve, reject) => {
            const transaction = this.db.transaction([this.storeName], 'readonly');
            const objectStore = transaction.objectStore(this.storeName);
            const request = objectStore.getAll();

            request.onsuccess = () => {
                resolve(request.result);
            };

            request.onerror = () => {
                reject(request.error);
            };
        });
    }

    /**
     * جلب تقرير معين
     * Get a specific report
     */
    async getReport(id) {
        if (!this.db) {
            await this.initializeDB();
        }

        return new Promise((resolve, reject) => {
            const transaction = this.db.transaction([this.storeName], 'readonly');
            const objectStore = transaction.objectStore(this.storeName);
            const request = objectStore.get(id);

            request.onsuccess = () => {
                resolve(request.result);
            };

            request.onerror = () => {
                reject(request.error);
            };
        });
    }

    /**
     * حذف تقرير
     * Delete a report
     */
    async deleteReport(id) {
        if (!this.db) {
            await this.initializeDB();
        }

        return new Promise((resolve, reject) => {
            const transaction = this.db.transaction([this.storeName], 'readwrite');
            const objectStore = transaction.objectStore(this.storeName);
            const request = objectStore.delete(id);

            request.onsuccess = () => {
                console.log('تم حذف التقرير بنجاح');
                resolve();
            };

            request.onerror = () => {
                console.error('فشل حذف التقرير');
                reject(request.error);
            };
        });
    }

    /**
     * تصدير جميع البيانات إلى JSON
     * Export all data to JSON
     */
    async exportToJSON() {
        const reports = await this.getAllReports();

        const dataStr = JSON.stringify(reports, null, 2);
        const dataBlob = new Blob([dataStr], { type: 'application/json' });

        const link = document.createElement('a');
        link.href = URL.createObjectURL(dataBlob);
        link.download = `تقارير_الخدمات_${new Date().toISOString().split('T')[0]}.json`;
        link.click();
    }

    /**
     * استيراد البيانات من JSON
     * Import data from JSON
     */
    async importFromJSON(file) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();

            reader.onload = async (e) => {
                try {
                    const reports = JSON.parse(e.target.result);

                    // Save each report
                    for (const report of reports) {
                        // Remove id to let IndexedDB auto-generate new ones
                        delete report.id;

                        const transaction = this.db.transaction([this.storeName], 'readwrite');
                        const objectStore = transaction.objectStore(this.storeName);
                        await objectStore.add(report);
                    }

                    alert(`✅ تم استيراد ${reports.length} تقرير بنجاح`);
                    resolve(reports.length);
                } catch (error) {
                    console.error('فشل استيراد البيانات:', error);
                    alert('❌ فشل استيراد البيانات');
                    reject(error);
                }
            };

            reader.onerror = () => {
                reject(reader.error);
            };

            reader.readAsText(file);
        });
    }

    /**
     * مسح جميع البيانات
     * Clear all data
     */
    async clearAllData() {
        if (!confirm('هل أنت متأكد من حذف جميع التقارير المحفوظة؟')) {
            return;
        }

        if (!this.db) {
            await this.initializeDB();
        }

        return new Promise((resolve, reject) => {
            const transaction = this.db.transaction([this.storeName], 'readwrite');
            const objectStore = transaction.objectStore(this.storeName);
            const request = objectStore.clear();

            request.onsuccess = () => {
                console.log('تم مسح جميع البيانات');
                alert('✅ تم حذف جميع التقارير');
                resolve();
            };

            request.onerror = () => {
                console.error('فشل مسح البيانات');
                reject(request.error);
            };
        });
    }
}

// Initialize storage manager
window.storageManager = new StorageManager();
