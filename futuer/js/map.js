/**
 * map.js - Leaflet Map Integration
 */

const elements = {
    addMarkerBtn: document.getElementById('addMarkerBtn'),
    toggleHeatmapBtn: document.getElementById('toggleHeatmapBtn'),
    resetMapBtn: document.getElementById('resetMapBtn'),

    homeBtn: document.getElementById('homeBtn'),
    dashboardBtn: document.getElementById('dashboardBtn'),
    themeSettingsBtn: document.getElementById('themeSettingsBtn'),
    themeToggle: document.getElementById('themeToggle')
};

let map;
let markers = [];

// Default center (Generic Middle East center, e.g. Baghdad or just default)
const defaultCenter = [33.3152, 44.3661]; // Baghdad
const defaultZoom = 13;

function init() {
    initMap();
    setupEventListeners();
}

function initMap() {
    // Initialize Map
    map = L.map('map').setView(defaultCenter, defaultZoom);

    // Tiles (OpenStreetMap)
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
    }).addTo(map);

    // Feature: Add a circle representing the 'Service Radius' of the city center
    L.circle(defaultCenter, {
        color: 'var(--color-primary)', // Use CSS var? No, JS needs hex unless we compute it.
        fillColor: '#3b82f6',
        fillOpacity: 0.2,
        radius: 3000
    }).addTo(map).bindPopup("منطقة الخدمة المركزية");

    // Check if we have saved markers
    loadMarkers();
}

function loadMarkers() {
    const saved = localStorage.getItem('mapMarkers');
    if (saved) {
        const markerData = JSON.parse(saved);
        markerData.forEach(m => addMarkerToMap(m.lat, m.lng, m.title));
    }
}

function addMarkerToMap(lat, lng, title) {
    const marker = L.marker([lat, lng]).addTo(map);

    // Popup Content
    const popupContent = `
        <div style="text-align: center;">
            <strong>${title}</strong><br>
            <button onclick="removeMarker(${lat}, ${lng})" style="margin-top:5px; color:red; border:none; background:none; cursor:pointer;">❌ حذف</button>
        </div>
    `;

    marker.bindPopup(popupContent);
    markers.push({ lat, lng, title, ref: marker });
}

// Global function for popup interaction
window.removeMarker = function (lat, lng) {
    const index = markers.findIndex(m => m.lat === lat && m.lng === lng);
    if (index !== -1) {
        map.removeLayer(markers[index].ref);
        markers.splice(index, 1);
        saveMarkers();
    }
};

function saveMarkers() {
    const data = markers.map(m => ({ lat: m.lat, lng: m.lng, title: m.title }));
    localStorage.setItem('mapMarkers', JSON.stringify(data));
}

function handleAddMarker() {
    // Interactive mode: Click map to add
    alert('انقر على الخريطة لإضافة علامة.');

    map.once('click', function (e) {
        const title = prompt("أدخل اسم الموقع (مثال: مدرسة، مستشفى...):", "موقع خدمة جديد");
        if (title) {
            addMarkerToMap(e.latlng.lat, e.latlng.lng, title);
            saveMarkers();
        }
    });
}

function handleReset() {
    map.setView(defaultCenter, defaultZoom);
}

function setupEventListeners() {
    elements.addMarkerBtn.addEventListener('click', handleAddMarker);
    elements.resetBtn.addEventListener('click', handleReset);

    elements.homeBtn.addEventListener('click', () => window.location.href = 'index.html');
    elements.dashboardBtn.addEventListener('click', () => window.location.href = 'dashboard.html');

    // Fix map rendering issues if hidden initially or resized
    setTimeout(() => { map.invalidateSize(); }, 500);

    // Theme Modal events...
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
