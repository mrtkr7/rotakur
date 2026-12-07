window.EXTRA_ROUTES = [
    {
        id: 'uskudar-kuzguncuk-beylerbeyi',
        title: "Üsküdar'dan Kuzguncuk & Beylerbeyi Boğaz Hattı",
        shortTitle: 'Üsküdar → Kuzguncuk → Beylerbeyi',
        start: 'Üsküdar',
        durationGroup: '5-6 Saat',
        durationText: '5 Saat',
        distance: '4.4 km',
        slope: 'Yokuşsuz',
        slopeBadge: '🟢 Yokuşsuz',
        modes: ['Yokuşsuz', 'Arkadaş Grubu'],
        hasFerry: true,
        rating: '4.9',
        usersCount: '1.9B',
        transitLine: 'Üsküdar ➔ Sahil ➔ Kuzguncuk ➔ Beylerbeyi',
        heroPhoto: 'https://images.unsplash.com/photo-1541432901042-2d8bd64b4a9b?auto=format&fit=crop&w=900&q=80',
        fallbackGradient: 'from-amber-700 via-orange-800 to-slate-900',
        stops: [
            {
                id: 'r5-s1', time: '10:00', stay: '30 dk', type: 'sight',
                title: 'Üsküdar Meydanı & Şemsi Paşa (Kuşkonmaz) Camii',
                desc: 'Mimar Sinan’ın Boğaz’a sıfır zarif eseri ve karşıda Tarihi Yarımada silueti.',
                tip: 'Cami avlusundaki sahil duvarında sabah güneşi arkandan gelir, fotoğraf için en net açıdır.',
                lat: 41.0258, lng: 29.0117,
                transitNext: { icon: 'footprints', mode: 'walk', label: '🚶 Sahil Yürüyüşü • 18 dk • Düz ayak' }
            },
            {
                id: 'r5-s2', time: '10:50', stay: '50 dk', type: 'sight',
                title: 'Kuzguncuk İcadiye Caddesi & Renkli Evler',
                desc: 'Cumbalı ahşap evler, komşu cami-kilise-sinagog kültürü ve sakin mahalle atmosferi.',
                tip: 'Perihan Abla Sokağı ve Üryanizade Sokağı ana caddeden çok daha sakin ve fotojeniktir.',
                lat: 41.0345, lng: 29.0303,
                transitNext: { icon: 'footprints', mode: 'walk', label: '🚶 Yürüyüş • 4 dk • İcadiye içi' }
            },
            {
                id: 'r5-s3', time: '11:45', stay: '35 dk', type: 'sight',
                title: 'Kuzguncuk Bostanı',
                desc: 'Şehrin ortasında 700 yıllık tarihi tarım alanı ve gölgeli dinlenme bankları.',
                tip: 'Bostanın arka yamacındaki merdivenlerden tüm vadiyi tek karede görebilirsin.',
                lat: 41.0334, lng: 29.0315,
                transitNext: { icon: 'footprints', mode: 'walk', label: '🚶 Yürüyüş • 5 dk • Mola durağı' }
            },
            {
                id: 'r5-s4', time: '12:30', stay: '1 sa', type: 'mola',
                title: 'Kuzguncuk Öğle & Kahve Molası',
                desc: 'İcadiye çevresinde yürüyüş rotasından çıkmadan oturabileceğin 3 keyifli durak:',
                tip: 'Hafta sonu 13:00 sonrası kalabalıklaştığı için 12:30 civarı masa bulmak kolaydır.',
                selectedVenueIdx: 0,
                venues: [
                    { name: 'Kuzguncuk Fırını', budget: '₺ Ekonomik', dist: '110 m', specialty: 'Sıcak mantarlı kiş, poğaça ve taze demleme çay', lat: 41.0341, lng: 29.0306 },
                    { name: 'Nail Kitabevi & Kafe', budget: '₺₺ Standart', dist: '140 m', specialty: 'İki katlı tarihi kitapçı içinde nitelikli kahve', lat: 41.0348, lng: 29.0301 },
                    { name: 'İsmet Baba Balık Lokantası', budget: '₺₺₺ Keyif', dist: '210 m', specialty: 'İskele yanında Boğaz’a sıfır klasik mezeler', lat: 41.0355, lng: 29.0294 }
                ],
                transitNext: { icon: 'footprints', mode: 'walk', label: '🚶 Sahil Yolu / 15B Otobüs • 15 dk • Beylerbeyi yönüne' }
            },
            {
                id: 'r5-s5', time: '13:50', stay: '1 sa 10 dk', type: 'sight',
                title: 'Beylerbeyi Sarayı & Köprü Altı Sahili',
                desc: '15 Temmuz Şehitler Köprüsü’nün hemen ayağında mermer bahçeli Osmanlı yazlık sarayı.',
                tip: 'Saray Pazartesi günleri kapalıdır; açık günlerde bahçe biletiyle bile deniz kenarında yürüyebilirsin.',
                lat: 41.0425, lng: 29.0401,
                transitNext: { icon: 'footprints', mode: 'walk', label: '🚶 Yürüyüş • 6 dk • Beylerbeyi İskelesi' }
            },
            {
                id: 'r5-s6', time: '15:10', stay: '45 dk', type: 'mola',
                title: 'Beylerbeyi İskele Kapanış Molası',
                desc: 'Köprü manzarasına karşı günü tatlandıracak 3 sahil seçeneği:',
                tip: 'Gün batımına yakın saatlerde köprü ışıkları yanarken sahil çok keyifli olur.',
                selectedVenueIdx: 0,
                venues: [
                    { name: 'Beylerbeyi İskele Çay Bahçesi', budget: '₺ Ekonomik', dist: '90 m', specialty: 'Denize sıfır çay, tost ve köprü manzarası', lat: 41.0451, lng: 29.0416 },
                    { name: 'Çikolatacı Aziz Bey', budget: '₺₺ Standart', dist: '130 m', specialty: 'El yapımı sıcak çikolata ve trüf çeşitleri', lat: 41.0446, lng: 29.0422 },
                    { name: 'Villa Bosphorus', budget: '₺₺₺ Keyif', dist: '170 m', specialty: 'Boğaz kıyısında akşam yemeği ve tatlı', lat: 41.0458, lng: 29.0419 }
                ],
                transitNext: null
            }
        ]
    },
    {
        id: 'moda-kalamis-caddebostan',
        title: "Moda'dan Kalamış & Caddebostan'a Sahil Akışı",
        shortTitle: 'Moda → Kalamış → Caddebostan',
        start: 'Kadıköy',
        durationGroup: '2-4 Saat',
        durationText: '4 Saat',
        distance: '5.2 km',
        slope: 'Yokuşsuz',
        slopeBadge: '🟢 Yokuşsuz',
        modes: ['Yokuşsuz', 'Arkadaş Grubu'],
        hasFerry: false,
        rating: '4.8',
        usersCount: '3.1B',
        transitLine: 'Bahariye ➔ Moda ➔ Kalamış ➔ Caddebostan',
        heroPhoto: 'https://images.unsplash.com/photo-1527838832700-5059252407fa?auto=format&fit=crop&w=900&q=80',
        fallbackGradient: 'from-sky-700 via-blue-800 to-indigo-950',
        stops: [
            {
                id: 'r6-s1', time: '13:00', stay: '30 dk', type: 'sight',
                title: 'Bahariye & Moda Caddesi',
                desc: 'Nostaljik tramvay sesi, plakçılar, butik pasajlar ve Kadıköy’ün en canlı yürüyüş aksı.',
                tip: 'Süreyya Operası önünden sağa kırıp ara sokaklara girersen kalabalıktan sıyrılırsın.',
                lat: 40.9869, lng: 29.0289,
                transitNext: { icon: 'footprints', mode: 'walk', label: '🚶 Yürüyüş • 6 dk • Moda merkez' }
            },
            {
                id: 'r6-s2', time: '13:40', stay: '45 dk', type: 'mola',
                title: 'Moda Kahve & Kruvasan Molası',
                desc: 'Sahile inmeden önce eline kahveni alıp enerji toplayabileceğin 3 popüler durak:',
                tip: 'Kahveni karton bardakta alıp yürüyüşe devam etmek istersen sıra çok hızlı ilerler.',
                selectedVenueIdx: 0,
                venues: [
                    { name: 'Story Coffee Roasters', budget: '₺₺ Standart', dist: '120 m', specialty: 'Kendi kavurdukları çekirdeklerle soğuk/sıcak kahve', lat: 40.9845, lng: 29.0279 },
                    { name: 'Dondurmacı Ali Usta', budget: '₺ Ekonomik', dist: '150 m', specialty: 'Moda klasiği mevsim meyveli dondurma', lat: 40.9836, lng: 29.0273 },
                    { name: 'Brekkie Croissant & Cookie', budget: '₺₺ Standart', dist: '180 m', specialty: 'Taze dolgulu kruvasan ve brunch tabakları', lat: 40.9840, lng: 29.0288 }
                ],
                transitNext: { icon: 'footprints', mode: 'walk', label: '🚶 Yürüyüş • 8 dk • Moda Burnu’na iniş' }
            },
            {
                id: 'r6-s3', time: '14:35', stay: '40 dk', type: 'sight',
                title: 'Tarihi Moda İskelesi & Sahil Parkı',
                desc: 'Restore edilen tarihi iskele binası, Marmara esintisi ve Adalar manzarası.',
                tip: 'İskelenin üst katındaki kütüphane-kafe bölümü rüzgarlı havalarda harika bir sığınaktır.',
                lat: 40.9794, lng: 29.0249,
                transitNext: { icon: 'footprints', mode: 'walk', label: '🚶 Sahil Yürüyüşü • 20 dk • Yoğurtçu Parkı üzerinden' }
            },
            {
                id: 'r6-s4', time: '15:35', stay: '45 dk', type: 'sight',
                title: 'Kalamış Atatürk Parkı & Fenerbahçe Burnu',
                desc: 'Yat limanı boyunca geniş çim alanlar, yürüyüş parkuru ve sakin koy manzarası.',
                tip: 'Fenerbahçe Parkı’nın ucundaki kayalıklardan Tarihi Yarımada’nın tamamı görünür.',
                lat: 40.9698, lng: 29.0362,
                transitNext: { icon: 'footprints', mode: 'walk', label: '🚶 Sahil Yürüyüşü • 22 dk • Düz bisiklet/yürüyüş yolu' }
            },
            {
                id: 'r6-s5', time: '16:45', stay: '1 sa', type: 'mola',
                title: 'Caddebostan Sahil Gün Batımı & Akşam Molası',
                desc: 'Günü deniz kenarında veya Bağdat Caddesi paralelinde kapatmak için 3 seçenek:',
                tip: 'Hava güzelse kamp sandalyeni açıp çimlerde gün batımını izlemek buranın en güzel ritüelidir.',
                selectedVenueIdx: 0,
                venues: [
                    { name: 'Caddebostan Sahil Çimleri (Take-Away)', budget: '₺ Ekonomik', dist: '50 m', specialty: 'Kendi içeceğinle gün batımı ve deniz havası', lat: 40.9636, lng: 29.0622 },
                    { name: 'Zapata Bakery Caddebostan', budget: '₺₺ Standart', dist: '290 m', specialty: 'Ekşi mayalı sandviçler ve akşam kahvesi', lat: 40.9675, lng: 29.0628 },
                    { name: 'Brasserie Noir Bağdat Cd.', budget: '₺₺₺ Keyif', dist: '340 m', specialty: 'Bağdat Caddesi enerjisinde akşam yemeği', lat: 40.9665, lng: 29.0650 }
                ],
                transitNext: null
            }
        ]
    },
    {
        id: 'cihangir-cukurcuma-galataport',
        title: "Yokuş Aşağı Beyoğlu: Çukurcuma, Cihangir & Galataport",
        shortTitle: 'Galatasaray → Çukurcuma → Galataport',
        start: 'Beyoğlu',
        durationGroup: '2-4 Saat',
        durationText: '4 Saat',
        distance: '3.2 km',
        slope: 'Yokuş Aşağı',
        slopeBadge: '🟢 Yokuş Aşağı',
        modes: ['Yokuşsuz', 'Arkadaş Grubu'],
        hasFerry: false,
        rating: '4.9',
        usersCount: '1.7B',
        transitLine: 'İstiklal ➔ Çukurcuma ➔ Cihangir ➔ Tophane',
        heroPhoto: 'https://images.unsplash.com/photo-1564507592333-c60657eea523?auto=format&fit=crop&w=900&q=80',
        fallbackGradient: 'from-rose-800 via-amber-900 to-slate-900',
        stops: [
            {
                id: 'r7-s1', time: '11:00', stay: '25 dk', type: 'sight',
                title: 'Galatasaray Meydanı & Ara Sokak Girişi',
                desc: 'Yukarıdan başlayarak tüm Beyoğlu sırtlarını hiç yorulmadan aşağı doğru keşfedeceğimiz başlangıç.',
                tip: 'Taksim’den yürümek yerine M2 Metro Şişhane veya Taksim çıkışından buraya düz in.',
                lat: 41.0333, lng: 28.9776,
                transitNext: { icon: 'footprints', mode: 'walk', label: '🚶 Yokuş Aşağı • 6 dk • Çukurcuma’ya iniş' }
            },
            {
                id: 'r7-s2', time: '11:35', stay: '1 sa', type: 'sight',
                title: 'Çukurcuma Antikacılar & Masumiyet Müzesi',
                desc: 'Retro mobilyalar, plak dükkanları, sanat galerileri ve Orhan Pamuk’un romanından doğan müze.',
                tip: 'Faik Paşa Caddesi’ndeki antikacıların vitrinleri fotoğraf çekmek için harikadır.',
                lat: 41.0309, lng: 28.9799,
                transitNext: { icon: 'footprints', mode: 'walk', label: '🚶 Yürüyüş • 7 dk • Cihangir sırtı' }
            },
            {
                id: 'r7-s3', time: '12:45', stay: '1 sa', type: 'mola',
                title: 'Cihangir Ara Sokak Öğle & Kahve Molası',
                desc: 'Mahalle kedileri ve sakin kafeler eşliğinde soluklanabileceğin 3 sevilen nokta:',
                tip: 'Cihangir Camii yanındaki parktan Boğaz’a bakıp kısa bir mola vermeyi unutma.',
                selectedVenueIdx: 0,
                venues: [
                    { name: 'Journey Cihangir', budget: '₺₺ Standart', dist: '130 m', specialty: 'Zengin kahvaltı, bowl ve rahat çalışma/sohbet ortamı', lat: 41.0322, lng: 28.9841 },
                    { name: 'Kahve6', budget: '₺₺ Standart', dist: '160 m', specialty: 'Arka bahçesinde sakin öğle yemeği ve ev yapımı limonata', lat: 41.0315, lng: 28.9830 },
                    { name: 'Özkonak Lokantası', budget: '₺ Ekonomik', dist: '190 m', specialty: '1963’ten beri ev yemekleri ve tereyağlı pilav', lat: 41.0328, lng: 28.9838 }
                ],
                transitNext: { icon: 'footprints', mode: 'walk', label: '🚶 Yokuş Aşağı • 10 dk • Boğazkesen’den sahile' }
            },
            {
                id: 'r7-s4', time: '14:00', stay: '35 dk', type: 'sight',
                title: 'Tophane-i Amire & Kılıç Ali Paşa Camii',
                desc: 'Mimar Sinan’ın denize nazır eseri, tarihi Tophane Çeşmesi ve kültür sanat avlusu.',
                tip: 'Kılıç Ali Paşa Camii’nin iç aydınlatması öğleden sonra güneşinde çok etkileyicidir.',
                lat: 41.0265, lng: 28.9810,
                transitNext: { icon: 'footprints', mode: 'walk', label: '🚶 Yürüyüş • 4 dk • Sahil bandı' }
            },
            {
                id: 'r7-s5', time: '14:40', stay: '1 sa', type: 'sight',
                title: 'İstanbul Modern & Galataport Sahil Yürüyüşü',
                desc: 'Renzo Piano imzalı modern sanat müzesi ve Tarihi Yarımada’ya karşı 1.2 km sahil gezintisi.',
                tip: 'Müzenin üst kat terasındaki yansıtmalı su havuzu Boğaz’la birleşen harika bir manzara sunar.',
                lat: 41.0259, lng: 28.9828,
                transitNext: null
            }
        ]
    },
    {
        id: 'balat-fener-pierre-loti',
        title: "Fener & Balat Renkli Sokaklardan Pierre Loti'ye",
        shortTitle: 'Fener → Balat → Pierre Loti',
        start: 'Fatih',
        durationGroup: '5-6 Saat',
        durationText: '5.5 Saat',
        distance: '4.2 km',
        slope: 'Orta Yokuş',
        slopeBadge: '🟡 Orta Yokuş',
        modes: ['Arkadaş Grubu'],
        hasFerry: false,
        rating: '4.8',
        usersCount: '2.7B',
        transitLine: 'Fener ➔ Balat ➔ T5 Tramvay ➔ Eyüp & Teleferik',
        heroPhoto: 'https://images.unsplash.com/photo-1589561454226-796a8aa89b05?auto=format&fit=crop&w=900&q=80',
        fallbackGradient: 'from-fuchsia-800 via-rose-800 to-slate-900',
        stops: [
            {
                id: 'r8-s1', time: '10:30', stay: '30 dk', type: 'sight',
                title: 'Sveti Stefan (Demir) Kilisesi',
                desc: 'Dünyada tamamı dökme demirden yapılmış nadir yapılardan biri; Haliç kıyısında parlayan miras.',
                tip: 'Giriş ücretsizdir; sabah 11:00 öncesi tur otobüsleri gelmeden gezmek çok rahattır.',
                lat: 41.0319, lng: 28.9496,
                transitNext: { icon: 'footprints', mode: 'walk', label: '🚶 Yürüyüş • 7 dk • Fener yokuşu' }
            },
            {
                id: 'r8-s2', time: '11:10', stay: '45 dk', type: 'sight',
                title: 'Fener Rum Lisesi (Kırmızı Mektep) & Merdivenli Yokuş',
                desc: 'Bordo tuğlalı görkemli mimari ve Balat’ın simgesi renkli evlerin sıralandığı sokaklar.',
                tip: 'Kiremit Caddesi ve Merdivenli Yokuş’u birbirine bağlayarak tek turda iki ikonik noktayı gez.',
                lat: 41.0291, lng: 28.9492,
                transitNext: { icon: 'footprints', mode: 'walk', label: '🚶 Yürüyüş • 6 dk • Vodina Caddesi' }
            },
            {
                id: 'r8-s3', time: '12:05', stay: '45 dk', type: 'sight',
                title: 'Vodina Caddesi & Çıfıt Çarşısı',
                desc: 'Antikacılar, mezat dükkanları, nostaljik bakkallar ve duvar resimleriyle dolu canlı cadde.',
                tip: 'Hafta sonu öğleden sonra yapılan sokak mezatlarına denk gelirsen kısa bir süre izlemesi çok keyiflidir.',
                lat: 41.0302, lng: 28.9482,
                transitNext: { icon: 'footprints', mode: 'walk', label: '🚶 Yürüyüş • 4 dk • Yemek & kahve molası' }
            },
            {
                id: 'r8-s4', time: '13:00', stay: '1 sa 10 dk', type: 'mola',
                title: 'Balat Öğle & Kahve Molası',
                desc: 'Balat’ın en yüksek puanlı fırın ve kahvecilerinden 3 nokta atışı seçenek:',
                tip: 'Yemek sonrası kahve için yürüyerek 2 dakikalık mesafedeki kavurmacıya geçebilirsin.',
                selectedVenueIdx: 0,
                venues: [
                    { name: 'Forno Balat', budget: '₺₺ Standart', dist: '130 m', specialty: 'Taş fırında ince hamur lahmacun, pide ve pizza', lat: 41.0314, lng: 28.9481 },
                    { name: 'Coffee Department', budget: '₺₺ Standart', dist: '180 m', specialty: 'İstanbul’un en iyi 3. nesil kahve kavurucularından', lat: 41.0318, lng: 28.9472 },
                    { name: 'Maison Balat', budget: '₺₺ Standart', dist: '110 m', specialty: 'Antikalarla dolu dekorasyonda kahve ve tatlı', lat: 41.0308, lng: 28.9488 }
                ],
                transitNext: { icon: 'train', mode: 'transit', label: '🚋 T5 Haliç Tramvayı • 8 dk • Balat → Eyüpsultan Teleferik' }
            },
            {
                id: 'r8-s5', time: '14:30', stay: '35 dk', type: 'sight',
                title: 'Eyüpsultan Meydanı & Teleferik Çıkışı',
                desc: 'Tarihi meydan atmosferi ve 3 dakikalık teleferik yolculuğuyla Haliç’in tepesine çıkış.',
                tip: 'Teleferikte sıra 15 dakikayı aşarsa yürüyüş patikasından 12 dakikada tepeye çıkabilirsin.',
                lat: 41.0479, lng: 28.9339,
                transitNext: { icon: 'footprints', mode: 'walk', label: '🚡 Teleferik • 4 dk • Pierre Loti Tepesi' }
            },
            {
                id: 'r8-s6', time: '15:10', stay: '50 dk', type: 'sight',
                title: 'Pierre Loti Tepesi Haliç Seyri',
                desc: 'Altın Boynuz’u baştan sona gören panoramik çay bahçesi ve gün batımı noktası.',
                tip: 'En öndeki seyir terasında yer bulamazsan bir alt kademedeki teras aynı manzarayı çok daha sakin sunar.',
                lat: 41.0536, lng: 28.9336,
                transitNext: null
            }
        ]
    },
    {
        id: 'arnavutkoy-bebek-emirgan',
        title: "Arnavutköy'den Bebek & Emirgan Boğaz Yürüyüşü",
        shortTitle: 'Arnavutköy → Bebek → Emirgan',
        start: 'Beşiktaş',
        durationGroup: '5-6 Saat',
        durationText: '5 Saat',
        distance: '5.8 km',
        slope: 'Yokuşsuz',
        slopeBadge: '🟢 Yokuşsuz',
        modes: ['Yokuşsuz', 'Arkadaş Grubu'],
        hasFerry: false,
        rating: '4.9',
        usersCount: '2.2B',
        transitLine: 'Arnavutköy ➔ Bebek ➔ Rumeli Hisarı ➔ Emirgan',
        heroPhoto: 'https://images.unsplash.com/photo-1524231757912-21f4fe3a7200?auto=format&fit=crop&w=900&q=80',
        fallbackGradient: 'from-emerald-800 via-teal-800 to-slate-900',
        stops: [
            {
                id: 'r9-s1', time: '10:00', stay: '35 dk', type: 'sight',
                title: 'Arnavutköy Tarihi Ahşap Yalıları',
                desc: 'Boğaz’ın en zarif Osmanlı dönemi ahşap konakları ve balıkçı tekneleriyle dolu sahil.',
                tip: 'Bebek yönüne giderken deniz tarafındaki kaldırımdan yürürsen yalıları karşıdan net görürsün.',
                lat: 41.0674, lng: 29.0434,
                transitNext: { icon: 'footprints', mode: 'walk', label: '🚶 Boğaz Yürüyüşü • 15 dk • Dümdüz sahil' }
            },
            {
                id: 'r9-s2', time: '10:50', stay: '35 dk', type: 'sight',
                title: 'Bebek Parkı & Sahil Bandı',
                desc: 'Boğaz’ın en enerjik sabah yürüyüş rotası, Mısır Konsolosluğu ve yat koyu.',
                tip: 'Bebek Camii önündeki banklar sabah rüzgarını hissetmek için idealdir.',
                lat: 41.0769, lng: 29.0443,
                transitNext: { icon: 'footprints', mode: 'walk', label: '🚶 Yürüyüş • 3 dk • Mola durağı' }
            },
            {
                id: 'r9-s3', time: '11:30', stay: '50 dk', type: 'mola',
                title: 'Bebek Kahve & Badem Ezmesi Molası',
                desc: 'Bebek’te yıllardır değişmeyen klasikler ve modern kahveciler:',
                tip: 'Meşhur Bebek Badem Ezmesi’nden küçük paket alıp yürüyüşte atıştırmak güzel bir gelenektir.',
                selectedVenueIdx: 0,
                venues: [
                    { name: 'Bebek Kahve', budget: '₺₺ Standart', dist: '90 m', specialty: '1945’ten beri denize sıfır demleme çay ve kaşarlı tost', lat: 41.0772, lng: 29.0438 },
                    { name: 'Meşhur Bebek Badem Ezmesi', budget: '₺₺ Standart', dist: '160 m', specialty: '1904’ten beri günlük taze el yapımı badem ezmesi', lat: 41.0785, lng: 29.0442 },
                    { name: 'Cup of Joy Bebek', budget: '₺₺ Standart', dist: '140 m', specialty: 'Ara sokakta nitelikli kahve ve fit tatlılar', lat: 41.0776, lng: 29.0431 }
                ],
                transitNext: { icon: 'footprints', mode: 'walk', label: '🚶 Sahil Yürüyüşü • 18 dk • Aşiyan üzerinden' }
            },
            {
                id: 'r9-s4', time: '12:40', stay: '50 dk', type: 'sight',
                title: 'Aşiyan & Rumeli Hisarı',
                desc: 'Boğaz’ın en dar noktasında Fatih Sultan Mehmet’in 4 ayda inşa ettirdiği görkemli hisar.',
                tip: 'FSM Köprüsü’nü ve Anadolu Hisarı’nı aynı kadrajda yakalamak için hisar önü iskeleye uğra.',
                lat: 41.0848, lng: 29.0566,
                transitNext: { icon: 'footprints', mode: 'walk', label: '🚌 Sahil Otobüsü / Yürüyüş • 15 dk • Emirgan yönüne' }
            },
            {
                id: 'r9-s5', time: '13:50', stay: '1 sa 15 dk', type: 'sight',
                title: 'Emirgan Korusu & Sarı Köşk',
                desc: 'Asırlık çamlar, göletler, rengarenk çiçek bahçeleri ve tarihi köşklerde dinlenme.',
                tip: 'Korunun üst kapısı yerine alt kapısından girip Sarı Köşk’te uygun fiyatlı belediye tesisi molası verebilirsin.',
                lat: 41.1086, lng: 29.0545,
                transitNext: null
            }
        ]
    },
    {
        id: 'tarihi-yarimada-klasigi',
        title: "Tarihi Yarımada Klasiği: Yerebatan, Topkapı & Süleymaniye",
        shortTitle: 'Yerebatan → Topkapı → Süleymaniye',
        start: 'Sultanahmet',
        durationGroup: 'Tam Gün',
        durationText: '7 Saat',
        distance: '4.8 km',
        slope: 'Orta Yokuş',
        slopeBadge: '🟡 Orta Yokuş',
        modes: ['Arkadaş Grubu'],
        hasFerry: false,
        rating: '4.9',
        usersCount: '3.5B',
        transitLine: 'Sultanahmet ➔ Topkapı ➔ Kapalıçarşı ➔ Süleymaniye',
        heroPhoto: 'https://images.unsplash.com/photo-1541432901042-2d8bd64b4a9b?auto=format&fit=crop&w=900&q=80',
        fallbackGradient: 'from-amber-800 via-yellow-900 to-slate-900',
        stops: [
            {
                id: 'r10-s1', time: '09:00', stay: '45 dk', type: 'sight',
                title: 'Yerebatan Sarnıcı',
                desc: '336 mermer sütun, Medusa başları ve büyüleyici ışıklandırmasıyla Bizans yeraltı mirası.',
                tip: 'Kapı açılış saatinde (09:00) girersen bilet kuyruğu beklemeden sakin fotoğraflar çekersin.',
                lat: 41.0084, lng: 28.9779,
                transitNext: { icon: 'footprints', mode: 'walk', label: '🚶 Yürüyüş • 8 dk • Ayasofya yanından saraya' }
            },
            {
                id: 'r10-s2', time: '10:00', stay: '2 sa 30 dk', type: 'sight',
                title: 'Topkapı Sarayı Müzesi',
                desc: '400 yıl Osmanlı’ya ev sahipliği yapan avlular, Harem dairesi ve Boğaz’a bakan Bağdat Köşkü.',
                tip: '4. Avlu’daki seyir terasında hem Haliç’i hem Marmara’yı aynı anda izlemeden çıkma.',
                lat: 41.0115, lng: 28.9834,
                transitNext: { icon: 'footprints', mode: 'walk', label: '🚶 Yokuş Aşağı • 10 dk • Sirkeci / Hocapaşa yönüne' }
            },
            {
                id: 'r10-s3', time: '12:45', stay: '1 sa', type: 'mola',
                title: 'Tarihi Yarımada Öğle Molası',
                desc: 'Saray gezisi sonrası yorgunluğu alacak 3 gerçek İstanbul lezzeti:',
                tip: 'Hocapaşa sokağı araç trafiğine kapalıdır ve hem hızlı hem lezzetli esnaf lokantalarıyla doludur.',
                selectedVenueIdx: 0,
                venues: [
                    { name: 'Şehzade Cağ Kebap', budget: '₺₺ Standart', dist: '160 m', specialty: 'Odun ateşinde Erzurum cağ kebabı ve lavaş', lat: 41.0138, lng: 28.9765 },
                    { name: 'Tarihi Sultanahmet Köftecisi', budget: '₺₺ Standart', dist: '250 m', specialty: '1920’den beri değişmeyen ızgara köfte ve piyaz', lat: 41.0081, lng: 28.9764 },
                    { name: 'Bitlisli Hocapaşa', budget: '₺ Ekonomik', dist: '190 m', specialty: 'Büryan kebabı ve perde pilavı', lat: 41.0145, lng: 28.9754 }
                ],
                transitNext: { icon: 'footprints', mode: 'walk', label: '🚶 Yürüyüş • 12 dk • Kapalıçarşı Nuruosmaniye kapısı' }
            },
            {
                id: 'r10-s4', time: '14:05', stay: '1 sa', type: 'sight',
                title: 'Kapalıçarşı & Beta Yeni Han',
                desc: '4.000’e yakın dükkanıyla dünyanın en eski çarşısı ve gizli kahve avluları.',
                tip: 'Kapalıçarşı Pazar günleri kapalıdır; açık günlerde Şark Kahvesi’nde mola verilebilir.',
                lat: 41.0107, lng: 28.9681,
                transitNext: { icon: 'footprints', mode: 'walk', label: '🚶 Yürüyüş • 11 dk • Beyazıt üzerinden Süleymaniye' }
            },
            {
                id: 'r10-s5', time: '15:20', stay: '1 sa', type: 'sight',
                title: 'Süleymaniye Camii & Haliç Terası',
                desc: 'Mimar Sinan’ın kalfalık eseri ve İstanbul’un en görkemli ücretsiz panoramik terası.',
                tip: 'Cami çıkışında Mimar Sinan Caddesi’ndeki teras kafelerde kuru fasulye veya Türk kahvesi eşliğinde günü bitir.',
                lat: 41.0161, lng: 28.9640,
                transitNext: null
            }
        ]
    },
    {
        id: 'cengelkoy-anadoluhisari-kanlica',
        title: "Sakin Anadolu Boğazı: Çengelköy, Hisar & Kanlıca",
        shortTitle: 'Çengelköy → A. Hisarı → Kanlıca',
        start: 'Üsküdar',
        durationGroup: '5-6 Saat',
        durationText: '5 Saat',
        distance: '4.5 km',
        slope: 'Yokuşsuz',
        slopeBadge: '🟢 Yokuşsuz',
        modes: ['Yokuşsuz', 'Arkadaş Grubu'],
        hasFerry: true,
        rating: '4.8',
        usersCount: '1.5B',
        transitLine: 'Çengelköy ➔ Küçüksu ➔ Anadolu Hisarı ➔ Kanlıca',
        heroPhoto: 'https://images.unsplash.com/photo-1527838832700-5059252407fa?auto=format&fit=crop&w=900&q=80',
        fallbackGradient: 'from-cyan-800 via-teal-900 to-slate-950',
        stops: [
            {
                id: 'r11-s1', time: '10:30', stay: '45 dk', type: 'sight',
                title: 'Tarihi Çengelköy Çınaraltı',
                desc: 'Asırlık çınar ağacının gölgesinde, dışarıdan aldığın börekle Boğaz’a karşı kahvaltı kültürü.',
                tip: 'Meydandaki Çengelköy Börekçisi’nden sıcak börek alıp Çınaraltı’na oturmak serbesttir.',
                lat: 41.0509, lng: 29.0512,
                transitNext: { icon: 'footprints', mode: 'walk', label: '🚌 Sahil Otobüsü (15/15F) • 10 dk • Küçüksu Kasrı' }
            },
            {
                id: 'r11-s2', time: '11:30', stay: '50 dk', type: 'sight',
                title: 'Küçüksu Kasrı',
                desc: 'Boğaz kıyısında dantel gibi işlenmiş neobarok mimarili küçük saray.',
                tip: 'Kasrın bahçesi düğün ve fotoğraf çekimleri için meşhurdur; sabah saatleri çok daha huzurludur.',
                lat: 41.0782, lng: 29.0650,
                transitNext: { icon: 'footprints', mode: 'walk', label: '🚶 Yürüyüş • 7 dk • Göksu Deresi boyunca' }
            },
            {
                id: 'r11-s3', time: '12:30', stay: '1 sa', type: 'mola',
                title: 'Göksu Deresi & Anadolu Hisarı Öğle Molası',
                desc: 'Dere kenarında sandalları izleyerek yemek yiyebileceğin 3 keyifli durak:',
                tip: 'Göksu Deresi kenarındaki yürüyüş yolu rüzgarlı havalarda bile korunaklıdır.',
                selectedVenueIdx: 0,
                venues: [
                    { name: 'Göksu Marine', budget: '₺₺ Standart', dist: '110 m', specialty: 'Dere kenarında sakin öğle yemeği ve çay', lat: 41.0816, lng: 29.0668 },
                    { name: 'BigChefs Anadolu Hisarı', budget: '₺₺₺ Keyif', dist: '170 m', specialty: 'Boğaz birleşim noktasında geniş dünya mutfağı', lat: 41.0825, lng: 29.0672 },
                    { name: 'Hisar İskele Esnaf Lokantaları', budget: '₺ Ekonomik', dist: '210 m', specialty: 'Mahalle içinde sıcak sulu yemek ve tost', lat: 41.0830, lng: 29.0667 }
                ],
                transitNext: { icon: 'footprints', mode: 'walk', label: '🚌 Sahil Otobüsü / Yürüyüş • 12 dk • Kanlıca İskelesi' }
            },
            {
                id: 'r11-s4', time: '13:50', stay: '1 sa', type: 'sight',
                title: 'Kanlıca Meydanı & Pudra Şekerli Yoğurt',
                desc: 'Boğaz’ın en sakin koylarından birinde asırlık Kanlıca yoğurdu ritüeli.',
                tip: 'Dönüşte trafiksiz ve keyifli bir kapanış için Kanlıca İskelesi’nden kalkan Boğaz vapuruna binebilirsin.',
                lat: 41.0998, lng: 29.0650,
                transitNext: null
            }
        ]
    },
    {
        id: 'buyukada-gunubirlik',
        title: "Büyükada Günübirlik: Köşkler, Çamlık & Gün Batımı",
        shortTitle: 'Bostancı/Kadıköy → Büyükada',
        start: 'Adalar',
        durationGroup: 'Tam Gün',
        durationText: '6.5 Saat',
        distance: '6.2 km',
        slope: 'Orta Yokuş',
        slopeBadge: '🟡 Orta Yokuş',
        modes: ['Arkadaş Grubu'],
        hasFerry: true,
        rating: '4.9',
        usersCount: '2.9B',
        transitLine: 'Vapur ➔ Saat Meydanı ➔ Nizam Köşkleri ➔ Dilburnu',
        heroPhoto: 'https://images.unsplash.com/photo-1589561454226-796a8aa89b05?auto=format&fit=crop&w=900&q=80',
        fallbackGradient: 'from-green-800 via-emerald-900 to-slate-950',
        stops: [
            {
                id: 'r12-s1', time: '10:00', stay: '25 dk', type: 'sight',
                title: 'Büyükada İskelesi & Saat Meydanı',
                desc: 'Mavi Marmara geçişi sonrası araç gürültüsünden uzak çam kokulu ada karşılaması.',
                tip: 'Bostancı’dan kalkan motorlarla geçiş sadece 35 dakika sürer; dönüş vapur saatini inerken fotoğrafla.',
                lat: 40.8748, lng: 29.1277,
                transitNext: { icon: 'footprints', mode: 'walk', label: '🚶 Yürüyüş • 12 dk • Nizam Caddesi’ne giriş' }
            },
            {
                id: 'r12-s2', time: '10:40', stay: '55 dk', type: 'sight',
                title: 'Nizam Caddesi Tarihi Köşkleri',
                desc: 'Begonvillerle sarılı ahşap konaklar, dingin sokaklar ve ada mimarisi.',
                tip: 'Ana meydandaki kalabalıktan 5 dakika uzaklaştığında tüm sokaklar sana kalır.',
                lat: 40.8695, lng: 29.1228,
                transitNext: { icon: 'footprints', mode: 'walk', label: '🚶 Çamlık Yürüyüşü • 18 dk • Deniz manzaralı yol' }
            },
            {
                id: 'r12-s3', time: '11:55', stay: '1 sa', type: 'sight',
                title: 'Dilburnu Tabiat Parkı',
                desc: 'Çam ağaçlarının denize uzandığı burunda piknik, hamak ve fotoğraf molası.',
                tip: 'Burundaki kayalıklardan Heybeliada ve İstanbul siluetini aynı karede çekebilirsin.',
                lat: 40.8648, lng: 29.1154,
                transitNext: { icon: 'footprints', mode: 'walk', label: '🚐 İETT Elektrikli Araç / Yürüyüş • 15 dk' }
            },
            {
                id: 'r12-s4', time: '13:15', stay: '1 sa 15 dk', type: 'mola',
                title: 'Büyükada Öğle & Tatlı Molası',
                desc: 'Tepe manzarası veya iskele çevresi için 3 güvenilir ada seçeneği:',
                tip: 'İskele çevresinde oturmadan önce menü fiyatlarını kontrol etmek her zaman iyi fikirdir.',
                selectedVenueIdx: 0,
                venues: [
                    { name: 'Büyükada Pastanesi (Roma Dondurması)', budget: '₺ Ekonomik', dist: '120 m', specialty: 'Tarihi pastanede sakızlı kurabiye ve milföy', lat: 40.8738, lng: 29.1274 },
                    { name: 'Yücetepe Kır Gazinosu (Aya Yorgi)', budget: '₺₺ Standart', dist: '350 m', specialty: 'Adanın zirvesinde 360 derece Marmara manzarasıyla köfte', lat: 40.8482, lng: 29.1201 },
                    { name: 'Milano Restaurant', budget: '₺₺₺ Keyif', dist: '95 m', specialty: 'İskele yakınında sakin bahçede deniz ürünleri', lat: 40.8745, lng: 29.1286 }
                ],
                transitNext: { icon: 'footprints', mode: 'walk', label: '🚶 Yürüyüş • 8 dk • Splendid Palas önü' }
            },
            {
                id: 'r12-s5', time: '14:45', stay: '45 dk', type: 'sight',
                title: 'Splendid Palas & İskele Gün Batımı',
                desc: '1908’den kalma kırmızı kubbeli ikonik otel ve dönüş vapuru öncesi son ada yürüyüşü.',
                tip: 'Dönüş vapurundan 15 dakika önce iskelede ol; hafta sonu 17:00 sonrası yoğunluk artar.',
                lat: 40.8722, lng: 29.1287,
                transitNext: null
            }
        ]
    }
];