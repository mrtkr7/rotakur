(() => {
    const STORAGE_KEY = 'rotakur_custom_routes_v1';

    // 1. Yardımcı Fonksiyonlar
    function getSavedCustomRoutes() {
        try {
            return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
        } catch {
            return [];
        }
    }

    function saveCustomRoutes(list) {
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
        } catch (e) {
            console.warn('Kayit hatasi:', e);
        }
    }

    function haversineMeters(lat1, lon1, lat2, lon2) {
        const R = 6371000;
        const toRad = (d) => (d * Math.PI) / 180;
        const dLat = toRad(lat2 - lat1);
        const dLon = toRad(lon2 - lon1);
        const a = Math.sin(dLat / 2) ** 2 +
                  Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
        return 2 * R * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    }

    function formatTime(totalMinutes) {
        const h = Math.floor(totalMinutes / 60) % 24;
        const m = totalMinutes % 60;
        return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
    }

    function addRouteToApp(route, persist = false) {
        if (typeof ROUTES === 'undefined' || !Array.isArray(ROUTES)) return;
        const exists = ROUTES.some(r => r.id === route.id);
        if (!exists) ROUTES.push(route);

        if (persist) {
            const saved = getSavedCustomRoutes().filter(r => r.id !== route.id);
            saved.unshift(route);
            saveCustomRoutes(saved.slice(0, 15));
        }
    }

    function syncDistrictSelects() {
        if (typeof ROUTES === 'undefined') return;
        const starts = [...new Set(ROUTES.map(r => r.start).filter(Boolean))];
        document.querySelectorAll('select').forEach(sel => {
            if (sel.id === 'map-route-selector' || sel.id.startsWith('rk-live-')) return;
            const opts = Array.from(sel.options).map(o => o.value);
            if (opts.includes('Kadıköy')) {
                starts.forEach(s => {
                    if (!opts.includes(s)) {
                        const o = document.createElement('option');
                        o.value = s;
                        o.textContent = s;
                        sel.appendChild(o);
                    }
                });
            }
        });
    }

    function refreshAppViews() {
        syncDistrictSelects();
        if (typeof populateMapRouteDropdown === 'function') {
            try { populateMapRouteDropdown(); } catch {}
        }
        const fns = ['renderExplore', 'renderExploreRoutes', 'renderRoutes', 'renderRouteCards', 'renderRouteList', 'applyFilters', 'renderProfile'];
        fns.forEach(fn => {
            if (typeof window[fn] === 'function') {
                try { window[fn](); } catch {}
            }
        });
    }

    function switchToMapView(routeId) {
        if (typeof selectRouteFromDropdown === 'function') {
            selectRouteFromDropdown(routeId);
        }
        if (typeof switchTab === 'function') {
            try { switchTab('map'); } catch {}
        } else {
            // Alt menüdeki Harita veya Rota butonunu bulup tıkla
            const btns = Array.from(document.querySelectorAll('nav button, footer button, [data-tab]'));
            const mapBtn = btns.find(b => /harita|rota|aktif/i.test((b.dataset.tab || '') + ' ' + b.textContent));
            if (mapBtn) mapBtn.click();
        }
        setTimeout(() => {
            if (typeof map !== 'undefined' && map && typeof map.invalidateSize === 'function') {
                map.invalidateSize();
            }
        }, 250);
    }

    // 2. Ücretsiz Veri Çekme Motoru (Nominatim + Overpass + Wikipedia)
    async function fetchNominatim(placeText) {
        const q = /türkiye|turkey|istanbul/i.test(placeText) ? placeText : `${placeText}, Türkiye`;
        const url = `https://nominatim.openstreetmap.org/search?format=json&limit=1&accept-language=tr&q=${encodeURIComponent(q)}`;
        const res = await fetch(url);
        if (!res.ok) throw new Error('Konum servisi yanıt vermedi.');
        const data = await res.json();
        if (!data || !data.length) throw new Error('Bu konum bulunamadı. Semt ve şehir adını birlikte deneyin (Örn: Maltepe Sahil, İstanbul).');
        return {
            lat: parseFloat(data[0].lat),
            lng: parseFloat(data[0].lon),
            shortName: placeText.split(',')[0].trim()
        };
    }

    async function fetchOverpassPOIs(lat, lng, radius, interest) {
        let sightFilter = `
            node["tourism"~"attraction|museum|viewpoint|gallery|artwork"]["name"](around:${radius},${lat},${lng});
            way["tourism"~"attraction|museum|viewpoint|gallery"]["name"](around:${radius},${lat},${lng});
            node["historic"~"monument|castle|memorial|ruins|building|tower"]["name"](around:${radius},${lat},${lng});
            way["historic"~"monument|castle|memorial|ruins|building|tower"]["name"](around:${radius},${lat},${lng});
            way["leisure"~"park|garden|marina"]["name"](around:${radius},${lat},${lng});
            node["leisure"~"park|garden"]["name"](around:${radius},${lat},${lng});
        `;
        if (interest === 'tarih') {
            sightFilter = `
                node["historic"]["name"](around:${radius},${lat},${lng});
                way["historic"]["name"](around:${radius},${lat},${lng});
                node["tourism"~"museum|attraction"]["name"](around:${radius},${lat},${lng});
                way["tourism"~"museum|attraction"]["name"](around:${radius},${lat},${lng});
                way["amenity"="place_of_worship"]["name"](around:${radius},${lat},${lng});
            `;
        } else if (interest === 'doga') {
            sightFilter = `
                node["leisure"~"park|garden|nature_reserve"]["name"](around:${radius},${lat},${lng});
                way["leisure"~"park|garden|nature_reserve"]["name"](around:${radius},${lat},${lng});
                node["tourism"="viewpoint"]["name"](around:${radius},${lat},${lng});
                node["natural"~"beach|peak|bay"]["name"](around:${radius},${lat},${lng});
            `;
        }

        const query = `
            [out:json][timeout:18];
            (
                ${sightFilter}
                node["amenity"~"cafe|restaurant|ice_cream"]["name"](around:${radius},${lat},${lng});
            );
            out center 120;
        `;

        const endpoints = [
            'https://overpass-api.de/api/interpreter',
            'https://overpass.kumi.systems/api/interpreter'
        ];

        for (const ep of endpoints) {
            try {
                const res = await fetch(ep, {
                    method: 'POST',
                    body: 'data=' + encodeURIComponent(query),
                    headers: { 'Content-Type': 'application/x-www-form-urlencoded' }
                });
                if (res.ok) {
                    const json = await res.json();
                    if (json && Array.isArray(json.elements)) return json.elements;
                }
            } catch {}
        }
        throw new Error('Harita veritabanı şu an yoğun, 10 saniye sonra tekrar deneyin.');
    }

    async function fetchWikiIntro(title) {
        try {
            const controller = new AbortController();
            const timer = setTimeout(() => controller.abort(), 2200);
            const url = `https://tr.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(title)}`;
            const res = await fetch(url, { signal: controller.signal });
            clearTimeout(timer);
            if (!res.ok) return null;
            const data = await res.json();
            if (data.extract && data.extract.length > 35 && !/anlam ayrımı/i.test(data.extract)) {
                return data.extract.split('. ').slice(0, 2).join('. ').slice(0, 175) + (data.extract.length > 175 ? '...' : '');
            }
        } catch {}
        return null;
    }

    function describeTag(tags) {
        if (tags.tourism === 'museum') return 'Bölgenin tarihini ve kültürel mirasını yakından görebileceğin müze durağı.';
        if (tags.tourism === 'viewpoint') return 'Çevreyi geniş açıdan izleyip fotoğraf çekebileceğin manzara noktası.';
        if (tags.historic) return 'Semtin geçmişine tanıklık eden öne çıkan tarihi yapı ve kültür noktası.';
        if (tags.leisure === 'park' || tags.leisure === 'garden') return 'Yürüyüş sırasında soluklanıp nefes alabileceğin yeşil alan ve park.';
        if (tags.amenity === 'place_of_worship') return 'Mimari dokusuyla dikkat çeken tarihi ibadet mekanı.';
        return 'OpenStreetMap verileriyle bu bölgede öne çıkan keşif durağı.';
    }

    function scoreSight(el, centerLat, centerLng) {
        const t = el.tags || {};
        let score = 0;
        if (t.wikipedia || t.wikidata) score += 40;
        if (t.tourism === 'museum' || t.tourism === 'attraction') score += 30;
        if (t.tourism === 'viewpoint') score += 25;
        if (t.historic) score += 22;
        if (t.leisure === 'park' || t.leisure === 'garden') score += 18;
        const lat = el.lat || el.center?.lat;
        const lng = el.lon || el.center?.lon;
        const dist = haversineMeters(centerLat, centerLng, lat, lng);
        score -= dist / 250; // Merkeze yakın olanlara hafif öncelik
        return score;
    }

    async function generateLiveRoute(placeText, stopCount, radius, interest, onStatus) {
        onStatus('1/3 • Konum koordinatı bulunuyor...');
        const geo = await fetchNominatim(placeText);

        onStatus('2/3 • OpenStreetMap durakları ve mekanlar taranıyor...');
        const elements = await fetchOverpassPOIs(geo.lat, geo.lng, radius, interest);

        const seenNames = new Set();
        const rawSights = [];
        const rawFoods = [];

        elements.forEach(el => {
            const tags = el.tags || {};
            const name = (tags.name || '').trim();
            const lat = el.lat || el.center?.lat;
            const lng = el.lon || el.center?.lon;
            if (!name || !lat || !lng) return;
            const key = name.toLowerCase();
            if (seenNames.has(key)) return;
            seenNames.add(key);

            if (tags.amenity && /cafe|restaurant|ice_cream/.test(tags.amenity)) {
                rawFoods.push({ name, lat, lng, tags });
            } else {
                rawSights.push({ name, lat, lng, tags, score: scoreSight(el, geo.lat, geo.lng) });
            }
        });

        // En iyi durakları seç (birbirine 120m'den yakın kopyaları ele)
        rawSights.sort((a, b) => b.score - a.score);
        const picked = [];
        const targetSights = Math.max(3, stopCount - 1);

        for (const s of rawSights) {
            if (picked.length >= targetSights) break;
            const tooClose = picked.some(p => haversineMeters(p.lat, p.lng, s.lat, s.lng) < 120);
            if (!tooClose) picked.push(s);
        }

        if (picked.length < 2) {
            throw new Error('Bu bölgede yeterli gezi noktası bulunamadı. Yarıçapı 3 km yapıp tekrar deneyin.');
        }

        // Zikzak çizmemesi için En Yakın Komşu sıralaması
        const ordered = [picked.shift()];
        while (picked.length) {
            const last = ordered[ordered.length - 1];
            let bestIdx = 0;
            let bestDist = Infinity;
            picked.forEach((p, idx) => {
                const d = haversineMeters(last.lat, last.lng, p.lat, p.lng);
                if (d < bestDist) { bestDist = d; bestIdx = idx; }
            });
            ordered.push(picked.splice(bestIdx, 1)[0]);
        }

        onStatus('3/3 • Wikipedia bilgileri ve yol üstü mola hazırlanıyor...');
        const wikiResults = await Promise.all(ordered.map(s => fetchWikiIntro(s.name)));

        const routeId = 'live-' + Date.now();
        const stops = [];
        let currentMins = 10 * 60 + 30; // 10:30 başlangıç
        let totalMeters = 0;
        const molaInsertIndex = Math.floor(ordered.length / 2);

        ordered.forEach((s, i) => {
            // Ortaya Yol Üstü Mola ekle
            if (i === molaInsertIndex && rawFoods.length > 0) {
                const ref = ordered[Math.max(0, i - 1)];
                const nearFoods = rawFoods
                    .map(f => ({ ...f, distM: Math.round(haversineMeters(ref.lat, ref.lng, f.lat, f.lng)) }))
                    .sort((a, b) => a.distM - b.distM)
                    .slice(0, 3);

                const walkToNext = Math.max(3, Math.round(haversineMeters(nearFoods[0].lat, nearFoods[0].lng, s.lat, s.lng) / 75));
                stops.push({
                    id: `${routeId}-mola`,
                    time: formatTime(currentMins),
                    stay: '50 dk',
                    type: 'mola',
                    title: `${geo.shortName} Yol Üstü Mola`,
                    desc: 'Rotanın tam ortasında çevrendeki gerçek kafe ve restoran alternatifleri:',
                    tip: 'Bu seçenekler OpenStreetMap canlı verisinden mesafeye göre otomatik seçildi.',
                    selectedVenueIdx: 0,
                    venues: nearFoods.map(f => ({
                        name: f.name,
                        budget: f.tags.amenity === 'cafe' ? '₺₺ Kafe' : '₺₺ Restoran',
                        dist: `${f.distM} m`,
                        specialty: f.tags.cuisine ? `Mutfak: ${f.tags.cuisine.replace(/;/g, ', ')}` : (f.tags.amenity === 'cafe' ? 'Kahve & dinlenme molası' : 'Yerel yeme-içme durağı'),
                        lat: f.lat,
                        lng: f.lng
                    })),
                    transitNext: { icon: 'footprints', mode: 'walk', label: `🚶 Yürüyüş • ${walkToNext} dk • Sonraki durağa` }
                });
                currentMins += 50 + walkToNext;
            }

            let nextTransit = null;
            if (i < ordered.length - 1) {
                const next = ordered[i + 1];
                const distM = haversineMeters(s.lat, s.lng, next.lat, next.lng);
                totalMeters += distM;
                const mins = Math.max(3, Math.round(distM / 75));
                nextTransit = {
                    icon: 'footprints',
                    mode: 'walk',
                    label: distM > 1400
                        ? `🚌 Toplu Taşıma / Yürüyüş • ~${Math.round(distM / 100) / 10} km`
                        : `🚶 Yürüyüş • ${mins} dk • ${Math.round(distM)} m`
                };
            }

            stops.push({
                id: `${routeId}-s${i + 1}`,
                time: formatTime(currentMins),
                stay: '40 dk',
                type: 'sight',
                title: s.name,
                desc: wikiResults[i] || describeTag(s.tags),
                tip: 'Canlı OpenStreetMap verisiyle eklendi. Gitmeden önce güncel açılış saatine göz atabilirsin.',
                lat: s.lat,
                lng: s.lng,
                transitNext: nextTransit
            });

            currentMins += 45;
        });

        const kmText = (Math.max(800, totalMeters) / 1000).toFixed(1) + ' km';
        const hours = Math.max(2, Math.round((stops.length * 50) / 60));

        return {
            id: routeId,
            title: `${geo.shortName} Canlı Keşif Rotası`,
            shortTitle: `✨ ${geo.shortName} (Canlı)`,
            start: geo.shortName,
            durationGroup: hours <= 4 ? '2-4 Saat' : hours <= 6 ? '5-6 Saat' : 'Tam Gün',
            durationText: `${hours} Saat`,
            distance: kmText,
            slope: 'Canlı Rota',
            slopeBadge: '✨ Otomatik',
            modes: ['Arkadaş Grubu', 'Yokuşsuz'],
            hasFerry: false,
            rating: 'Yeni',
            usersCount: 'Canlı',
            transitLine: ordered.slice(0, 3).map(o => o.name.split(' ')[0]).join(' ➔ '),
            heroPhoto: 'https://images.unsplash.com/photo-1524231757912-21f4fe3a7200?auto=format&fit=crop&w=900&q=80',
            fallbackGradient: 'from-indigo-700 via-teal-800 to-slate-900',
            stops
        };
    }

    // 3. Arayüzü (Yüzen Buton + Modal) Ekle
    function injectLiveUI() {
        if (document.getElementById('rk-live-fab')) return;

        const style = document.createElement('style');
        style.textContent = `
            #rk-live-fab {
                position: fixed;
                right: 16px;
                bottom: 88px;
                z-index: 950;
                background: linear-gradient(135deg, #0F766E, #1E3A5F);
                color: #fff;
                border: none;
                border-radius: 999px;
                padding: 11px 16px;
                font-size: 13px;
                font-weight: 700;
                box-shadow: 0 10px 25px rgba(15, 118, 110, 0.38);
                cursor: pointer;
                display: flex;
                align-items: center;
                gap: 7px;
                transition: transform 0.18s ease, box-shadow 0.18s ease;
            }
            #rk-live-fab:hover { transform: translateY(-2px); box-shadow: 0 14px 28px rgba(15, 118, 110, 0.45); }
            #rk-live-overlay {
                position: fixed;
                inset: 0;
                z-index: 9999;
                background: rgba(15, 23, 42, 0.62);
                backdrop-filter: blur(6px);
                display: none;
                align-items: flex-end;
                justify-content: center;
                padding: 12px;
            }
            #rk-live-overlay.open { display: flex; }
            @media (min-width: 640px) { #rk-live-overlay { align-items: center; } }
            #rk-live-card {
                width: 100%;
                max-width: 420px;
                max-height: 88vh;
                overflow-y: auto;
                background: #FAF8F5;
                color: #1E293B;
                border-radius: 24px;
                padding: 20px;
                box-shadow: 0 24px 60px rgba(0,0,0,0.35);
                font-family: inherit;
            }
            html.dark #rk-live-card { background: #141B2D; color: #F1F5F9; border: 1px solid rgba(255,255,255,0.08); }
            .rk-input, .rk-select {
                width: 100%;
                padding: 11px 13px;
                border-radius: 13px;
                border: 1.5px solid #CBD5E1;
                background: #fff;
                color: #0F172A;
                font-size: 14px;
                outline: none;
                box-sizing: border-box;
            }
            html.dark .rk-input, html.dark .rk-select {
                background: #0F172A;
                color: #F8FAFC;
                border-color: #334155;
            }
            .rk-chip {
                padding: 5px 10px;
                border-radius: 999px;
                font-size: 12px;
                border: 1px solid #CBD5E1;
                background: transparent;
                color: inherit;
                cursor: pointer;
            }
            .rk-chip:hover { border-color: #0F766E; color: #0F766E; }
            .rk-btn-primary {
                width: 100%;
                padding: 13px;
                border: none;
                border-radius: 14px;
                background: linear-gradient(135deg, #0F766E, #1E3A5F);
                color: #fff;
                font-size: 14px;
                font-weight: 700;
                cursor: pointer;
            }
            .rk-btn-primary:disabled { opacity: 0.6; cursor: wait; }
        `;
        document.head.appendChild(style);

        const fab = document.createElement('button');
        fab.id = 'rk-live-fab';
        fab.innerHTML = '<span>✨</span><span>Canlı Rota Üret</span>';
        document.body.appendChild(fab);

        const overlay = document.createElement('div');
        overlay.id = 'rk-live-overlay';
        overlay.innerHTML = `
            <div id="rk-live-card">
                <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">
                    <div>
                        <div style="font-size:17px;font-weight:800;">✨ Canlı Rota Üretici</div>
                        <div style="font-size:12px;opacity:0.7;">OpenStreetMap & Wikipedia ile ücretsiz anlık rota</div>
                    </div>
                    <button id="rk-live-close" style="background:none;border:none;font-size:22px;cursor:pointer;color:inherit;padding:4px 8px;">✕</button>
                </div>

                <label style="display:block;font-size:12px;font-weight:700;margin-bottom:6px;">Nereyi gezmek istiyorsun?</label>
                <input id="rk-live-place" class="rk-input" type="text" placeholder="Örn: Maltepe Sahil, İstanbul veya İzmir Alsancak" />

                <div style="display:flex;flex-wrap:wrap;gap:6px;margin:8px 0 14px;">
                    <button type="button" class="rk-chip" data-q="Maltepe Sahil, İstanbul">Maltepe Sahil</button>
                    <button type="button" class="rk-chip" data-q="Bağdat Caddesi, İstanbul">Bağdat Cd.</button>
                    <button type="button" class="rk-chip" data-q="Ortaköy, İstanbul">Ortaköy</button>
                    <button type="button" class="rk-chip" data-q="Odunpazarı, Eskişehir">Eskişehir</button>
                </div>

                <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:12px;">
                    <div>
                        <label style="display:block;font-size:12px;font-weight:700;margin-bottom:5px;">Durak Sayısı</label>
                        <select id="rk-live-stops" class="rk-select">
                            <option value="4">Kısa (4 Durak)</option>
                            <option value="6" selected>İdeal (6 Durak)</option>
                            <option value="8">Tam Gün (8 Durak)</option>
                        </select>
                    </div>
                    <div>
                        <label style="display:block;font-size:12px;font-weight:700;margin-bottom:5px;">Alan Genişliği</label>
                        <select id="rk-live-radius" class="rk-select">
                            <option value="1500" selected>Yürüyüş (1.5 km)</option>
                            <option value="3000">Geniş Semt (3 km)</option>
                        </select>
                    </div>
                </div>

                <div style="margin-bottom:14px;">
                    <label style="display:block;font-size:12px;font-weight:700;margin-bottom:5px;">Gezi Odağı</label>
                    <select id="rk-live-interest" class="rk-select">
                        <option value="karma" selected>Karma (Tarih + Park + Manzara)</option>
                        <option value="tarih">Tarih, Müze & Kültür</option>
                        <option value="doga">Sahil, Park & Doğa</option>
                    </select>
                </div>

                <div id="rk-live-status" style="font-size:12px;min-height:18px;margin-bottom:10px;color:#0F766E;font-weight:600;"></div>
                <button id="rk-live-go" class="rk-btn-primary">Rotayı Oluştur ve Haritada Aç</button>

                <div id="rk-live-history" style="margin-top:16px;padding-top:12px;border-top:1px solid rgba(148,163,184,0.25);"></div>
            </div>
        `;
        document.body.appendChild(overlay);

        const placeInput = document.getElementById('rk-live-place');
        const statusEl = document.getElementById('rk-live-status');
        const goBtn = document.getElementById('rk-live-go');

        function renderHistory() {
            const box = document.getElementById('rk-live-history');
            const saved = getSavedCustomRoutes();
            if (!saved.length) {
                box.innerHTML = '<div style="font-size:12px;opacity:0.65;">Henüz canlı ürettiğin rota yok. Yukarıdan herhangi bir semt yazıp hemen dene.</div>';
                return;
            }
            box.innerHTML = `<div style="font-size:12px;font-weight:700;margin-bottom:8px;">Ürettiğim Canlı Rotalar (${saved.length})</div>` +
                saved.map(r => `
                    <div style="display:flex;justify-content:space-between;align-items:center;padding:8px 10px;border-radius:12px;background:rgba(15,118,110,0.08);margin-bottom:6px;gap:8px;">
                        <div style="font-size:13px;font-weight:600;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${r.title}</div>
                        <div style="display:flex;gap:6px;flex-shrink:0;">
                            <button data-open="${r.id}" style="background:#0F766E;color:#fff;border:none;border-radius:8px;padding:4px 9px;font-size:11px;font-weight:700;cursor:pointer;">Aç</button>
                            <button data-del="${r.id}" style="background:#EF4444;color:#fff;border:none;border-radius:8px;padding:4px 8px;font-size:11px;cursor:pointer;">Sil</button>
                        </div>
                    </div>
                `).join('');

            box.querySelectorAll('[data-open]').forEach(btn => {
                btn.onclick = () => {
                    overlay.classList.remove('open');
                    switchToMapView(btn.dataset.open);
                };
            });
            box.querySelectorAll('[data-del]').forEach(btn => {
                btn.onclick = () => {
                    const id = btn.dataset.del;
                    const updated = getSavedCustomRoutes().filter(r => r.id !== id);
                    saveCustomRoutes(updated);
                    if (typeof ROUTES !== 'undefined') {
                        const idx = ROUTES.findIndex(r => r.id === id);
                        if (idx > -1) ROUTES.splice(idx, 1);
                    }
                    refreshAppViews();
                    renderHistory();
                };
            });
        }

        fab.onclick = () => {
            renderHistory();
            statusEl.textContent = '';
            overlay.classList.add('open');
            setTimeout(() => placeInput.focus(), 100);
        };

        document.getElementById('rk-live-close').onclick = () => overlay.classList.remove('open');
        overlay.onclick = (e) => { if (e.target === overlay) overlay.classList.remove('open'); };

        overlay.querySelectorAll('.rk-chip').forEach(ch => {
            ch.onclick = () => { placeInput.value = ch.dataset.q; };
        });

        goBtn.onclick = async () => {
            const place = placeInput.value.trim();
            if (!place) {
                statusEl.style.color = '#EF4444';
                statusEl.textContent = 'Lütfen bir semt veya şehir adı yaz.';
                return;
            }
            goBtn.disabled = true;
            statusEl.style.color = '#0F766E';
            try {
                const stops = parseInt(document.getElementById('rk-live-stops').value, 10);
                const radius = parseInt(document.getElementById('rk-live-radius').value, 10);
                const interest = document.getElementById('rk-live-interest').value;
                const newRoute = await generateLiveRoute(place, stops, radius, interest, (msg) => {
                    statusEl.textContent = msg;
                });
                addRouteToApp(newRoute, true);
                refreshAppViews();
                overlay.classList.remove('open');
                switchToMapView(newRoute.id);
                if (typeof showToast === 'function') {
                    showToast(`✨ ${newRoute.start} için ${newRoute.stops.length} duraklı rota oluşturuldu!`);
                }
            } catch (err) {
                statusEl.style.color = '#EF4444';
                statusEl.textContent = err.message || 'Rota oluşturulurken bir hata oluştu.';
            } finally {
                goBtn.disabled = false;
            }
        };
    }

    // 4. Başlatma
    function bootHybrid() {
        (window.EXTRA_ROUTES || []).forEach(r => addRouteToApp(r, false));
        getSavedCustomRoutes().forEach(r => addRouteToApp(r, false));
        refreshAppViews();
        injectLiveUI();
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', () => setTimeout(bootHybrid, 80));
    } else {
        setTimeout(bootHybrid, 80);
    }
})();