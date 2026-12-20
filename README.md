# ŞAFAK 2028

Kişisel görev süresi takip ve motivasyon uygulaması. Başlangıç ve bitiş tarihleri varsayılan olarak 10.07.2024 ve 10.07.2028’dir. Tarih aritmetiği UTC takvim günleriyle yapılır; arayüz tarihi cihazın yerel takviminde gösterir.

## Web’de çalıştırma

Node.js 20+ kurulu olmalı. Proje klasöründe `npm run web` çalıştırıp `http://127.0.0.1:4173` adresini açın. Uygulama statik dosyalardan oluşur; internet bağlantısı yalnızca Google Fonts için gerekir. Yerel yazı tiplerine düşerek çevrimdışı da kullanılabilir.

## Windows masaüstü uygulaması

`npm install` ardından `npm start` ile Electron penceresini açın. Pencere kapatıldığında tepsiye gizlenir; tepsi menüsünden açılabilir, her zaman üstte tutulabilir veya Windows başlangıcına eklenebilir. Taşımak ve boyutlandırmak için standart pencere çerçevesi kullanılır. Taşınabilir Windows paketi `npm run package:win` ile hazırlanır.

## Özellikler

- Canlı kalan gün/saat/dakika/saniye, geçen ve kalan takvim süresi, ilerleme göstergesi.
- Aylar arasında gezinilebilen görev takvimi; bugün, geçmiş, izin ve not işaretleri.
- Günlük not, ruh hali ve önemli gün kaydı.
- 1461 karelik görev haritası, kilometre taşları ve izin/özel tarih sayacı.
- Başlangıç/bitiş tarihlerini ve vurgu rengini değiştirme; JSON yedeği indirme.
- Tüm uygulama verileri tarayıcı/Electron profilinin localStorage alanında cihazda tutulur; hesap veya bulut eşitlemesi yoktur.

## Proje yapısı

`index.html` arayüz iskeleti, `styles.css` tasarım ve responsive kurallar, `app.js` tarih/kalıcılık/etkileşim mantığı, `electron/main.cjs` Windows masaüstü kabuğu, `tools/serve.cjs` bağımlılıksız yerel web sunucusudur.
