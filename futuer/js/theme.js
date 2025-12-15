
const themes = {
    blue: {
        primary: '#2563eb',
        secondary: '#4f46e5',
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
    },
    green: {
        primary: '#059669',
        secondary: '#10b981',
        background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)'
    },
    purple: {
        primary: '#7c3aed',
        secondary: '#8b5cf6',
        background: 'linear-gradient(135deg, #8b5cf6 0%, #7c3aed 100%)'
    },
    orange: {
        primary: '#ea580c',
        secondary: '#f97316',
        background: 'linear-gradient(135deg, #f97316 0%, #ea580c 100%)'
    }
};

class ThemeManager {
    constructor() {
        this.currentMode = localStorage.getItem('themeMode') || 'light';
        this.currentPalette = localStorage.getItem('themePalette') || 'blue';
        this.init();
    }

    init() {
        this.applyMode(this.currentMode);
        this.applyPalette(this.currentPalette);
    }

    toggleMode() {
        this.currentMode = this.currentMode === 'dark' ? 'light' : 'dark';
        localStorage.setItem('themeMode', this.currentMode);
        this.applyMode(this.currentMode);
        return this.currentMode;
    }

    setPalette(paletteName) {
        if (!themes[paletteName]) return;
        this.currentPalette = paletteName;
        localStorage.setItem('themePalette', paletteName);
        this.applyPalette(paletteName);
    }

    applyMode(mode) {
        document.documentElement.setAttribute('data-theme', mode);
    }

    applyPalette(paletteName) {
        const theme = themes[paletteName];
        if (!theme) return;

        const root = document.documentElement;
        root.style.setProperty('--color-primary', theme.primary);
        root.style.setProperty('--color-secondary', theme.secondary);

        // Only change body background if in light mode or specific design choice
        // For now we keep the gradient consistent or update it
        // document.body.style.background = theme.background;
    }
}

const themeManager = new ThemeManager();
window.themeManager = themeManager;
