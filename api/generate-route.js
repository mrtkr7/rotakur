module.exports = async function handler(req, res) {
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

    if (req.method === 'OPTIONS') return res.status(200).end();
    if (req.method !== 'POST') return res.status(405).json({ error: 'Sadece POST desteklenir.' });

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
        return res.status(500).json({ error: 'Vercel üzerinde GEMINI_API_KEY tanımlı değil.' });
    }

    try {
        const body = typeof req.body === 'string' ? JSON.parse(req.body) : (req.body || {});
        const {
            place = 'Kadıköy - Eminönü',
            duration = '5-6 Saat',
            vibe = 'Karma & Keyifli',
            group = 'Arkadaş Grubu',
            notes = '',
            excludeStops = []
        } = body;

        const stopCount = duration.includes('2-4') ? 4 : duration.includes('Tam') ? 7 : 5;
        const excludeText = excludeStops.length > 0
            ? `\nÖNEMLİ - TEKRAR YASAĞI: Kullanıcı daha önce şu yerleri gördü, bu rotada KESİNLİKLE bunları kullanma ve tamamen farklı alternatifler bul: ${excludeStops.join(', ')}`
            : '';

        const prompt = `Sen İstanbul'u ve Türkiye'yi avucunun içi gibi bilen, yerel ipuçları veren uzman bir gezi rota mimarısın.
Kullanıcı isteği:
- Bölge / Güzergah: ${place}
- Süre: ${duration} (Toplam ${stopCount} durak olsun, bunların 1 veya 2 tanesi yemek/kahve 'mola' durağı olsun)
- Gezi Modu / Tarzı: ${vibe}
- Kiminle: ${group}
- Ekstra Not / Özel İstek: ${notes || 'Yok'}
${excludeText}

KURALLAR:
1. Durakları mantıklı bir coğrafi sıraya diz (zikzak çizdirme, mümkünse yokuş aşağı akış kur).
2. Gerçek, var olan mekan isimleri ve mümkün olan en doğru ondalık enlem/boylam (lat, lng) koordinatlarını ver.
3. Her durak için saatli akış (time), kalış süresi (stay), kısa atmosfer açıklaması (desc) ve gerçekten bilen birinin vereceği pratik yerel ipucu (tip) yaz.
4. 'mola' tipindeki duraklarda mutlaka o noktaya yürüme mesafesinde 3 gerçek mekan (venues) öner ve her birinin bütçesini ('₺ Ekonomik', '₺₺ Standart', '₺₺₺ Keyif') belirt.
5. Sadece ve sadece aşağıdaki JSON şemasında yanıt dön, başka hiçbir açıklama yazma:

{
  "title": "Akılda kalıcı rota başlığı",
  "shortTitle": "Başlangıç → Bitiş",
  "start": "Başlangıç semti (tek kelime/kısa)",
  "durationGroup": "2-4 Saat | 5-6 Saat | Tam Gün",
  "durationText": "Örn: 5 Saat",
  "distance": "Örn: 4.2 km",
  "slope": "Yokuşsuz | Yokuş Aşağı | Orta Yokuş",
  "slopeBadge": "🟢 Yokuşsuz | 🟢 Yokuş Aşağı | 🟡 Orta Yokuş",
  "modes": ["Yokuşsuz", "Arkadaş Grubu"],
  "hasFerry": false,
  "transitLine": "Semt1 ➔ Semt2 ➔ Semt3",
  "stops": [
    {
      "id": "s1",
      "time": "10:30",
      "stay": "40 dk",
      "type": "sight",
      "title": "Durak Adı",
      "desc": "Kısa ve net açıklama",
      "tip": "Pratik yerel ipucu",
      "lat": 41.0000,
      "lng": 29.0000,
      "transitNext": {
        "icon": "footprints",
        "mode": "walk",
        "label": "🚶 Yürüyüş • 10 dk • Düz ayak"
      }
    },
    {
      "id": "s2",
      "time": "12:30",
      "stay": "1 sa",
      "type": "mola",
      "title": "Yol Üstü Öğle & Kahve Molası",
      "desc": "Rotadan sapmadan seçebileceğin 3 gerçek lezzet durağı:",
      "tip": "Masa veya saat ipucu",
      "selectedVenueIdx": 0,
      "venues": [
        {
          "name": "Mekan 1",
          "budget": "₺ Ekonomik",
          "dist": "150 m",
          "specialty": "Neyi meşhur",
          "lat": 41.0010,
          "lng": 29.0010
        }
      ],
      "transitNext": null
    }
  ]
}
(Son durağın transitNext değeri null olmalı. Vapur geçişi varsa mode: 'ferry' ve icon: 'ship', tramvay/metro varsa mode: 'transit' ve icon: 'train' kullan.)`;

        const geminiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key=${apiKey}`;

        const apiRes = await fetch(geminiUrl, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                contents: [{ parts: [{ text: prompt }] }],
                generationConfig: {
                    responseMimeType: 'application/json',
                    temperature: 0.9
                }
            })
        });

        const apiData = await apiRes.json();
        if (!apiRes.ok) {
            return res.status(502).json({ error: apiData?.error?.message || 'Yapay zeka servisi hata verdi.' });
        }

        const rawText = apiData?.candidates?.[0]?.content?.parts?.[0]?.text;
        if (!rawText) {
            return res.status(502).json({ error: 'Yapay zekadan boş yanıt döndü.' });
        }

        const cleanJson = rawText.replace(/^```json\s*/i, '').replace(/```$/i, '').trim();
        const route = JSON.parse(cleanJson);

        if (!route || !Array.isArray(route.stops) || route.stops.length === 0) {
            return res.status(502).json({ error: 'Üretilen rota formatı eksik, tekrar deneyin.' });
        }

        const routeId = 'ai-' + Date.now();
        route.id = routeId;
        route.rating = 'AI';
        route.usersCount = 'Özel';
        route.heroPhoto = 'https://images.unsplash.com/photo-1524231757912-21f4fe3a7200?auto=format&fit=crop&w=900&q=80';
        route.fallbackGradient = 'from-teal-700 via-indigo-800 to-slate-900';
        route.shortTitle = `✨ ${route.shortTitle || place}`;
        route.stops = route.stops.map((s, idx) => ({
            ...s,
            id: `${routeId}-s${idx + 1}`,
            selectedVenueIdx: s.type === 'mola' ? 0 : undefined
        }));

        return res.status(200).json({ route });
    } catch (err) {
        return res.status(500).json({ error: 'Rota işlenirken hata oluştu: ' + err.message });
    }
};