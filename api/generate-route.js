const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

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
            ? `\nTEKRAR YASAĞI: Bu durakları kesinlikle tekrar önerme, farklı yerler seç: ${excludeStops.join(', ')}`
            : '';

        const prompt = `Sen İstanbul'u ve Türkiye'yi çok iyi bilen uzman bir gezi rota mimarısın.
İstek:
- Bölge/Güzergah: ${place}
- Süre: ${duration} (Toplam ${stopCount} durak; 1 veya 2 tanesi yemek/kahve 'mola' durağı olsun)
- Mod: ${vibe} | Kiminle: ${group} | Not: ${notes || 'Yok'}${excludeText}

Kurallar:
1. Durakları coğrafi olarak mantıklı ve yokuş aşağı/düz akacak sıraya diz.
2. Gerçek mekan isimleri ve doğru ondalık enlem/boylam (lat, lng) ver.
3. 'mola' duraklarında yürüme mesafesinde 3 gerçek mekan (venues) ve bütçe ('₺ Ekonomik', '₺₺ Standart', '₺₺₺ Keyif') ekle.
4. Sadece aşağıdaki JSON formatında yanıt dön:
{
  "title": "Rota başlığı",
  "shortTitle": "Başlangıç → Bitiş",
  "start": "Başlangıç semti",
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
      "desc": "Kısa açıklama",
      "tip": "Pratik yerel ipucu",
      "lat": 41.0000,
      "lng": 29.0000,
      "transitNext": { "icon": "footprints", "mode": "walk", "label": "🚶 Yürüyüş • 10 dk" }
    },
    {
      "id": "s2",
      "time": "12:30",
      "stay": "1 sa",
      "type": "mola",
      "title": "Yol Üstü Mola",
      "desc": "Rotadan sapmadan 3 lezzet seçeneği:",
      "tip": "Saat veya masa ipucu",
      "selectedVenueIdx": 0,
      "venues": [
        { "name": "Mekan 1", "budget": "₺ Ekonomik", "dist": "150 m", "specialty": "Öne çıkan lezzet", "lat": 41.0010, "lng": 29.0010 }
      ],
      "transitNext": null
    }
  ]
}`;

        // Yoğunluk (503) durumunda sırayla denenecek model ve bekleme zinciri
        const attempts = [
            { model: 'gemini-3.5-flash-lite', delay: 0 },
            { model: 'gemini-3.5-flash', delay: 300 },
            { model: 'gemini-2.5-flash-lite', delay: 400 },
            { model: 'gemini-3.5-flash-lite', delay: 800 }
        ];

        let route = null;
        let lastError = 'Yapay zeka sunucusu şu an yoğun.';

        for (const step of attempts) {
            if (step.delay > 0) await sleep(step.delay);

            try {
                const geminiUrl = `https://generativelanguage.googleapis.com/v1beta/models/${step.model}:generateContent?key=${apiKey}`;
                const apiRes = await fetch(geminiUrl, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        contents: [{ parts: [{ text: prompt }] }],
                        generationConfig: {
                            responseMimeType: 'application/json',
                            temperature: 0.85,
                            maxOutputTokens: 2500
                        }
                    })
                });

                const apiData = await apiRes.json();
                if (!apiRes.ok) {
                    lastError = apiData?.error?.message || `HTTP ${apiRes.status}`;
                    continue; // Hata varsa kullanıcıya göstermeden sonraki denemeye geç
                }

                const rawText = apiData?.candidates?.[0]?.content?.parts?.[0]?.text;
                if (!rawText) continue;

                const cleanJson = rawText.replace(/^```json\s*/i, '').replace(/```$/i, '').trim();
                const parsed = JSON.parse(cleanJson);

                if (parsed && Array.isArray(parsed.stops) && parsed.stops.length > 0) {
                    route = parsed;
                    break; // Başarılı rota alındı, döngüden çık
                }
            } catch (e) {
                lastError = e.message;
            }
        }

        if (!route) {
            return res.status(503).json({
                error: 'Google sunucuları şu an anlık yoğunluk yaşıyor, birkaç saniye sonra tekrar dene.'
            });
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