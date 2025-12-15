// ==============================================
// نظام الرسوم البيانية التفاعلية
// Interactive Charts System using Chart.js
// ==============================================

class ChartsManager {
    constructor() {
        this.charts = {};
        this.colors = {
            primary: '#2563eb',
            success: '#10b981',
            warning: '#f59e0b',
            danger: '#ef4444',
            info: '#3b82f6',
            purple: '#8b5cf6',
            pink: '#ec4899',
            teal: '#14b8a6',
            orange: '#f97316',
            cyan: '#06b6d4'
        };
    }

    /**
     * إنشاء مخطط دائري
     * Create pie chart
     */
    createPieChart(canvasId, labels, data, title = '') {
        const ctx = document.getElementById(canvasId);
        if (!ctx) return null;

        // تدمير المخطط القديم إن وجد
        if (this.charts[canvasId]) {
            this.charts[canvasId].destroy();
        }

        const backgroundColors = [
            this.colors.primary,
            this.colors.success,
            this.colors.warning,
            this.colors.purple,
            this.colors.teal,
            this.colors.pink,
            this.colors.orange,
            this.colors.cyan
        ];

        this.charts[canvasId] = new Chart(ctx, {
            type: 'pie',
            data: {
                labels: labels,
                datasets: [{
                    data: data,
                    backgroundColor: backgroundColors,
                    borderWidth: 2,
                    borderColor: '#fff'
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: true,
                plugins: {
                    legend: {
                        position: 'bottom',
                        labels: {
                            font: {
                                family: 'Cairo',
                                size: 12
                            },
                            padding: 15,
                            usePointStyle: true
                        }
                    },
                    title: {
                        display: title ? true : false,
                        text: title,
                        font: {
                            family: 'Cairo',
                            size: 16,
                            weight: 'bold'
                        }
                    },
                    tooltip: {
                        bodyFont: {
                            family: 'Cairo'
                        },
                        callbacks: {
                            label: function (context) {
                                const label = context.label || '';
                                const value = context.parsed || 0;
                                const total = context.dataset.data.reduce((a, b) => a + b, 0);
                                const percentage = ((value / total) * 100).toFixed(1);
                                return `${label}: ${value.toLocaleString('ar-EG')} (${percentage}%)`;
                            }
                        }
                    }
                }
            }
        });

        return this.charts[canvasId];
    }

    /**
     * إنشاء مخطط شريطي
     * Create bar chart
     */
    createBarChart(canvasId, labels, data, title = '', isHorizontal = false) {
        const ctx = document.getElementById(canvasId);
        if (!ctx) return null;

        if (this.charts[canvasId]) {
            this.charts[canvasId].destroy();
        }

        this.charts[canvasId] = new Chart(ctx, {
            type: 'bar',
            data: {
                labels: labels,
                datasets: [{
                    label: 'القيمة',
                    data: data,
                    backgroundColor: this.colors.primary,
                    borderColor: this.colors.primary,
                    borderWidth: 1
                }]
            },
            options: {
                indexAxis: isHorizontal ? 'y' : 'x',
                responsive: true,
                maintainAspectRatio: true,
                plugins: {
                    legend: {
                        display: false
                    },
                    title: {
                        display: title ? true : false,
                        text: title,
                        font: {
                            family: 'Cairo',
                            size: 16,
                            weight: 'bold'
                        }
                    },
                    tooltip: {
                        bodyFont: {
                            family: 'Cairo'
                        },
                        callbacks: {
                            label: function (context) {
                                return `القيمة: ${context.parsed.y.toLocaleString('ar-EG')}`;
                            }
                        }
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        ticks: {
                            font: {
                                family: 'Cairo'
                            }
                        }
                    },
                    x: {
                        ticks: {
                            font: {
                                family: 'Cairo',
                                size: 10
                            }
                        }
                    }
                }
            }
        });

        return this.charts[canvasId];
    }

    /**
     * إنشاء مخطط شريطي مزدوج (مقارنة)
     * Create comparison bar chart
     */
    createComparisonBarChart(canvasId, labels, currentData, requiredData) {
        const ctx = document.getElementById(canvasId);
        if (!ctx) return null;

        if (this.charts[canvasId]) {
            this.charts[canvasId].destroy();
        }

        this.charts[canvasId] = new Chart(ctx, {
            type: 'bar',
            data: {
                labels: labels,
                datasets: [
                    {
                        label: 'الحالي',
                        data: currentData,
                        backgroundColor: this.colors.info,
                        borderColor: this.colors.info,
                        borderWidth: 1
                    },
                    {
                        label: 'المطلوب',
                        data: requiredData,
                        backgroundColor: this.colors.success,
                        borderColor: this.colors.success,
                        borderWidth: 1
                    }
                ]
            },
            options: {
                indexAxis: 'y',
                responsive: true,
                maintainAspectRatio: true,
                plugins: {
                    legend: {
                        position: 'top',
                        labels: {
                            font: {
                                family: 'Cairo',
                                size: 12
                            },
                            padding: 15,
                            usePointStyle: true
                        }
                    },
                    tooltip: {
                        bodyFont: {
                            family: 'Cairo'
                        },
                        callbacks: {
                            label: function (context) {
                                return `${context.dataset.label}: ${context.parsed.x.toLocaleString('ar-EG')}`;
                            }
                        }
                    }
                },
                scales: {
                    x: {
                        beginAtZero: true,
                        stacked: false,
                        ticks: {
                            font: {
                                family: 'Cairo'
                            }
                        }
                    },
                    y: {
                        stacked: false,
                        ticks: {
                            font: {
                                family: 'Cairo',
                                size: 10
                            }
                        }
                    }
                }
            }
        });

        return this.charts[canvasId];
    }

    /**
     * إنشاء مخطط الفجوات
     * Create gaps chart
     */
    createGapsChart(canvasId, labels, gapsData) {
        const ctx = document.getElementById(canvasId);
        if (!ctx) return null;

        if (this.charts[canvasId]) {
            this.charts[canvasId].destroy();
        }

        // تلوين الفجوات (أحمر للسلبي، أخضر للإيجابي)
        const backgroundColors = gapsData.map(value =>
            value < 0 ? this.colors.danger : this.colors.success
        );

        this.charts[canvasId] = new Chart(ctx, {
            type: 'bar',
            data: {
                labels: labels,
                datasets: [{
                    label: 'الفجوة',
                    data: gapsData,
                    backgroundColor: backgroundColors,
                    borderColor: backgroundColors,
                    borderWidth: 1
                }]
            },
            options: {
                indexAxis: 'y',
                responsive: true,
                maintainAspectRatio: true,
                plugins: {
                    legend: {
                        display: false
                    },
                    tooltip: {
                        bodyFont: {
                            family: 'Cairo'
                        },
                        callbacks: {
                            label: function (context) {
                                const value = context.parsed.x;
                                const sign = value < 0 ? '-' : '+';
                                return `الفجوة: ${sign}${Math.abs(value).toLocaleString('ar-EG')}`;
                            }
                        }
                    }
                },
                scales: {
                    x: {
                        beginAtZero: true,
                        ticks: {
                            font: {
                                family: 'Cairo'
                            }
                        }
                    },
                    y: {
                        ticks: {
                            font: {
                                family: 'Cairo',
                                size: 10
                            }
                        }
                    }
                }
            }
        });

        return this.charts[canvasId];
    }

    /**
     * إنشاء مخططات صفحة الاحتياجات
     * Create charts for needs page
     */
    createServicesCharts(results) {
        // مخطط دائري - توزيع الخدمات الرئيسية
        const categories = ['السكن', 'المرافق', 'التعليم', 'الصحة', 'الترفيه'];
        const values = [
            results.requiredHousing || 0,
            (results.waste || 0) + (results.drinkingWater || 0) + (results.electricity || 0),
            (results.primaryClasses || 0) + (results.secondaryClasses || 0),
            (results.hospitals || 0) + (results.healthCenters || 0) + (results.doctors || 0),
            (results.sportsFields || 0) + (results.parks || 0)
        ];

        this.createPieChart('servicesDistributionChart', categories, values);

        // مخطط شريطي - مقارنة الخدمات
        const detailedLabels = [
            'المساكن',
            'النفايات (طن)',
            'مياه الشرب (م³)',
            'المجاري (م³)',
            'الكهرباء',
            'شعب ابتدائي',
            'شعب ثانوي',
            'مستشفيات',
            'مراكز صحية',
            'ملاعب (م²)',
            'حدائق (م²)'
        ];

        const detailedValues = [
            results.requiredHousing || 0,
            results.waste || 0,
            results.drinkingWater || 0,
            results.sewerWater || 0,
            results.electricity || 0,
            results.primaryClasses || 0,
            results.secondaryClasses || 0,
            results.hospitals || 0,
            results.healthCenters || 0,
            Math.round((results.sportsFields || 0) / 1000), // تحويل إلى آلاف
            Math.round((results.parks || 0) / 1000) // تحويل إلى آلاف
        ];

        this.createBarChart('servicesComparisonChart', detailedLabels, detailedValues, '', true);
    }

    /**
     * إنشاء مخططات صفحة الفجوات
     * Create charts for gaps page
     */
    createGapsCharts(labels, currentValues, requiredValues, gaps) {
        // مخطط المقارنة
        this.createComparisonBarChart('comparisonChart', labels, currentValues, requiredValues);

        // مخطط الفجوات
        this.createGapsChart('gapsChart', labels, gaps);
    }

    /**
     * تحديث مخطط موجود
     * Update existing chart
     */
    updateChart(chartId, newData) {
        if (this.charts[chartId]) {
            this.charts[chartId].data.datasets[0].data = newData;
            this.charts[chartId].update();
        }
    }

    /**
     * حذف مخطط
     * Destroy chart
     */
    destroyChart(chartId) {
        if (this.charts[chartId]) {
            this.charts[chartId].destroy();
            delete this.charts[chartId];
        }
    }

    /**
     * حذف جميع المخططات
     * Destroy all charts
     */
    destroyAll() {
        Object.keys(this.charts).forEach(chartId => {
            this.destroyChart(chartId);
        });
    }
}

// تهيئة مدير المخططات
window.chartsManager = new ChartsManager();
