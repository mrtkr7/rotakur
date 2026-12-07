(() => {
    let watchId = null;
    let userMarker = null;
    let accuracyCircle = null;
    let lastCoords = null;
    let isTracking = false;
    let hasCenteredOnce = false;
    let activeButtons = [];
    let weatherTargets = [];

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
        if (typeof showToast === 'function') showToast(msg);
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
            .rk-gps-active-btn {
                background: #2563EB !important;
                color: #FFFFFF !important;
                border-color: #2563EB !important;
            }
        `;
        document.head.appendChild(style);
    }

    // ==========================================
    // 1. CANLI HAVA DURUMU (Open-Meteo, Ücretsiz)
    // ==========================================
    function getWeatherMood(temp, code, wind) {
        if ([95, 96, 99].includes(code)) return { emoji: '⛈️', mood: 'Fırtınalı' };
        if ([71, 73, 75, 77, 85, 86].includes(code)) return { emoji: '❄️', mood: 'Karlı' };
        if ([51, 53, 55, 56, 57, 61, 63, 65, 66, 67, 80, 81, 82].includes(code)) {
            return { emoji: '🌧️', mood: 'Yağmurlu' };
        }
        if ([45, 48].includes(code)) return { emoji: '🌫️', mood: 'Sisli' };
        if (temp <= 7) return { emoji: '🧥', mood: 'Soğuk' };
        if (wind >= 30) return { emoji: '💨', mood: 'Rüzgarlı' };
        if (temp <= 13) return { emoji: '⛅', mood: 'Serin' };
        if (temp >= 28) return { emoji: '☀️', mood: 'Sıcak' };
        if (code <= 2) return { emoji: '☀️', mood: 'Vapur havası' };
        return { emoji: '☁️', mood: 'Bulutlu' };
    }

    function collectWeatherTargets() {
        if (weatherTargets.length > 0) return;

        const tempRegex = /\b\d{1,2}\s*°(?:\s*C)?/i;
        const moodRegex = /(?:tam\s+)?vapur\s+havas[ıi]/i;
        const leadingEmojiRegex = /^\s*(?:[\u2600-\u26FF]\uFE0F?|🌤\uFE0F?|🌥\uFE0F?|🌦\uFE0F?|🌧\uFE0F?|❄️?|💨|🧥)\s*/u;

        const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
        let node;
        while ((node = walker.nextNode())) {
            const text = node.nodeValue || '';
            if (text.trim().length === 0 || text.length > 75) continue;

            const parent = node.parentElement;
            if (!parent || parent.closest('#leaflet-map, script, style')) continue;

            const hasTemp = tempRegex.test(text);
            const hasMood = moodRegex.test(text);
            if (!hasTemp && !hasMood) continue;

            let template = text;
            if (leadingEmojiRegex.test(template)) {
                template = template.replace(leadingEmojiRegex, '__EMOJI__ ');
            }
            if (hasTemp) template = template.replace(tempRegex, '__TEMP__');
            if (hasMood) template = template.replace(moodRegex, '__MOOD__');

            weatherTargets.push({ node, template });
        }
    }

    function findWeatherPill() {
        const tempTarget = weatherTargets.find(t => t.template.includes('__TEMP__'));
        const moodTarget = weatherTargets.find(t => t.template.includes('__MOOD__'));
        if (!tempTarget || !tempTarget.node.parentElement) return null;

        if (moodTarget && moodTarget.node.parentElement) {
            let el = tempTarget.node.parentElement;
            while (el && el !== document.body && el.tagName !== 'HEADER') {
                if (el.contains(moodTarget.node)) return el;
                el = el.parentElement;
            }
        }
        return tempTarget.node.parentElement.parentElement;
    }

    function updateWeatherIcon(emoji) {
        // Derece yazısının hemen önünde zaten __EMOJI__ varsa ayrıca arama
        if (weatherTargets.some(t => t.template.includes('__EMOJI__'))) return;

        const pill = findWeatherPill();
        if (!pill) return;

        let emojiEl = pill.querySelector('#rk-weather-emoji');
        if (emojiEl) {
            emojiEl.textContent = emoji;
            return;
        }

        // 1. Ayrı bir <span>☀️</span> emoji metni varsa onu değiştir
        const emojiRegex = /[\u2600-\u27BF]|[\uD83C-\uD83E][\uDC00-\uDFFF]/;
        const walker = document.createTreeWalker(pill, NodeFilter.SHOW_TEXT);
        let tNode;
        while ((tNode = walker.nextNode())) {
            const val = (tNode.nodeValue || '').trim();
            if (val && emojiRegex.test(val) && !/\d/.test(val)) {
                const span = document.createElement('span');
                span.id = 'rk-weather-emoji';
                span.style.cssText = 'font-size:14px;line-height:1;display:inline-flex;align-items:center;';
                span.textContent = emoji;
                tNode.parentNode.replaceChild(span, tNode);
                return;
            }
        }

        // 2. SVG veya ikon etiketi varsa gizleyip yerine canlı emoji koy
        const iconEl = pill.querySelector('svg, i');
        if (iconEl) {
            iconEl.style.display = 'none';
            emojiEl = document.createElement('span');
            emojiEl.id = 'rk-weather-emoji';
            emojiEl.style.cssText = 'font-size:14px;line-height:1;display:inline-flex;align-items:center;';
            emojiEl.textContent = emoji;
            iconEl.insertAdjacentElement('beforebegin', emojiEl);
            return;
        }

        // 3. Boş renkli nokta (dot) varsa yerine canlı emoji koy
        const dotEl = pill.querySelector('span[class*="rounded-full"]:empty');
        if (dotEl) {
            dotEl.style.display = 'none';
            emojiEl = document.createElement('span');
            emojiEl.id = 'rk-weather-emoji';
            emojiEl.style.cssText = 'font-size:14px;line-height:1;display:inline-flex;align-items:center;';
            emojiEl.textContent = emoji;
            dotEl.insertAdjacentElement('beforebegin', emojiEl);
        }
    }

    async function updateLiveWeather(lat = 41.0082, lng = 28.9784) {
        try {
            collectWeatherTargets();
            if (weatherTargets.length === 0) return;

            const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lng}&current=temperature_2m,weather_code,wind_speed_10m&timezone=Europe%2FIstanbul`;
            const res = await fetch(url);
            if (!res.ok) return;

            const data = await res.json();
            const current = data?.current;
            if (!current || typeof current.temperature_2m !== 'number') return;

            const temp = Math.round(current.temperature_2m);
            const code = current.weather_code ?? 0;
            const wind = current.wind_speed_10m ?? 0;
            const { emoji, mood } = getWeatherMood(temp, code, wind);

            updateWeatherIcon(emoji);
            weatherTargets.forEach(item => {
                item.node.nodeValue = item.template
                    .replace('__EMOJI__', emoji)
                    .replace('__TEMP__', `${temp}°C`)
                    .replace('__MOOD__', mood);
            });
        } catch (err) {
            console.warn('[RotaKur Hava]', err);
        }
    }

    // ==========================================
    // 2. TEMİZ CANLI GPS TAKİBİ
    // ==========================================
    function setButtonsState(active) {
        activeButtons.forEach(btn => {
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
                nearest = { title: v ? v.name : s.title, dist: d };
            }
        });
        return nearest;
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

        const nearest = getNearestStopInfo(lat, lng);
        const popupHtml = nearest
            ? `<b>📍 Şu an buradasın</b><br><span style="font-size:12px;">En yakın durak: ${nearest.title} (${formatDist(nearest.dist)})</span>`
            : '<b>📍 Şu an buradasın</b>';

        if (!userMarker) {
            userMarker = L.marker([lat, lng], { icon, zIndexOffset: 1000 }).addTo(map);
            userMarker.bindPopup(popupHtml);
        } else {
            userMarker.setLatLng([lat, lng]);
            userMarker.setPopupContent(popupHtml);
        }

        if (!hasCenteredOnce) {
            hasCenteredOnce = true;
            map.flyTo([lat, lng], 15, { duration: 0.9 });
            updateLiveWeather(lat, lng);
        }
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
                if (err.code === 1) notify('Konum izni verilmedi. Ayarlardan konum iznini aç.');
                else if (err.code === 2) notify('GPS sinyali alınamadı. Konum servisin açık mı?');
                else notify('Konum alınamadı, tekrar dene.');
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

    function mountGPSControls() {
        const mapEl = document.getElementById('leaflet-map');
        if (!mapEl) return;

        const container = mapEl.parentElement || mapEl;
        container.querySelectorAll('button').forEach(btn => {
            if (btn.dataset.rkGpsBound) return;
            const html = (btn.innerHTML + ' ' + (btn.title || '') + ' ' + (btn.id || '') + ' ' + (btn.getAttribute('aria-label') || '')).toLowerCase();
            if (/locate|crosshair|gps|konumum|my-location/.test(html)) {
                btn.dataset.rkGpsBound = '1';
                btn.onclick = toggleGPS;
                activeButtons.push(btn);
            }
        });
    }

    function boot() {
        injectStyles();
        mountGPSControls();
        updateLiveWeather(41.0082, 28.9784);
        setInterval(() => {
            if (lastCoords) updateLiveWeather(lastCoords.lat, lastCoords.lng);
            else updateLiveWeather(41.0082, 28.9784);
        }, 15 * 60 * 1000);
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', () => setTimeout(boot, 150));
    } else {
        setTimeout(boot, 150);
    }
})();