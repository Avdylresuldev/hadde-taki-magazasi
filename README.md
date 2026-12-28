# Hadde: takı mağazası ve atölye programı

El yapımı gümüş ve altın takı satan markalar için hazırladığım örnek çalışma. Bir tarafında müşterinin gezdiği mağaza, diğer tarafında atölyenin kullandığı program var. Marka uydurma, burada satış yapılmıyor.

*A concept jewelry store with the workshop program behind it. The brand is invented and nothing is for sale.*

**[Siteyi aç](https://avdylresuldev.github.io/hadde-taki-magazasi/)**, sağ üstten Türkçeye geçebilirsin.

## Başka işleriniz varsa onları da bağlarım

Bu gördüğünüz sadece başlangıç. Stok, kargo, müşteri mesajları, fatura: sizi en çok hangi iş yoruyorsa onu da bu siteye bağlarım, hepsini tek panelden yönetirsiniz.

Siz sadece aklınızdakini söyleyin, sonucu ben getireyim. Teknik kısmını düşünmenize gerek yok, işin nasıl yapılacağını bulmak benim işim. Kendime güveniyorum, çünkü farklı sektörler için çalışan örnekler yaptım:

- [Lojistik evrak asistanı](https://github.com/Avdylresuldev/lojistik-evrak-asistani): fatura, irsaliye ve gümrük belgesini okur, yanlışı belgenin üstünde gösterir.
- [Hastane mesaj yönlendirici](https://github.com/Avdylresuldev/hastane-mesaj-yonlendirici): gelen mesajı ilgili birime ayırır, acil olabileceği öne alır.
- [Gıda üretim ajanı](https://github.com/Avdylresuldev/gida-uretim-ajani): üretim kayıtlarını kontrol eder, sınırı aşan partiyi bulur.

Stok, kargo ve mesaj bağlantıları bu örnekte yok, sizin işinize göre eklenir. Aklınızda ne varsa yazın: **WhatsApp 0501 065 05 84**

*Have other work to connect? Stock, shipping, customer messages: I can link them to this site so you run everything from one panel. Just tell me what you have in mind and I will bring you the result.*

## Mağaza

- **Yüzey seçimi.** Yüzükler oksitli, parlak, altın vermeil ya da siyah rodyum olabiliyor. Fotoğraf, fiyat ve teslim tarihi birlikte değişir.
- **Kartla yüzük ölçüsü.** Müşteri banka kartını ekrana dayar, çerçeveyi karta eşitler, sonra taktığı yüzüğü dairenin üstüne koyar. Program Türkiye ve ABD ölçüsünü söyler. Amaç, yanlış ölçü yüzünden gelen iadeleri azaltmak.
- **Canlı yazı.** Künyeye yazılacak isim, satın almadan önce levhanın üstünde görünür.
- İngilizce ve Türkçe, telefonda da çalışır.

## Atölye programı

- **Tek pano.** Siteden, Shopify'dan ve Etsy'den gelen siparişler döküm, tesviye, yüzey, kontrol ve kargo sütunlarında ilerler. Geciken iş kırmızı görünür.
- **Sipariş dosyası alma.** Shopify ve Etsy'nin CSV dosyasını okur, ürün kodunu parçaya, yüzeye ve ölçüye çevirir. Okuyamadığı satırı atmaz, nedenini ve ne yapılacağını yazar. Aynı dosya iki kez eklenmez.
- **İlan metni.** Parça ve yüzey seçilince başlık, 13 etiket ve açıklama hazırlar. Etsy'nin harf sınırlarına uyar.

## Nasıl çalışıyor

Düz HTML, CSS ve JavaScript. Kurulum, sunucu ve anahtar istemez. Kayıtlar yalnızca açan kişinin tarayıcısında durur.

| Dosya | İş |
| --- | --- |
| `hesap.js` | Fiyat, yüzük ölçüsü, teslim tarihi |
| `program.js` | Sipariş dosyası okuma, ilan metni |
| `urunler.js` | Parçalar ve iki dildeki yazılar |
| `uygulama.js` | Ekranlar |

```
node --test
```

14 test var: ölçü çevirme, hafta sonunu atlayan teslim tarihi, bozuk ve tekrar eden siparişler, ilan sınırları.

## Bilmen gerekenler

- Sipariş dosyaları bölümünü kendi hazırladığım örnek dosyalarla denedim. Gerçek bir mağazanın dosyasıyla denenmedi.
- İlan metni hazır kalıplardan yazılıyor, bir yapay zeka modeline bağlı değil.
- Ürün fotoğraflarını yapay zekayla ürettim. Atölye fotoğrafları [Pexels](https://www.pexels.com)'ten.
- Yazı tipleri Brygada 1918 ve Hanken Grotesk, ikisi de açık lisanslı.

## İletişim

Avdy, [github.com/Avdylresuldev](https://github.com/Avdylresuldev)

- WhatsApp, sadece mesaj: 0501 065 05 84
- Telefonla arama: 0531 914 05 84
