# New Year Around Us

Mesaj: "Ağacın altındaki en güzel hediye, etrafındaki insanlardır."
Tasarım: tasarım kitindeki (tasarim-kiti) gece + altın görünümü.

## Dosyalar
- index.html: Ana sayfa (açılış animasyonu, hero fotoğrafı, geri sayım, ağaç ve hediyeler, kayan yazı, parallax bant, kartlar, mozaik)
- story.html: Hikâye (4 bölümlük anlatı)
- gallery.html: 30 fotoğraflık çerçeveli galeri (filtre, arama, büyük görüntüleyici)
- wishes.html: Dilek duvarı
- css/style.css: Tasarım kitinin stilleri ve siteye özel ekler (harici CSS)
- js/main.js: Kaydırma efektleri, menü, animasyonlar, galeri, dilekler
- js/photos.js: Fotoğraf listesi (başlık, kategori, duygu kelimesi)
- img/foto-01.jpg … foto-30.jpg: sitenin 30 fotoğrafı (dikey 9:16, 900×1600)
- img/hero.jpg: girişteki sağ fotoğraf · img/bant.jpg: parallax bandın fotoğrafı

## Fotoğrafları değiştirmek
Yeni fotoğrafı aynı adla img/ klasörüne koyun. Başlık, kategori ve duygu kelimesini js/photos.js dosyasından değiştirin.
Kategoriler: trees, lights, cozy, shops, decor.
Bütün fotoğraflar dikey 9:16 (900×1600) olarak kırpıldı.

## Hocanın kriterleri
**Physical features (%30)**
- Renk paleti: Night #0c0d12, Ivory #f6f1e8, Gold #d6b26e, Berry #a8323a, Pine #24483b. Zemin koyu, yazı krem, vurgu her yerde altın.
- Fotoğraf kalitesi ve yönü: galerideki fotoğrafların hepsi dikey 9:16, beyaz paspartulu ahşap çerçevede.
- Leading (satır aralığı): dev başlık 1.05, ara başlık 1.2, paragraf 1.8, altyazı 1.55.
- 4 font ailesi: Cormorant Garamond (başlık), Jost Light (metin), Pinyon Script (el yazısı vurgu), DM Mono (menü, buton, etiket, sayı).

**Functionality / Technical (%30)**
- Navigasyon: sabit üst menü, kaydırınca buzlu cam olur, aktif sayfanın altı altın çizgili, mobilde Menu butonu.
- Filtreleme: galeride 5 kategori çipi ve arama, sayaç ve ok tuşlarıyla gezilen büyük görüntüleyici.
- Sayfalar düzgün: 4 sayfa, telefon ve bilgisayarda uyumlu.
- CSS bağlantısı: <link rel="stylesheet" href="css/style.css">

**HCI (%40)**
- Loss aversion: "Some moments happen once a year. Some only happen once." bandı, kalan gün sayısı, "yılın %95'i geçti" çubuğu, canlı geri sayım.
- Direct emotion: her fotoğrafın altında tek bir duygu kelimesi (Comfort, Joy, Wonder…), hediyelere tıklayınca çıkan mesajlar.
- Stress out the main emotion: kayan duygu kelimeleri şeridi ve tam genişlik alıntı.
- Narrative: hikâye sayfasındaki 4 bölüm (The road home, Cafés, The city, Home).

## Hareketler
Kaydırınca beliren öğeler (.reveal), kayan yazı şeridi, parallax bant, hero fotoğrafında yavaş yakınlaşma, menü çizgisi, buton ve çerçeve hover efektleri. Hepsi cubic-bezier(.2,.7,.2,1) eğrisini kullanır ve "hareketi azalt" ayarında kapanır.
