const test = require('node:test');
const assert = require('node:assert');
global.window = {};
require('../urunler.js');
const P = require('../program.js');
const U = global.window.URUNLER;
const g = (n) => { const t = new Date(2027, 0, 11 + n); return `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, '0')}-${String(t.getDate()).padStart(2, '0')}`; };

test('CSV içindeki virgül, tırnak ve satır sonu bozulmaz', () => {
  const r = P.csvOku('\uFEFFa,b\r\n"1, 2","de ""ki"""\r\n"iki\nsatır",x\r\n\r\n');
  assert.deepEqual(r, [{ a: '1, 2', b: 'de "ki"' }, { a: 'iki\nsatır', b: 'x' }]);
});

test('Shopify dosyası panoya döner, olmayan ölçü sorun listesine gider', () => {
  const s = P.siparisCevir(P.csvOku(P.ORNEK.shopify(g)), U, []);
  assert.equal(s.kanal, 'Shopify');
  assert.deepEqual(s.isler.map((i) => [i.dis, i.id, i.yuzey, i.adet, i.yazi]), [['#2101', 'lale', 'parlak', 1, ''], ['#2102', 'levha', 'parlak', 2, 'Deniz 2024']]);
  assert.deepEqual(s.sorun.map((x) => [x.dis, x.neden]), [['#2103', 'olcu']]);
});

test('Etsy dosyasında kişisel yazı ve tanınmayan parça bulunur', () => {
  const s = P.siparisCevir(P.csvOku(P.ORNEK.etsy(g)), U, []);
  assert.equal(s.kanal, 'Etsy');
  assert.deepEqual(s.isler.map((i) => [i.id, i.yazi, i.olcu.deger]), [['nar', '', 8], ['levha', 'Mavi', '45 cm']]);
  assert.deepEqual(s.sorun.map((x) => x.neden), ['parca']);
});

test('aynı dosya ikinci kez eklenmez', () => {
  const c = P.csvOku(P.ORNEK.shopify(g)), ilk = P.siparisCevir(c, U, []);
  const iki = P.siparisCevir(c, U, ilk.isler.map((i) => i.anahtar));
  assert.equal(iki.isler.length, 0);
  assert.equal(iki.tekrar, 2);
});

test('aynı siparişte aynı künyeden iki tane varsa ikisi de panoya girer', () => {
  const c = P.csvOku('Name,Created at,Lineitem quantity,Lineitem sku,Notes,Shipping Country\n#1,2027-01-11,1,LEVHA-PARLAK-50,Ada,US\n#1,2027-01-11,1,LEVHA-PARLAK-50,Ece,US');
  const ilk = P.siparisCevir(c, U, []);
  assert.deepEqual(ilk.isler.map((i) => i.yazi), ['Ada', 'Ece']);
  assert.equal(ilk.tekrar, 0);
  const iki = P.siparisCevir(c, U, ilk.isler.map((i) => i.anahtar));
  assert.deepEqual([iki.isler.length, iki.tekrar], [0, 2]);
});

test('başka bir dosya reddedilir', () => {
  assert.equal(P.siparisCevir(P.csvOku('ad,soyad\na,b'), U, []).kanal, null);
  assert.equal(P.siparisCevir([], U, []).kanal, null);
});

test('levhaya sığmayan yazı insana gider', () => {
  const s = P.siparisCevir(P.csvOku('Name,Created at,Lineitem quantity,Lineitem sku,Notes,Shipping Country\n#1,2027-01-10,1,LEVHA-PARLAK-50,Bu yazı levhaya sığmaz,US'), U, []);
  assert.equal(s.sorun[0].neden, 'uzun');
});

test('bütün ilanlar Etsy sınırlarına uyar', () => {
  for (const u of U) for (const y of u.yuzeyler) {
    const i = P.ilan(u, y);
    assert.ok(i.baslik.length <= 140 && i.baslik.length > 60, u.id);
    assert.equal(i.etiket.length, 13, u.id);
    assert.ok(i.etiket.every((e) => e.length <= 20), u.id);
  }
});

test('iki dilde de aynı yazılar var', () => {
  const { en, tr } = global.window.YAZILAR;
  assert.deepEqual(Object.keys(en).sort(), Object.keys(tr).sort());
});
