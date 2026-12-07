(() => {
    let watchId = null;
    let userMarker = null;
    let accuracyCircle = null;
    let lastCoords = null;
    let isTracking = false;
    let hasCenteredOnce = false;
    let activeButtons = [];

    function haversineMeters(lat1, lon1, lat2, lon2) {
        const R = 6371000;
        const toRad = (d) => (d * Math.PI) / 180;
        const dLat = toRad(lat2 - lat1);
        const dLon = toRad(lon2 - lon1);
        const a = Math.sin(dLat / 2) ** 2 +
                  Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
        return 2 * R * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    }

    function formatDist(m) {
        return m < 1000 ? `${Math.round(m)} m` : `${(m / 1000).toFixed(1)} km`;
    }

    function notify(msg) {
        if (typeof showToast === 'function') {
            showToast(msg);
        } else {
            console.log('[RotaKur GPS]', msg);
        }
    }

    function injectStyles() {
        if (document.getElementById('rk-gps-style')) return;
        const style = document.createElement('style');
        style.id = 'rk-gps-style';
        style.textContent = `
            .rk-gps-dot-wrap {
                position: relative;
                width: 22px;
                height: 22px;
                display: flex;
                align-items: center;
                justify-content: center;
            }
            .rk-gps-pulse {
                position: absolute;
                width: 22px;
                height: 22px;
                border-radius: 50%;
                background: rgba(37, 99, 235, 0.35);
                animation: rkGpsPulse 1.8s ease-out infinite;
            }
            .rk-gps-core {
                position: relative;
                width: 14px;
                height: 14px;
                border-radius: 50%;
                background: #2563EB;
                border: 3px solid #FFFFFF;
                box-shadow: 0 2px 8px rgba(37, 99, 235, 0.55);
            }
            @keyframes rkGpsPulse {
                0% { transform: scale(0.9); opacity: 0.9; }
                100% { transform: scale(2.8); opacity: 0; }
            }
            #rk-gps-btn {
                position: absolute;
                right: 12px;
                bottom: 16px;
                z-index: 800;
                width: 42px;
                height: 42px;
                border-radius: 14px;
                border: 1px solid rgba(15, 23, 42, 0.12);
                background: rgba(255, 255, 255, 0.95);
                color: #0F172A;
                box-shadow: 0 6px 18px rgba(15, 23, 42, 0.18);
                cursor: pointer;
                display: flex;
                align-items: center;
                justify-content: center;
                transition: all 0.2s ease;
            }
            html.dark #rk-gps-btn {
                background: rgba(20, 27, 45, 0.94);
                color: #F8FAFC;
                border-color: rgba(255, 255, 255, 0.12);
            }
            #rk-gps-btn.active, .rk-gps-active-btn {
                background: #2563EB !important;
                color: #FFFFFF !important;
                border-color: #2563EB !important;
            }
            #rk-gps-hud {
                position: absolute;
                left: 12px;
                bottom: 16px;
                right: 64px;
                z-index: 800;
                background: rgba(255, 255, 255, 0.95);
                color: #0F172A;
                border: 1px solid rgba(15, 23, 42, 0.1);
                border-radius: 14px;
                padding: 8px 10px;
                box-shadow: 0 6px 18px rgba(15, 23, 42, 0.16);
                display: none;
                align-items: center;
                justify-content: space-between;
                gap: 8px;
                font-size: 11.5px;
                backdrop-filter: blur(8px);
            }
            html.dark #rk-gps-hud {
                background: rgba(20, 27, 45, 0.94);
                color: #F1F5F9;
                border-color: rgba(255, 255, 255, 0.12);
            }
            #rk-gps-hud.visible { display: flex; }
            .rk-hud-action {
                border: none;
                border-radius: 8px;
                padding: 5px 8px;
                font-size: 11px;
                font-weight: 700;
                cursor: pointer;
                white-space: nowrap;
            }
        `;
        document.head.appendChild(style);
    }

    function setButtonsState(active) {
        activeButtons.forEach(btn => {
            btn.classList.toggle('active', active);
            btn.classList.toggle('rk-gps-active-btn', active);
            btn.title = active ? 'Canlı konum takibini kapat' : 'Konumumu haritada göster';
        });
    }

    function getNearestStopInfo(lat, lng) {
        if (typeof getActiveRoute !== 'function') return null;
        const route = getActiveRoute();
        if (!route || !Array.isArray(route.stops)) return null;

        let nearest = null;
        let bestDist = Infinity;

        route.stops.forEach(s => {
            const v = s.type === 'mola' && Array.isArray(s.venues) ? s.venues[s.selectedVenueIdx || 0] : null;
            const sLat = v ? v.lat : s.lat;
            const sLng = v ? v.lng : s.lng;
            if (typeof sLat !== 'number' || typeof sLng !== 'number') return;

            const d = haversineMeters(lat, lng, sLat, sLng);
            if (d < bestDist) {
                bestDist = d;
                nearest = { title: v ? v.name : s.title, lat: sLat, lng: sLng, dist: d };
            }
        });
        return nearest;
    }

    function updateHUD(lat, lng) {
        const hud = document.getElementById('rk-gps-hud');
        if (!hud) return;

        const nearest = getNearestStopInfo(lat, lng);
        const textEl = hud.querySelector('#rk-gps-hud-text');
        const navBtn = hud.querySelector('#rk-gps-nav-btn');

        if (nearest) {
            textEl.innerHTML = `<div style="font-weight:700;color:#2563EB;">📍 Konumun Aktif</div>
                <div style="opacity:0.85;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">En yakın: <b>${nearest.title}</b> (${formatDist(nearest.dist)})</div>`;
            navBtn.style.display = 'inline-block';
            navBtn.onclick = (e) => {
                e.stopPropagation();
                window.open(`https://www.google.com/maps/dir/?api=1&origin=${lat},${lng}&destination=${nearest.lat},${nearest.lng}&travelmode=walking`, '_blank');
            };
        } else {
            textEl.innerHTML = `<div style="font-weight:700;color:#2563EB;">📍 Konumun Aktif</div>
                <div style="opacity:0.8;">Haritada canlı takip ediliyor</div>`;
            navBtn.style.display = 'none';
        }
        hud.classList.add('visible');
    }

    function drawLocationOnMap(lat, lng, accuracy) {
        if (typeof map === 'undefined' || !map || typeof L === 'undefined') return;

        const radius = Math.min(Math.max(accuracy || 25, 15), 250);
        if (!accuracyCircle) {
            accuracyCircle = L.circle([lat, lng], {
                radius,
                color: '#2563EB',
                weight: 1,
                fillColor: '#3B82F6',
                fillOpacity: 0.16,
                interactive: false
            }).addTo(map);
        } else {
            accuracyCircle.setLatLng([lat, lng]);
            accuracyCircle.setRadius(radius);
        }

        const icon = L.divIcon({
            className: '',
            html: '<div class="rk-gps-dot-wrap"><div class="rk-gps-pulse"></div><div class="rk-gps-core"></div></div>',
            iconSize: [22, 22],
            iconAnchor: [11, 11]
        });

        if (!userMarker) {
            userMarker = L.marker([lat, lng], { icon, zIndexOffset: 1000 }).addTo(map);
            userMarker.bindPopup('<b>📍 Şu an buradasın</b>');
        } else {
            userMarker.setLatLng([lat, lng]);
        }

        if (!hasCenteredOnce) {
            hasCenteredOnce = true;
            map.flyTo([lat, lng], 15, { duration: 0.9 });
        }

        updateHUD(lat, lng);
    }

    function stopTracking() {
        if (watchId !== null) {
            navigator.geolocation.clearWatch(watchId);
            watchId = null;
        }
        isTracking = false;
        hasCenteredOnce = false;
        setButtonsState(false);

        if (typeof map !== 'undefined' && map) {
            if (userMarker) { map.removeLayer(userMarker); userMarker = null; }
            if (accuracyCircle) { map.removeLayer(accuracyCircle); accuracyCircle = null; }
        }
        const hud = document.getElementById('rk-gps-hud');
        if (hud) hud.classList.remove('visible');
        notify('Konum takibi kapatıldı');
    }

    function startTracking() {
        if (!navigator.geolocation) {
            notify('Tarayıcın konum özelliğini desteklemiyor.');
            return;
        }
        if (!window.isSecureContext && location.hostname !== 'localhost' && location.hostname !== '127.0.0.1') {
            notify('GPS sadece güvenli (HTTPS) Vercel linkinde çalışır.');
            return;
        }

        // Harita sekmesine geç (başka sekmedeysek)
        if (typeof switchTab === 'function') {
            try { switchTab('map'); } catch {}
        }

        isTracking = true;
        hasCenteredOnce = false;
        setButtonsState(true);
        notify('📍 Konumun bulunuyor...');

        watchId = navigator.geolocation.watchPosition(
            (pos) => {
                const { latitude, longitude, accuracy } = pos.coords;
                lastCoords = { lat: latitude, lng: longitude };
                drawLocationOnMap(latitude, longitude, accuracy);
            },
            (err) => {
                isTracking = false;
                setButtonsState(false);
                if (watchId !== null) {
                    navigator.geolocation.clearWatch(watchId);
                    watchId = null;
                }
                if (err.code === 1) {
                    notify('Konum izni verilmedi. Tarayıcı/telefon ayarından konum iznini aç.');
                } else if (err.code === 2) {
                    notify('GPS sinyali alınamadı. Telefonun konum servisi açık mı?');
                } else {
                    notify('Konum alma zaman aşımına uğradı, tekrar dene.');
                }
            },
            { enableHighAccuracy: true, timeout: 12000, maximumAge: 5000 }
        );
    }

    function toggleGPS(e) {
        if (e) {
            e.preventDefault();
            e.stopPropagation();
        }
        if (isTracking) {
            // Zaten aktifse ve harita uzaklaştıysa önce merkeze odakla, ikinci basışta kapat
            if (lastCoords && typeof map !== 'undefined' && map) {
                const center = map.getCenter();
                if (haversineMeters(center.lat, center.lng, lastCoords.lat, lastCoords.lng) > 120) {
                    map.flyTo([lastCoords.lat, lastCoords.lng], 15, { duration: 0.7 });
                    return;
                }
            }
            stopTracking();
        } else {
            startTracking();
        }
    }

    async function createAIRouteFromHere(e) {
        e.stopPropagation();
        if (!lastCoords) return;
        notify('Bulunduğun semt tespit ediliyor...');
        try {
            const url = `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lastCoords.lat}&lon=${lastCoords.lng}&accept-language=tr`;
            const res = await fetch(url);
            const data = await res.json();
            const addr = data.address || {};
            const area = addr.suburb || addr.neighbourhood || addr.town || addr.city_district || addr.county || 'İstanbul';
            const city = addr.province || addr.city || '';
            const label = city && !area.includes(city) ? `${area}, ${city}` : area;

            const aiFab = document.getElementById('rk-ai-fab');
            if (aiFab) aiFab.click();
            setTimeout(() => {
                const input = document.getElementById('rk-ai-place');
                if (input) {
                    input.value = `${label} çevresi`;
                    input.focus();
                }
            }, 150);
        } catch {
            notify('Semt adı alınamadı, manuel yazabilirsin.');
        }
    }

    function mountGPSControls() {
        const mapEl = document.getElementById('leaflet-map');
        if (!mapEl) return;

        // 1. Harita kapsayıcısında zaten var olan boş konum/locate butonunu yakala ve canlandır
        const container = mapEl.parentElement || mapEl;
        const existingBtns = container.querySelectorAll('button');
        existingBtns.forEach(btn => {
            if (btn.id === 'rk-gps-btn' || btn.dataset.rkGpsBound) return;
            const html = (btn.innerHTML + ' ' + (btn.title || '') + ' ' + (btn.id || '') + ' ' + (btn.getAttribute('aria-label') || '')).toLowerCase();
            if (/locate|crosshair|gps|konumum|my-location/.test(html)) {
                btn.dataset.rkGpsBound = '1';
                btn.onclick = toggleGPS;
                activeButtons.push(btn);
            }
        });

        // 2. Harita içine her zaman erişilebilir temiz GPS butonu ve canlı bilgi çubuğu ekle
        if (!document.getElementById('rk-gps-btn')) {
            if (getComputedStyle(mapEl).position === 'static') {
                mapEl.style.position = 'relative';
            }

            const btn = document.createElement('button');
            btn.id = 'rk-gps-btn';
            btn.type = 'button';
            btn.title = 'Konumumu haritada göster';
            btn.innerHTML = `
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round">
                    <line x1="2" x2="5" y1="12" y2="12"></line>
                    <line x1="19" x2="22" y1="12" y2="12"></line>
                    <line x1="12" x2="12" y1="2" y2="5"></line>
                    <line x1="12" x2="12" y1="19" y2="22"></line>
                    <circle cx="12" cy="12" r="7"></circle>
                    <circle cx="12" cy="12" r="2.2" fill="currentColor"></circle>
                </svg>
            `;
            btn.addEventListener('click', toggleGPS);
            mapEl.appendChild(btn);
            activeButtons.push(btn);

            const hud = document.createElement('div');
            hud.id = 'rk-gps-hud';
            hud.innerHTML = `
                <div id="rk-gps-hud-text" style="min-width:0;flex:1;"></div>
                <div style="display:flex;gap:5px;flex-shrink:0;">
                    <button id="rk-gps-ai-btn" type="button" class="rk-hud-action" style="background:#0F766E;color:#fff;">✨ Buradan</button>
                    <button id="rk-gps-nav-btn" type="button" class="rk-hud-action" style="background:#2563EB;color:#fff;">🧭 Git</button>
                </div>
            `;
            hud.querySelector('#rk-gps-ai-btn').addEventListener('click', createAIRouteFromHere);
            mapEl.appendChild(hud);

            if (typeof L !== 'undefined' && L.DomEvent) {
                L.DomEvent.disableClickPropagation(btn);
                L.DomEvent.disableClickPropagation(hud);
            }
        }
    }

    function bootGPS() {
        injectStyles();
        mountGPSControls();
        // Kullanıcı başka rotaya geçtiğinde en yakın durak mesafesini otomatik güncelle
        const selector = document.getElementById('map-route-selector');
        if (selector) {
            selector.addEventListener('change', () => {
                if (isTracking && lastCoords) {
                    setTimeout(() => updateHUD(lastCoords.lat, lastCoords.lng), 150);
                }
            });
        }
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', () => setTimeout(bootGPS, 150));
    } else {
        setTimeout(bootGPS, 150);
    }
})();