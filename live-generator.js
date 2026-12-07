(() => {
    const STORAGE_KEY = 'rotakur_ai_routes_v2';
    let lastRequest = null;
    let shownStopsMemory = [];

    function getSavedRoutes() {
        try { return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]'); }
        catch { return []; }
    }

    function saveRoutes(list) {
        try { localStorage.setItem(STORAGE_KEY, JSON.stringify(list)); } catch {}
    }

    function addRouteToApp(route, persist = false) {
        if (typeof ROUTES === 'undefined' || !Array.isArray(ROUTES)) return;
        if (!ROUTES.some(r => r.id === route.id)) ROUTES.push(route);

        if (persist) {
            const saved = getSavedRoutes().filter(r => r.id !== route.id);
            saved.unshift(route);
            saveRoutes(saved.slice(0, 20));
        }
    }

    function syncDistrictSelects() {
        if (typeof ROUTES === 'undefined') return;
        const starts = [...new Set(ROUTES.map(r => r.start).filter(Boolean))];
        document.querySelectorAll('select').forEach(sel => {
            if (sel.id === 'map-route-selector' || sel.id.startsWith('rk-ai-')) return;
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
        ['renderExplore', 'renderExploreRoutes', 'renderRoutes', 'renderRouteCards', 'renderRouteList', 'applyFilters', 'renderProfile']
            .forEach(fn => { if (typeof window[fn] === 'function') { try { window[fn](); } catch {} } });
    }

    function openRouteOnMap(routeId) {
        if (typeof selectRouteFromDropdown === 'function') selectRouteFromDropdown(routeId);
        if (typeof switchTab === 'function') {
            try { switchTab('map'); } catch {}
        } else {
            const btns = Array.from(document.querySelectorAll('nav button, footer button, [data-tab]'));
            const mapBtn = btns.find(b => /harita|rota|aktif/i.test((b.dataset.tab || '') + ' ' + b.textContent));
            if (mapBtn) mapBtn.click();
        }
        setTimeout(() => {
            if (typeof map !== 'undefined' && map && typeof map.invalidateSize === 'function') map.invalidateSize();
        }, 250);
    }

    async function callAIRouteAPI(payload) {
        if (location.hostname === '127.0.0.1' || location.hostname === 'localhost') {
            throw new Error('Yapay zeka sunucusu sadece canlı Vercel linkinde çalışır. Kodu git push yapıp Vercel adresinden test et.');
        }

        const res = await fetch('/api/generate-route', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Yapay zeka rota üretemedi.');
        return data.route;
    }

    function injectAIUI() {
        if (document.getElementById('rk-ai-fab')) return;

        const style = document.createElement('style');
        style.textContent = `
            #rk-ai-fab {
                position: fixed; right: 16px; bottom: 88px; z-index: 950;
                background: linear-gradient(135deg, #0F766E, #1E3A5F);
                color: #fff; border: none; border-radius: 999px;
                padding: 12px 17px; font-size: 13px; font-weight: 800;
                box-shadow: 0 10px 26px rgba(15, 118, 110, 0.42);
                cursor: pointer; display: flex; align-items: center; gap: 7px;
            }
            #rk-ai-overlay {
                position: fixed; inset: 0; z-index: 9999;
                background: rgba(15, 23, 42, 0.65); backdrop-filter: blur(6px);
                display: none; align-items: flex-end; justify-content: center; padding: 12px;
            }
            #rk-ai-overlay.open { display: flex; }
            @media (min-width: 640px) { #rk-ai-overlay { align-items: center; } }
            #rk-ai-card {
                width: 100%; max-width: 440px; max-height: 90vh; overflow-y: auto;
                background: #FAF8F5; color: #1E293B; border-radius: 24px; padding: 20px;
                box-shadow: 0 24px 60px rgba(0,0,0,0.35); font-family: inherit;
            }
            html.dark #rk-ai-card { background: #141B2D; color: #F1F5F9; border: 1px solid rgba(255,255,255,0.08); }
            .rk-field {
                width: 100%; padding: 10px 12px; border-radius: 12px;
                border: 1.5px solid #CBD5E1; background: #fff; color: #0F172A;
                font-size: 13.5px; outline: none; box-sizing: border-box;
            }
            html.dark .rk-field { background: #0F172A; color: #F8FAFC; border-color: #334155; }
            .rk-tag {
                padding: 6px 11px; border-radius: 999px; font-size: 12px; font-weight: 600;
                border: 1px solid #CBD5E1; background: transparent; color: inherit; cursor: pointer;
            }
            .rk-tag.active { background: #0F766E; color: #fff; border-color: #0F766E; }
            .rk-btn {
                width: 100%; padding: 12px; border: none; border-radius: 13px;
                font-size: 14px; font-weight: 700; cursor: pointer;
            }
            .rk-btn-main { background: linear-gradient(135deg, #0F766E, #1E3A5F); color: #fff; }
            .rk-btn-alt { background: rgba(232, 122, 62, 0.14); color: #D96B27; margin-top: 8px; }
            .rk-btn:disabled { opacity: 0.6; cursor: wait; }
        `;
        document.head.appendChild(style);

        const fab = document.createElement('button');
        fab.id = 'rk-ai-fab';
        fab.innerHTML = '<span>✨</span><span>AI Rota Kur</span>';
        document.body.appendChild(fab);

        const overlay = document.createElement('div');
        overlay.id = 'rk-ai-overlay';
        overlay.innerHTML = `
            <div id="rk-ai-card">
                <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:14px;">
                    <div>
                        <div style="font-size:17px;font-weight:800;">✨ Yapay Zeka Rota Mimarı</div>
                        <div style="font-size:12px;opacity:0.7;">📍 Sadece İstanbul içi • Tekrarsız akıllı rota</div>
                    </div>
                    <button id="rk-ai-close" style="background:none;border:none;font-size:22px;cursor:pointer;color:inherit;">✕</button>
                </div>

                <label style="display:block;font-size:12px;font-weight:700;margin-bottom:5px;">Nereden nereye veya hangi semt?</label>
                <input id="rk-ai-place" class="rk-field" placeholder="Örn: Kadıköy'den Balat'a, Kuzguncuk veya Beşiktaş" />
<div id="rk-ai-quick" style="display:flex;flex-wrap:wrap;gap:5px;margin-top:7px;">
    <button type="button" class="rk-tag" data-p="Kadıköy'den Karaköy'e">Kadıköy → Karaköy</button>
    <button type="button" class="rk-tag" data-p="Üsküdar'dan Kuzguncuk'a">Üsküdar → Kuzguncuk</button>
    <button type="button" class="rk-tag" data-p="Balat ve Fener">Balat - Fener</button>
    <button type="button" class="rk-tag" data-p="Beşiktaş'tan Ortaköy'e">Beşiktaş → Ortaköy</button>
</div>

                <label style="display:block;font-size:12px;font-weight:700;margin:12px 0 6px;">Gezi Modu</label>
                <div id="rk-ai-vibes" style="display:flex;flex-wrap:wrap;gap:6px;">
                    <button type="button" class="rk-tag active" data-v="Az Bilinen & Gizli Sokaklar">Gizli Sokaklar</button>
                    <button type="button" class="rk-tag" data-v="Gurme, Sokak Lezzetleri & Kahve">Gurme & Kahve</button>
                    <button type="button" class="rk-tag" data-v="Tarih, Müze & Kültür">Tarih & Müze</button>
                    <button type="button" class="rk-tag" data-v="Deniz, Sahil & Gün Batımı">Sahil & Manzara</button>
                    <button type="button" class="rk-tag" data-v="Fotoğraf & Estetik Mekanlar">Fotoğraf Rotası</button>
                </div>

                <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin:12px 0;">
                    <div>
                        <label style="display:block;font-size:12px;font-weight:700;margin-bottom:5px;">Süre</label>
                        <select id="rk-ai-duration" class="rk-field">
                            <option value="2-4 Saat">Kısa (3-4 Saat)</option>
                            <option value="5-6 Saat" selected>Yarım Gün (5-6 Saat)</option>
                            <option value="Tam Gün">Tam Gün (7-8 Saat)</option>
                        </select>
                    </div>
                    <div>
                        <label style="display:block;font-size:12px;font-weight:700;margin-bottom:5px;">Kiminle?</label>
                        <select id="rk-ai-group" class="rk-field">
                            <option value="Arkadaş Grubu">Arkadaş Grubu</option>
                            <option value="Sevgili / Eşle Romantik">Sevgili / Eşle</option>
                            <option value="Şehir Dışından Misafir">Misafir Gezdirme</option>
                            <option value="Tek Başına Kafa Dinleme">Tek Başına</option>
                        </select>
                    </div>
                </div>

                <label style="display:block;font-size:12px;font-weight:700;margin-bottom:5px;">Özel İsteğin (İsteğe Bağlı)</label>
                <input id="rk-ai-notes" class="rk-field" placeholder="Örn: Yokuş olmasın, yağmurlu hava, ekonomik olsun..." />

                <div id="rk-ai-status" style="font-size:12px;min-height:18px;margin:10px 0;font-weight:600;color:#0F766E;"></div>

                <button id="rk-ai-go" class="rk-btn rk-btn-main">✨ Yapay Zeka ile Rota Üret</button>
                <button id="rk-ai-regen" class="rk-btn rk-btn-alt" style="display:none;">🔄 Aynı Bölge İçin Bambaşka Mekanlarla Yeniden Üret</button>

                <div id="rk-ai-history" style="margin-top:16px;padding-top:12px;border-top:1px solid rgba(148,163,184,0.25);"></div>
            </div>
        `;
        document.body.appendChild(overlay);

        let selectedVibe = 'Az Bilinen & Gizli Sokaklar';
        overlay.querySelectorAll('#rk-ai-quick button').forEach(btn => {
    btn.onclick = () => { document.getElementById('rk-ai-place').value = btn.dataset.p; };
});
        overlay.querySelectorAll('#rk-ai-vibes .rk-tag').forEach(btn => {
            btn.onclick = () => {
                overlay.querySelectorAll('#rk-ai-vibes .rk-tag').forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                selectedVibe = btn.dataset.v;
            };
        });

        const statusEl = document.getElementById('rk-ai-status');
        const goBtn = document.getElementById('rk-ai-go');
        const regenBtn = document.getElementById('rk-ai-regen');

        function renderHistory() {
            const box = document.getElementById('rk-ai-history');
            const saved = getSavedRoutes();
            if (!saved.length) {
                box.innerHTML = '<div style="font-size:12px;opacity:0.65;">Henüz yapay zeka ile ürettiğin bir rota yok.</div>';
                return;
            }
            box.innerHTML = `<div style="font-size:12px;font-weight:700;margin-bottom:8px;">AI İle Ürettiğin Rotalar (${saved.length})</div>` +
                saved.map(r => `
                    <div style="display:flex;justify-content:space-between;align-items:center;padding:8px 10px;border-radius:12px;background:rgba(15,118,110,0.08);margin-bottom:6px;gap:8px;">
                        <div style="font-size:12.5px;font-weight:600;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${r.title}</div>
                        <div style="display:flex;gap:5px;flex-shrink:0;">
                            <button data-open="${r.id}" style="background:#0F766E;color:#fff;border:none;border-radius:8px;padding:4px 9px;font-size:11px;font-weight:700;cursor:pointer;">Aç</button>
                            <button data-del="${r.id}" style="background:#EF4444;color:#fff;border:none;border-radius:8px;padding:4px 8px;font-size:11px;cursor:pointer;">Sil</button>
                        </div>
                    </div>
                `).join('');

            box.querySelectorAll('[data-open]').forEach(b => b.onclick = () => {
                overlay.classList.remove('open');
                openRouteOnMap(b.dataset.open);
            });
            box.querySelectorAll('[data-del]').forEach(b => b.onclick = () => {
                const id = b.dataset.del;
                saveRoutes(getSavedRoutes().filter(r => r.id !== id));
                if (typeof ROUTES !== 'undefined') {
                    const idx = ROUTES.findIndex(r => r.id === id);
                    if (idx > -1) ROUTES.splice(idx, 1);
                }
                refreshAppViews();
                renderHistory();
            });
        }

        async function runGeneration(isRegenerate = false) {
            const place = document.getElementById('rk-ai-place').value.trim();
            if (!place) {
                statusEl.style.color = '#EF4444';
                statusEl.textContent = 'Lütfen bir semt veya güzergah yaz.';
                return;
            }

            if (!isRegenerate || !lastRequest || lastRequest.place.toLowerCase() !== place.toLowerCase()) {
                shownStopsMemory = [];
            }

            const payload = {
                place,
                duration: document.getElementById('rk-ai-duration').value,
                vibe: selectedVibe,
                group: document.getElementById('rk-ai-group').value,
                notes: document.getElementById('rk-ai-notes').value.trim(),
                excludeStops: isRegenerate ? shownStopsMemory : []
            };
            lastRequest = payload;

            goBtn.disabled = true;
            regenBtn.disabled = true;
            statusEl.style.color = '#0F766E';
            statusEl.textContent = isRegenerate
                ? '🔄 Önceki duraklar hariç tutuluyor, bambaşka bir rota hazırlanıyor...'
                : '✨ Yapay zeka saatli rotanı ve mola duraklarını kurguluyor...';

            try {
                const route = await callAIRouteAPI(payload);
                const newTitles = route.stops.map(s => s.title);
                shownStopsMemory = [...new Set([...shownStopsMemory, ...newTitles])].slice(-25);

                addRouteToApp(route, true);
                refreshAppViews();
                regenBtn.style.display = 'block';
                overlay.classList.remove('open');
                openRouteOnMap(route.id);
                if (typeof showToast === 'function') showToast(`✨ ${route.title} hazır!`);
            } catch (err) {
                statusEl.style.color = '#EF4444';
                statusEl.textContent = err.message;
            } finally {
                goBtn.disabled = false;
                regenBtn.disabled = false;
            }
        }

        fab.onclick = () => {
            renderHistory();
            statusEl.textContent = '';
            overlay.classList.add('open');
        };
        document.getElementById('rk-ai-close').onclick = () => overlay.classList.remove('open');
        overlay.onclick = (e) => { if (e.target === overlay) overlay.classList.remove('open'); };
        goBtn.onclick = () => runGeneration(false);
        regenBtn.onclick = () => runGeneration(true);
    }

    function bootAI() {
        (window.EXTRA_ROUTES || []).forEach(r => addRouteToApp(r, false));
        getSavedRoutes().forEach(r => addRouteToApp(r, false));
        refreshAppViews();
        injectAIUI();
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', () => setTimeout(bootAI, 80));
    } else {
        setTimeout(bootAI, 80);
    }
})();