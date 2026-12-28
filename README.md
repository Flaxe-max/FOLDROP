# FOLDROP 0.2

Don’t move the ball. Move the world.

## Oynanış

İlk kurulumda `npm ci` ve `npm run build` çalıştır. Çevrimdışı oynamak için **www/index.html** dosyasını aç. FeWare Engine ve yükleme ekranlarını dokunarak geçebilirsin. Oyun gerçek zamanlı 2B fizik, Canvas ve Web Audio kullanır.

- Ekranı basılı tutarak mavi veya yeşil kâğıt kanatları katla. Ters çalışan kanatlarda parmağını kaldır. Alttaki komut sıradaki hamleyi, çizgiler geçtiğin kapakları gösterir.
- Topun takıldığı anda kısa bir düzeltme payın var. Halka kapanmadan doğru hareketi yaparsan aynı tur devam eder. Aksi halde RETRY ile tekrar başla.
- Klavyede boşluk tuşuyla katla. R ile tekrar başlat ve Escape ile duraklat.
- Sol üstten bölüm seç. Paperland, Iris Vale, Sunset Bay, Jade Peaks, Rose Dunes ve Moonlit Alps dünyalarının her birinde 50 bölüm bulunur. Düzenler sabit tohumlarla üretilir. İleri bölümlerde yaylı rampalar ve yan rüzgâr da vardır.
- Bölüm listesindeki yeşil noktalar geçilen bölümleri, turuncu baklavalar hiçbir kapağa takılmadan tamamlananları işaretler. 5, 20, 50 ve 100 farklı bölümden sonra Ayarlar içindeki Marbles menüsünde yeni renkler açılır.
- Koyu tema, ses, titreşim ve ilerleme yerel depolamada saklanır. Tarayıcı veya cihaz değiştiğinde kayıt kendiliğinden taşınmaz.
- Android ve iOS projeleri @capacitor/haptics kullanır. Tarayıcı sürümü yalnızca desteklenen ortamlarda titreşir. Sekiz CC0 ses örneği, uygulama içinde hız, filtre ve seviye değişiklikleriyle katmanlanır. Lisanslar src/NOTICES.txt ve src/Barlow-LICENSE.txt içindedir.

## Doğrulama

npm test, 300 bölümün her birinde doğru zamanlamayı, gecikmeli düzeltmeyi, hiç dokunmamayı ve sürekli basılı tutmayı simüle eder. Yedinci bölümde geç katlama sırasında topun fırlamaması ayrıca test edilir. npm run test:ui üç telefon boyutunda tarayıcı etkileşimlerini sınar.

## Geliştirme

Node.js 22 ile proje kökünde çalıştır.

```sh
npm ci
npm run build
npm test
npx playwright install chromium
npm run test:ui
```

Yerel Chrome ile arayüz testleri için PW_CHANNEL ortam değişkenini chrome yap. Testler üç dikey ekran boyutunu kullanır. Oyun kaynakları src içinde, arayüz testlerinin ekran görüntüleri checks içinde bulunur. Barlow lisansı src/Barlow-LICENSE.txt dosyasında ve tek dosyalık oyunda bulunur.

## Hızlı IPA

- GitHub Actions üzerinde FOLDROP Fast IPA, main dalına gönderilen kodu macOS üzerinde derler. FOLDROP-iOS arşivi FOLDROP-unsigned.ipa dosyasını içerir.
- Codemagic uygulamasına bu depoyu bağla ve main dalındaki FOLDROP Fast IPA iş akışını seç. Push tetikleyicisi için depo webhook bağlantısı gerekir.
- İki servis de ci/ipa.sh kullanır. Cihaz testi için arm64 kodu optimizasyon kapalı olarak derlenir. Derleme oyun dosyasını ve IPA arşivini kontrol eder.
- Android APK için GitHub Actions içinde Run workflow menüsünden android veya both seç.

| Sistem | Çıktı | Kullanım |
| --- | --- | --- |
| Android | FOLDROP-debug.apk | Hata ayıklama imzasıyla cihaz testi |
| iOS | FOLDROP-unsigned.ipa | İmzalanmamış cihaz derlemesi |

İş akışı Android için Java 21 ve Gradle, iOS için macOS üzerinde CocoaPods ve Xcode kullanır. Kaynak paketine derlenmiş APK veya IPA dahil değildir. İmzasız IPA doğrudan iPhone’a kurulamaz. TestFlight ve App Store dağıtımı için uygun Apple imzalama ayarları gerekir. Android mağaza sürümü için ayrıca imzalı bir release AAB hazırlanmalıdır.

Uygulama kimliği `com.feware.foldrop` olarak ayarlandı. Mağaza kaydından önce uygunluğunu kontrol et. Bu paket imzalama anahtarı veya sertifika içermez.

## Yerel mobil proje

Temiz proje kökünde web derlemesinden sonra `npx cap add android` ve `node native.cjs android` çalıştır. iOS için macOS ve CocoaPods ile aynı komutlarda android yerine ios kullan. Sonraki değişikliklerde `npm run build` ve `npx cap sync` yeterlidir. Uygulama ikonları resources içinde hazırdır. Logo değişirse Chromium kurulu ortamda `node icons.cjs` ile tekrar oluşturabilirsin.
