const test = require('node:test');
const assert = require('node:assert');
const H = require('../hesap.js');

const lale = { fiyat: 248 };

test('yüzey ve yazı fiyata eklenir', () => {
  assert.equal(H.fiyat(lale, 'oksit', ''), 248);
  assert.equal(H.fiyat(lale, 'vermeil', ''), 318);
  assert.equal(H.fiyat(lale, 'siyah', 'Ada'), 301);
  assert.throws(() => H.fiyat(lale, 'pembe', ''));
});

test('Türkiye ölçüsü iç çevreden 40 eksiktir', () => {
  assert.deepEqual(H.OLCULER.map((o) => o.tr), [9, 12, 14, 17, 19, 22, 25, 27]);
});

test('ekrandaki daire karta göre ölçülür', () => {
  const kart = 428; // kart ekranda 428 piksel: 1 mm = 5 piksel
  assert.equal(H.olcuBul(17.3 * 5, kart).olcu.us, 7);
  assert.equal(H.olcuBul(19.8 * 5, kart).olcu.us, 10);
  assert.equal(H.olcuBul(12 * 5, kart).disinda, true);
  assert.equal(H.olcuBul(18.1 * 5, kart).disinda, false);
});

test('teslim tarihi hafta sonunu saymaz', () => {
  const cuma = new Date(2027, 0, 1);
  assert.equal(H.isGunuEkle(cuma, 1).getDate(), 4);
  assert.equal(H.isGunuEkle(cuma, 7).getDate(), 12);
  assert.equal(H.hazirlikGunu('oksit', ''), 7);
  assert.equal(H.hazirlikGunu('vermeil', 'Ada'), 10);
});

test('yazı sınırı aşmaz, boşluklar sadeleşir', () => {
  assert.equal(H.yaziTemizle('  Elif   Naz  ', 14), 'Elif Naz ');
  assert.equal(H.yaziTemizle('abcdefghijklmnopqrstuvwxyz', 14).length, 14);
});

test('sepet toplamı', () => {
  assert.equal(H.sepetToplam([{ birim: 248, adet: 2 }, { birim: 142, adet: 1 }]), 638);
  assert.equal(H.sepetToplam([]), 0);
});
