/* Atölye programının hesap tarafı: sipariş dosyası okuma ve ilan metni. Testler: test/program.test.js */
(function (kok) {
  'use strict';
  const H = typeof module !== 'undefined' && module.exports ? require('./hesap.js') : kok.Hesap;

  // CSV: tırnak içindeki virgül, satır sonu ve çift tırnak doğru okunur
  function csvOku(metin) {
    const satirlar = []; let s = [], h = '', t = false;
    const m = String(metin).replace(/^\uFEFF/, '');
    for (let i = 0; i < m.length; i++) {
      const c = m[i];
      if (t) { if (c === '"') { if (m[i + 1] === '"') { h += '"'; i++; } else t = false; } else h += c; }
      else if (c === '"') t = true;
      else if (c === ',') { s.push(h); h = ''; }
      else if (c === '\n') { s.push(h); satirlar.push(s); s = []; h = ''; }
      else if (c !== '\r') h += c;
    }
    if (h || s.length) { s.push(h); satirlar.push(s); }
    const bas = (satirlar.shift() || []).map((x) => x.trim());
    return satirlar.filter((x) => x.some((y) => y.trim())).map((x) => Object.fromEntries(bas.map((b, i) => [b, (x[i] || '').trim()])));
  }

  function kanalBul(satir) {
    if (satir && 'Lineitem sku' in satir) return 'Shopify';
    if (satir && 'Order ID' in satir && 'SKU' in satir) return 'Etsy';
    return null;
  }

  const ZINCIR = { 45: '45 cm', 50: '50 cm', 60: '60 cm' };
  const BILEK = { S: 'S, 15-16 cm', M: 'M, 17-18 cm', L: 'L, 19-20 cm' };

  // SKU düzeni: PARÇA-YÜZEY-ÖLÇÜ, örnek LALE-OKSIT-7
  function skuCoz(sku, urunler) {
    const [p, y, o] = String(sku || '').toUpperCase().split('-');
    const u = urunler.find((x) => x.id.toUpperCase() === p);
    if (!u) return { hata: 'parca' };
    const yuzey = u.yuzeyler.find((k) => k.toUpperCase() === y);
    if (!yuzey) return { hata: 'yuzey' };
    if (!u.olcu) return { u, yuzey, olcu: null };
    let deger = null;
    if (u.olcu === 'yuzuk') deger = (H.OLCULER.find((x) => x.us === Number(o)) || {}).us;
    else deger = (u.olcu === 'zincir' ? ZINCIR : BILEK)[o];
    return deger ? { u, yuzey, olcu: { tur: u.olcu, deger } } : { hata: 'olcu' };
  }

  // Dosyayı panoya girecek işlere çevirir. Anlamadığını atmaz, nedeniyle birlikte ayrı listeler.
  function siparisCevir(satirlar, urunler, eldekiler) {
    const kanal = kanalBul(satirlar[0]); if (!kanal) return { kanal: null, isler: [], sorun: [], tekrar: 0 };
    const isler = [], sorun = []; let tekrar = 0; const var_ = new Set(eldekiler || []), kacinci = {};
    for (const r of satirlar) {
      const sh = kanal === 'Shopify';
      const dis = sh ? r.Name : r['Order ID'], sku = sh ? r['Lineitem sku'] : r.SKU;
      const not = sh ? r.Notes : ((r.Variations || '').match(/Personali[sz]ation:\s*([^,]*)/i) || [])[1];
      const tarih = new Date(sh ? String(r['Created at']).slice(0, 10) + 'T00:00:00' : r['Sale Date']);
      // Aynı siparişte aynı üründen birden çok satır olabilir (iki künye, iki ayrı isim): her satır ayrı sayılır
      const kok_ = kanal + dis + sku, n = kacinci[kok_] = (kacinci[kok_] || 0) + 1;
      const anahtar = n > 1 ? kok_ + '#' + n : kok_;
      if (var_.has(anahtar)) { tekrar++; continue; }
      const c = skuCoz(sku, urunler); const adet = Number(sh ? r['Lineitem quantity'] : r.Quantity);
      const neden = c.hata || (!Number.isInteger(adet) || adet < 1 ? 'adet' : isNaN(tarih) ? 'tarih' : c.u.yazi && (not || '').length > c.u.yazi ? 'uzun' : null);
      if (neden) { sorun.push({ dis, sku, neden, kanal }); continue; }
      const yazi = c.u.yazi ? H.yaziTemizle(not, c.u.yazi).trim() : '';
      var_.add(anahtar);
      isler.push({ dis, kanal, anahtar, id: c.u.id, yuzey: c.yuzey, olcu: c.olcu, yazi, adet, adim: 0, yeni: true,
        ulke: sh ? r['Shipping Country'] : r['Ship Country'], son: H.isGunuEkle(tarih, H.hazirlikGunu(c.yuzey, yazi)).toISOString() });
    }
    return { kanal, isler, sorun, tekrar };
  }

  const YUZEY_AD = { oksit: 'oxidised sterling silver', parlak: 'polished sterling silver', vermeil: 'gold vermeil', siyah: 'black rhodium silver' };
  const YUZEY_ETIKET = { oksit: 'oxidised silver', parlak: 'polished silver', vermeil: 'gold vermeil', siyah: 'black silver' };
  const SINIR = { baslik: 140, etiket: 20, etiketSayi: 13 };

  function ilan(u, yuzey) {
    const ad = u.kisa.en.toLowerCase();
    const parca = [`${u.ad} ${ad}`, `925 ${YUZEY_AD[yuzey]}`, 'cast to order', ...(u.yazi ? ['personalised with your words'] : []), 'handmade in Istanbul', 'gift for her or him'];
    let baslik = ''; for (const p of parca) { const y = baslik ? baslik + ', ' + p : p; if (y.length <= SINIR.baslik) baslik = y; }
    const etiket = [...new Set([...u.etiket, YUZEY_ETIKET[yuzey], '925 silver', 'handmade jewelry', 'istanbul jewelry', 'cast to order', 'silver gift', 'unisex jewelry', 'sculptural jewelry'])]
      .filter((e) => e.length <= SINIR.etiket).slice(0, SINIR.etiketSayi);
    const olcu = { yuzuk: 'US sizes 5 to 12.', zincir: 'Chain: 45, 50 or 60 cm.', bilezik: 'Wrist sizes S, M and L.' }[u.olcu] || '';
    const aciklama = [u.uzun.en, `Metal: 925 ${YUZEY_AD[yuzey]}, about ${u.gram} g. ${olcu}`.trim(),
      u.yazi ? `Write up to ${u.yazi} characters in the personalisation box.` : '', `Cast after you order. Leaves the workshop in ${H.hazirlikGunu(yuzey, '')} working days.`].filter(Boolean).join('\n\n');
    return { baslik, etiket, aciklama };
  }

  const ORNEK = {
    shopify: (g) => 'Name,Email,Financial Status,Created at,Lineitem quantity,Lineitem name,Lineitem sku,Notes,Shipping Country\n'
      + `#2101,ornek1@example.com,paid,${g(-1)} 10:12:00 +0300,1,"Lale, polished",LALE-PARLAK-7,,US\n`
      + `#2102,ornek2@example.com,paid,${g(-1)} 14:40:00 +0300,2,"Levha, polished",LEVHA-PARLAK-50,Deniz 2024,GB\n`
      + `#2103,ornek3@example.com,paid,${g(0)} 09:05:00 +0300,1,"Kaya, gold vermeil",KAYA-VERMEIL-15,,DE\n`,
    etsy: (g) => 'Sale Date,Item Name,Quantity,Order ID,Variations,SKU,Ship Country\n'
      + `${g(-2)},"Nar pomegranate ring with garnets",1,3300412001,Ring size:8 US,NAR-OKSIT-8,France\n`
      + `${g(-1)},"Levha tag necklace",1,3300412002,"Length:45 cm,Personalization:Mavi",LEVHA-VERMEIL-45,Canada\n`
      + `${g(0)},"Dalga ring",1,3300412003,Ring size:6 US,DALGA-OKSIT-6,Italy\n`,
  };

  const disari = { csvOku, kanalBul, skuCoz, siparisCevir, ilan, SINIR, ORNEK };
  if (typeof module !== 'undefined' && module.exports) module.exports = disari; else kok.Program = disari;
})(typeof window !== 'undefined' ? window : globalThis);
