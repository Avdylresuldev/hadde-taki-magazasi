/* Fiyat, yüzük ölçüsü ve teslim tarihi hesapları. Ekrandan bağımsız, testler: test/hesap.test.js */
(function (kok) {
  'use strict';

  const YUZEYLER = {
    oksit: { ek: 0, gun: 0 },
    parlak: { ek: 0, gun: 0 },
    vermeil: { ek: 70, gun: 2 },
    siyah: { ek: 35, gun: 2 },
  };

  // İç çap (mm) → ABD ölçüsü. Türkiye ölçüsü: iç çevre (mm) eksi 40.
  const OLCULER = [
    [5, 15.7], [6, 16.5], [7, 17.3], [8, 18.1], [9, 18.9], [10, 19.8], [11, 20.6], [12, 21.4],
  ].map(([us, cap]) => ({ us, cap, tr: Math.round(cap * Math.PI) - 40 }));

  const KART_EN = 85.6; // banka kartının standart eni, mm

  function fiyat(urun, yuzey, yazi) {
    if (!YUZEYLER[yuzey]) throw new Error('Bilinmeyen yüzey: ' + yuzey);
    return urun.fiyat + YUZEYLER[yuzey].ek + (yazi ? 18 : 0);
  }

  function yaziTemizle(yazi, sinir) {
    return String(yazi || '').replace(/\s+/g, ' ').trimStart().slice(0, sinir);
  }

  // Ekrandaki dairenin pikselini, kartın pikseliyle oranlayıp mm'ye çevirir ve en yakın ölçüyü bulur.
  function olcuBul(dairePx, kartPx) {
    const cap = (dairePx / kartPx) * KART_EN;
    const en = OLCULER.reduce((a, b) => (Math.abs(b.cap - cap) < Math.abs(a.cap - cap) ? b : a));
    return { cap: Math.round(cap * 10) / 10, olcu: en, disinda: cap < 15.2 || cap > 21.9 };
  }

  function isGunuEkle(tarih, gun) {
    const t = new Date(tarih.getFullYear(), tarih.getMonth(), tarih.getDate());
    while (gun > 0) {
      t.setDate(t.getDate() + 1);
      if (t.getDay() !== 0 && t.getDay() !== 6) gun--;
    }
    return t;
  }

  function hazirlikGunu(yuzey, yazi) {
    return 7 + YUZEYLER[yuzey].gun + (yazi ? 1 : 0);
  }

  function sepetToplam(satirlar) {
    return satirlar.reduce((t, s) => t + s.birim * s.adet, 0);
  }

  const disari = { YUZEYLER, OLCULER, KART_EN, fiyat, yaziTemizle, olcuBul, isGunuEkle, hazirlikGunu, sepetToplam };
  if (typeof module !== 'undefined' && module.exports) module.exports = disari;
  else kok.Hesap = disari;
})(typeof window !== 'undefined' ? window : globalThis);
