(function () {
  'use strict';
  const H = window.Hesap, P = window.Program, URUNLER = window.URUNLER, SAYFA = document.getElementById('sayfa');
  const YUZEY = Object.keys(H.YUZEYLER), ADIM = ['dokum', 'tesviye', 'yuzeyA', 'kontrol', 'kargo'];
  const $ = (s, k) => (k || document).querySelector(s), $$ = (s, k) => [...(k || document).querySelectorAll(s)];
  const kacis = (s) => String(s).replace(/[&<>"']/g, (c) => '&#' + c.charCodeAt(0) + ';');
  const urun = (id) => URUNLER.find((u) => u.id === id);

  /* Kayıt: yalnızca bu tarayıcıda durur, kapalıysa bellekte kalır */
  const kayit = {
    oku(a, y) { try { return JSON.parse(localStorage.getItem('hadde.' + a)) ?? y; } catch { return y; } },
    yaz(a, d) { try { localStorage.setItem('hadde.' + a, JSON.stringify(d)); } catch { /* özel pencere */ } },
  };
  /* Adresteki ?dil=tr ya da ?dil=en, kayıtlı dilden önce gelir */
  let dil = new URLSearchParams(location.search).get('dil') || kayit.oku('dil', 'en'); if (!['tr', 'en'].includes(dil)) dil = 'en';
  let canta = kayit.oku('canta', []), pano = kayit.oku('pano', null), kartPx = kayit.oku('kart', 324);
  const Y = () => window.YAZILAR[dil];
  const usd = (n) => new Intl.NumberFormat(dil, { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(n);
  const gun = (t) => new Date(t).toLocaleDateString(dil === 'tr' ? 'tr-TR' : 'en-GB', { day: 'numeric', month: 'long' });
  const foto = (id, yuzey, boy) => `img/${id}-${yuzey}-${boy || 1200}.webp`;
  const resim = (id, yuzey, alt, ek) => `<img src="${foto(id, yuzey)}" srcset="${foto(id, yuzey, 560)} 560w, ${foto(id, yuzey)} 1200w" alt="${kacis(alt)}" width="1200" height="1200" ${ek || ''}>`;
  const secenek = (o) => (o.tur === 'yuzuk' ? `${Y().olcuS(H.OLCULER.find((x) => x.us === +o.deger))}` : o.deger);

  /* Hazır duran yazılar */
  function sabitler() {
    document.documentElement.lang = dil;
    $$('[data-y]').forEach((e) => { e.textContent = Y()[e.dataset.y]; });
    $$('[data-etiket]').forEach((e) => e.setAttribute('aria-label', Y()[e.dataset.etiket]));
    $$('[data-dil]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.dil === dil));
    $('.sayi').textContent = canta.reduce((t, s) => t + s.adet, 0);
  }
  let haberZaman;
  function haber(m) { const h = $('.haber'); h.textContent = m; h.classList.add('acik'); clearTimeout(haberZaman); haberZaman = setTimeout(() => h.classList.remove('acik'), 2600); }

  /* Parçalar */
  const parca = (u, i) => {
    const alt = u.yuzeyler.includes('vermeil') ? 'vermeil' : '', boy = `sizes="(max-width:60rem) ${i ? 50 : 100}vw, ${i ? 25 : 50}vw"`;
    return `<a class="parca" href="#/piece/${u.id}"><div class="parca-foto">${resim(u.id, u.yuzeyler[0], u.kisa[dil], boy + (i > 1 ? ' loading="lazy"' : ''))}${alt ? resim(u.id, alt, '', `class="arka" ${boy} loading="lazy"`) : ''}</div>
    <div class="parca-yazi"><h3>${u.ad}</h3><span class="fiyat">${usd(u.fiyat)}</span><p>${u.kisa[dil]}</p></div></a>`;
  };
  const cekim = (ad, id, yazi) => `<a class="cekim" href="#/piece/${id}"><img src="img/${ad}-1200.webp" srcset="img/${ad}-700.webp 700w, img/${ad}-1200.webp 1200w" sizes="(max-width:60rem) 100vw, 50vw" alt="${kacis(yazi)}" loading="lazy" width="1200" height="1500"><span>${yazi}</span></a>`;
  const suzgec = (tur) => `<div class="suz">${['hepsi', 'ring', 'pendant', 'other'].map((t) => `<a href="#/shop/${t}" ${t === tur ? 'aria-current="true"' : ''}>${Y()[t]}</a>`).join('')}</div>`;

  /* Yüzey değişince eski fotoğrafın üstüne yenisi gelir, bir ışık geçer */
  function sahneDegis(sahne, id, yuzey, alt) {
    const eski = $('img:last-of-type', sahne); if (eski && eski.dataset.k === id + yuzey) return;
    const y = new Image(); y.alt = alt; y.dataset.k = id + yuzey; y.className = 'yeni'; y.src = foto(id, yuzey);
    y.decode().catch(() => {}).then(() => {
      if (!sahne.isConnected) return;
      const kazi = $('.kazi', sahne); sahne.insertBefore(y, kazi || null);
      sahne.classList.remove('isik'); void sahne.offsetWidth; sahne.classList.add('isik');
      setTimeout(() => $$('img', sahne).slice(0, -1).forEach((r) => r.remove()), 700);
    });
  }

  function kaziYaz(kutu, metin) {
    const k = $('.kazi', kutu); if (!k) return;
    k.textContent = metin; const en = kutu.clientWidth * 0.40;
    k.style.setProperty('--kb', 60); const g = document.createRange(); g.selectNodeContents(k);
    const w = g.getBoundingClientRect().width || 1;
    k.style.setProperty('--kb', Math.min(kutu.clientWidth * 0.085, 60 * en / w));
  }

  /* Yüzük ölçüsü: parmağı metreyle ölçerek ya da uyan bir yüzükle */
  function olcek(kap, secince) {
    const y = Y();
    kap.innerHTML = `<fieldset class="olcek-yol"><legend class="gizli">${y.olcuYol}</legend><div class="secim duz">${[['metre', y.yolM], ['yuzuk', y.yolY]].map(([v, t], i) => `<label><input class="gizli" type="radio" name="olcek-yol" value="${v}" ${i ? '' : 'checked'}><span>${t}</span></label>`).join('')}</div></fieldset><div class="olcek-ic"></div>`;
    const ic = $('.olcek-ic', kap);
    $$('[name=olcek-yol]', kap).forEach((r) => { r.onchange = () => (r.value === 'metre' ? metreyle : yuzukle)(ic, secince); });
    metreyle(ic, secince);
  }

  const METRE = { x: 32, cm: 52 }; // çizimdeki metrenin başı ve 1 cm'nin eni
  function metreCizim() {
    const c = [...Array(41)].map((_, i) => `<path d="M${METRE.x + i * METRE.cm / 5} 232v${i % 5 ? 9 : 18}"/>`).join('');
    const n = [...Array(9)].map((_, i) => `<text x="${METRE.x + i * METRE.cm}" y="273">${i}</text>`).join('');
    return `<svg viewBox="0 0 480 290" aria-hidden="true"><g class="parmak"><path class="ten" d="M-46 176V52a46 46 0 0 1 92 0V176"/><path class="cizgi" d="M-23 50V34a23 23 0 0 1 46 0V50a23 12 0 0 1-46 0ZM-26 92q26 9 52 0M-22 101q22 7 44 0"/></g>
      <g class="sarili"><path class="serit" d="M-49 128q49 19 98 0v22q-49 19-98 0Z"/><path class="cizgi" d="M-36 133v9M-18 137v14M0 138v9M18 137v14M36 133v9"/></g>
      <rect class="zemin" x="20" y="232" width="440" height="50" rx="2"/><rect class="dolu" x="${METRE.x}" y="232" height="50"/><g class="cizgi">${c}</g><g class="rakam">${n}</g><g class="uc"><path d="M0 220V282"/><text y="211"></text></g></svg>`;
  }
  function metreyle(kap, secince) {
    const y = Y();
    kap.innerHTML = `<div class="olcek-duzen"><div class="adim"><ol class="olcek-adim">${[y.metre1, y.metre2, y.metre3].map((t) => `<li>${t}</li>`).join('')}</ol>
      <div class="alan"><label for="k-cm">${y.cmE}</label><div class="cm-alan"><button type="button" class="kare" data-a="-1" aria-label="${y.cmA}">−</button><input type="text" id="k-cm" inputmode="decimal" autocomplete="off" maxlength="7" value="${(5.4).toLocaleString(dil)}"><button type="button" class="kare" data-a="1" aria-label="${y.cmC}">+</button></div></div></div>
      <div class="adim"><div class="cizim metre">${metreCizim()}</div></div></div>
      <p class="sonuc" aria-live="polite"></p>${secince ? `<button type="button" class="dugme">${y.olcuK}</button>` : ''}`;
    const alan = $('#k-cm', kap), b = $('.dugme', kap); let sonuc = null;
    const yaz = (n) => n.toLocaleString(dil, { maximumFractionDigits: 2 });
    function ciz() {
      const cm = H.cevreOku(alan.value); sonuc = cm === null ? null : H.cevredenOlcu(cm);
      const tamam = !!sonuc && !sonuc.disinda;
      $('.sonuc', kap).innerHTML = !sonuc ? y.cmBos : sonuc.disinda ? y.cmX(yaz(H.CEVRE[0]), yaz(H.CEVRE[1])) : `${y.olcuS(sonuc.olcu)}<small>${y.cmS(yaz(cm), yaz(sonuc.cap))}</small>`;
      if (b) b.disabled = !tamam;
      if (cm === null) return;
      const g = Math.max(0, Math.min(8, cm)), e = Math.max(0.8, Math.min(1.25, cm / 5.6));
      $('.parmak', kap).setAttribute('transform', `translate(240 0) scale(${e} 1)`); $('.sarili', kap).setAttribute('transform', `translate(240 0) scale(${e} 1)`);
      $('.dolu', kap).setAttribute('width', g * METRE.cm); $('.uc', kap).setAttribute('transform', `translate(${METRE.x + g * METRE.cm} 0)`); $('.uc text', kap).textContent = yaz(cm) + ' cm';
    }
    alan.oninput = ciz;
    $$('.kare', kap).forEach((k) => { k.onclick = () => { const cm = H.cevreOku(alan.value) ?? 5.4; alan.value = yaz(Math.max(3, Math.min(9, Math.round(cm * 10 + +k.dataset.a) / 10))); ciz(); }; });
    ciz();
    if (b) b.onclick = () => secince(sonuc.olcu);
  }

  /* Evde uyan bir yüzük varsa: ekrandaki daire banka kartıyla mm'ye çevrilir */
  function yuzukle(kap, secince) {
    const y = Y(); let d = kartPx / H.KART_EN * 17.3;
    kap.innerHTML = `<div class="olcek-duzen">
      <div class="adim"><p>${y.olcu1}</p><div class="cizim"><div class="kart"></div></div><label class="gizli" for="k-kart">${y.kartE}</label><input id="k-kart" type="range" min="220" max="420" step="1" value="${kartPx}"></div>
      <div class="adim"><p>${y.olcu2}</p><div class="cizim"><div class="daire"></div></div><label class="gizli" for="k-daire">${y.daireE}</label><input id="k-daire" type="range" min="0" max="1000" value="0"></div>
      </div><p class="sonuc" aria-live="polite" style="margin-top:1.6rem"></p>${secince ? `<button type="button" class="dugme">${y.olcuK}</button>` : ''}`;
    const kart = $('#k-kart', kap), daire = $('#k-daire', kap); let sonuc;
    const mm = () => 14.6 + daire.value / 1000 * 8;
    daire.value = (17.3 - 14.6) / 8 * 1000;
    function ciz() {
      kartPx = +kart.value; d = mm() * kartPx / H.KART_EN; kayit.yaz('kart', kartPx);
      $('.kart', kap).style.setProperty('--k', kartPx); $('.daire', kap).style.setProperty('--d', d);
      sonuc = H.olcuBul(d, kartPx);
      $('.sonuc', kap).innerHTML = sonuc.disinda ? `${y.olcuX}` : `${y.olcuS(sonuc.olcu)}<small>${y.olcuC(sonuc.cap)}</small>`;
      const b = $('.dugme', kap); if (b) b.disabled = sonuc.disinda;
    }
    kart.oninput = daire.oninput = ciz; ciz();
    if (secince) $('.dugme', kap).onclick = () => secince(sonuc.olcu);
  }

  /* Ana sayfa */
  function anaSayfa() {
    const y = Y(), lale = urun('lale');
    const vitrin = [...URUNLER.map(parca)];
    vitrin.splice(5, 0, cekim('cekim-nar', 'nar', y.cekimNar));
    vitrin.push(`<a class="kare-yazi" href="#/" id="olcu-git"><h3>${y.olcuB}</h3><span class="telli">${y.olcuGit}</span></a>`);
    SAYFA.innerHTML = `<section class="giris"><img src="img/vitrin-2400.webp" srcset="img/vitrin-1200.webp 1200w, img/vitrin-2400.webp 2400w" sizes="100vw" alt="${kacis(lale.kisa[dil])}" fetchpriority="high" width="2400" height="1350">
      <div class="giris-yazi"><h1>${y.girisB}</h1><p>${y.girisY}</p><a class="telli" href="#/shop/hepsi">${y.girisD}</a></div></section>
    <section class="vitrin"><div class="bas"><h2>${y.parcaB}</h2>${suzgec('hepsi')}</div><div class="parcalar karma">${vitrin.join('')}</div></section>
    <section class="ad"><img src="img/hadde-1920.webp" srcset="img/hadde-960.webp 960w, img/hadde-1920.webp 1920w" sizes="100vw" alt="" loading="lazy" width="1920" height="1080"><div><h2>${y.adB}</h2><p>${y.adY}</p></div></section>
    <div class="akis">
      <section class="yuzey-duzen koyu"><div class="sahne">${resim('lale', 'oksit', lale.kisa[dil], 'data-k="laleoksit" sizes="(max-width:60rem) 100vw, 58vw" loading="lazy"')}</div>
        <div class="yuzey-yazi"><h2>${y.yuzeyB}</h2><p style="margin-top:1rem">${y.yuzeyY}</p><div class="yuzeyler" role="radiogroup" aria-label="${y.yuzey}">${YUZEY.map((k, i) => `<label><input class="gizli" type="radio" name="ana-yuzey" value="${k}" ${i ? '' : 'checked'}><span class="pul ${k}"></span><b>${y[k]}</b><small>${y[k + 'Y']}</small></label>`).join('')}</div>
        <a class="telli" id="yuzey-git" href="#/piece/lale/oksit">${y.buYuzey}</a></div></section>
      <section class="yazi-bolum"><div class="kunye"><img src="img/kunye-1600.webp" alt="${kacis(urun('levha').kisa[dil])}" loading="lazy" width="1600" height="840"><span class="kazi" aria-hidden="true"></span></div>
        <div class="yazi-alan"><h2>${y.yaziB}</h2><div class="alan"><label for="ana-yazi">${y.yaziE}</label><input type="text" id="ana-yazi" maxlength="14" autocomplete="off" value="${kacis(y.yaziO)}"><small></small></div><div><p>${y.yaziY}</p><p style="margin-top:1.2rem"><a class="telli" id="yazi-git" href="#/piece/levha">${y.yaziD}</a></p></div></div></section>
      <section class="cekimler">${cekim('cekim-lale', 'lale', y.cekimLale)}${cekim('cekim-hilal', 'hilal', y.cekimHilal)}</section>
      <section class="bolum koyu" id="olcu-bolum"><div class="bas"><h2>${y.olcuB}</h2></div><div id="ana-olcek"></div></section>
      <section class="bolum"><div class="bas"><h2>${y.nasilB}</h2><p style="max-width:30ch">${y.nasilY}</p></div>
        <ol class="adimlar">${['dokum', 'tesviye', 'yuzey', 'kontrol'].map((f, i) => `<li><img src="img/is-${f}-900.webp" alt="" loading="lazy" width="900" height="1125"><h3>${y['n' + (i + 1)]}</h3><p>${y['n' + (i + 1) + 'Y']}</p></li>`).join('')}</ol>
        <div class="program-tanit"><h2>${y.tezgahB}</h2><div><p>${y.tezgahY}</p><a class="telli" href="#/workshop">${y.tezgahD}</a></div></div></section>
    </div>`;
    $('#olcu-git').onclick = (e) => { e.preventDefault(); $('#olcu-bolum').scrollIntoView(); };
    $$('[name=ana-yuzey]').forEach((r) => { r.onchange = () => { sahneDegis($('.sahne'), 'lale', r.value, lale.kisa[dil]); $('#yuzey-git').href = '#/piece/lale/' + r.value; }; });
    const kutu = $('.kunye'), alan = $('#ana-yazi');
    const yaz = () => { const t = H.yaziTemizle(alan.value, 14); if (t !== alan.value) alan.value = t; kaziYaz(kutu, t); $('.alan small').textContent = y.yaziK(14 - t.length); $('#yazi-git').href = '#/piece/levha/parlak/' + encodeURIComponent(t.trim()); };
    alan.oninput = yaz; document.fonts.ready.then(yaz); yaz(); boyda = yaz;
    olcek($('#ana-olcek'));
  }

  function magaza(tur) {
    const l = tur === 'hepsi' ? URUNLER : URUNLER.filter((u) => u.tur === tur);
    if (!l.length) return yok();
    SAYFA.innerHTML = `<section class="vitrin ust-bosluk"><div class="bas"><h1>${Y()[tur]}</h1>${suzgec(tur)}</div><div class="parcalar ${l.length % 2 ? 'tek' : ''}" style="--s:${Math.min(4, l.length)}">${l.map((x, i) => parca(x, i + 1)).join('')}</div></section>`;
  }

  /* Ürün sayfası */
  function urunSayfa(id, yuzey, yazi) {
    const u = urun(id); if (!u) return yok();
    const y = Y(); yuzey = u.yuzeyler.includes(yuzey) ? yuzey : u.yuzeyler[0]; yazi = u.yazi ? H.yaziTemizle(yazi, u.yazi) : '';
    const boylar = { zincir: ['45 cm', '50 cm', '60 cm'], bilezik: ['S, 15-16 cm', 'M, 17-18 cm', 'L, 19-20 cm'] }[u.olcu];
    const olcuHtml = u.olcu === 'yuzuk'
      ? `<fieldset><legend>${y.olcu}</legend><div class="levha">${[...H.OLCULER].reverse().map((o) => `<label title="${y.olcuS(o)}"><input class="gizli" type="radio" name="olcu" value="${o.us}"><span class="delik" style="--c:${o.cap}"></span><span>${dil === 'tr' ? o.tr : o.us}</span></label>`).join('')}</div><button type="button" class="yalin" id="olcek-ac" style="margin-top:.7rem">${y.olcuA}</button></fieldset>`
      : boylar ? `<fieldset><legend>${y[u.olcu]}</legend><div class="secim duz">${boylar.map((b, i) => `<label><input class="gizli" type="radio" name="olcu" value="${b}" ${i === 1 ? 'checked' : ''}><span>${b}</span></label>`).join('')}</div></fieldset>` : '';
    SAYFA.innerHTML = `<article class="urun"><div class="sahne ${u.yazi ? 'yazili' : ''}">${resim(id, yuzey, u.kisa[dil], `data-k="${id + yuzey}" sizes="(max-width:60rem) 100vw, 55vw"`)}${u.yazi ? '<span class="kazi" aria-hidden="true"></span>' : ''}</div>
      <div><h1>${u.ad}</h1><p class="kisa">${u.kisa[dil]}</p><p class="tutar fiyat" aria-live="polite"></p>
      <form>${`<fieldset style="margin-top:0"><legend>${y.yuzey}</legend><div class="secim">${u.yuzeyler.map((k) => `<label><input class="gizli" type="radio" name="yuzey" value="${k}" ${k === yuzey ? 'checked' : ''}><span class="pul ${k}"></span><span>${y[k]}</span></label>`).join('')}</div></fieldset>`}
      ${olcuHtml}${u.yazi ? `<div class="alan" style="margin-top:2rem"><label for="yazi">${y.yaziU}</label><input type="text" id="yazi" maxlength="${u.yazi}" autocomplete="off" value="${kacis(yazi)}"><small></small></div>` : ''}
      <div class="ekle-satir"><button class="dugme" type="submit"></button><p class="bilgi" id="hazir"></p></div></form>
      <div class="uzun"><p>${u.uzun[dil]}</p><p class="bilgi" style="margin-top:.8rem">${y.gram(u.gram)}</p></div></div></article>
      <section class="diger"><h2>${y.digerB}</h2><div class="parcalar">${URUNLER.filter((x) => x.id !== id).sort((a, b) => (b.tur === u.tur) - (a.tur === u.tur)).slice(0, 4).map((x) => parca(x, 9)).join('')}</div></section>`;
    const f = $('form', SAYFA), sahne = $('.sahne', SAYFA);
    const sec = () => ({ yuzey: f.elements.yuzey.value, olcu: f.elements.olcu ? f.elements.olcu.value : '', yazi: u.yazi ? H.yaziTemizle($('#yazi').value, u.yazi) : '' });
    function yenile() {
      const s = sec(), eksik = u.olcu && !s.olcu;
      $('.tutar', SAYFA).textContent = usd(H.fiyat(u, s.yuzey, s.yazi.trim()));
      $('#hazir').textContent = y.hazir(gun(H.isGunuEkle(new Date(), H.hazirlikGunu(s.yuzey, s.yazi.trim()))));
      const b = $('.dugme', f); b.disabled = !!eksik; b.textContent = eksik ? y.olcuSec : y.ekle;
      sahneDegis(sahne, id, s.yuzey, u.kisa[dil]);
      if (u.yazi) { kaziYaz(sahne, s.yazi); $('.alan small', f).textContent = y.yaziK(u.yazi - s.yazi.length); }
    }
    f.oninput = yenile; f.onchange = yenile; document.fonts.ready.then(yenile); yenile(); boyda = yenile;
    f.onsubmit = (e) => {
      e.preventDefault(); const s = sec(), z = s.yazi.trim();
      const satir = { id, yuzey: s.yuzey, olcu: s.olcu ? { tur: u.olcu, deger: s.olcu } : null, yazi: z, birim: H.fiyat(u, s.yuzey, z), adet: 1 };
      const ayni = canta.find((c) => JSON.stringify({ ...c, adet: 1 }) === JSON.stringify(satir));
      if (ayni) ayni.adet = Math.min(9, ayni.adet + 1); else canta.push(satir);
      kayit.yaz('canta', canta); sabitler(); cantaAc();
    };
    const ac = $('#olcek-ac');
    if (ac) ac.onclick = () => {
      const d = $('.olcek'); d.innerHTML = `<div class="pencere-bas"><h2 id="olcek-baslik">${y.olcuB}</h2><button type="button" class="yalin kapat">${y.kapat}</button></div><div class="ic"></div>`;
      olcek($('.ic', d), (o) => { f.querySelector(`[name=olcu][value="${o.us}"]`).checked = true; d.close(); yenile(); });
      $('.kapat', d).onclick = () => d.close(); d.showModal();
    };
  }

  /* Çanta */
  const satirYazi = (s) => [Y()[s.yuzey], s.olcu && secenek(s.olcu), s.yazi && `“${kacis(s.yazi)}”`].filter(Boolean).join(', ');
  function cantaCiz() {
    const d = $('.canta'), y = Y();
    d.innerHTML = `<div class="pencere-bas"><h2 id="canta-baslik">${y.canta}</h2><button type="button" class="yalin kapat">${y.kapat}</button></div>` + (canta.length
      ? `<div class="satirlar">${canta.map((s, i) => `<div class="satir"><img src="${foto(s.id, s.yuzey, 560)}" alt=""><h3>${urun(s.id).ad}</h3><span class="fiyat">${usd(s.birim * s.adet)}</span><p>${satirYazi(s)}</p>
          <div class="adet" role="group" aria-label="${y.adet}"><button class="kare" data-i="${i}" data-n="-1" aria-label="-1" ${s.adet < 2 ? 'disabled' : ''}>−</button><b>${s.adet}</b><button class="kare" data-i="${i}" data-n="1" aria-label="+1" ${s.adet > 8 ? 'disabled' : ''}>+</button><button class="yalin" data-i="${i}" data-n="0">${y.cikar}</button></div></div>`).join('')}</div>
        <div class="canta-alt"><p class="top"><span>${y.toplam}</span><span class="fiyat">${usd(H.sepetToplam(canta))}</span></p><button type="button" class="dugme" id="ver">${y.ver}</button><small>${y.verY}</small></div>`
      : `<div class="bos"><p>${y.cantaBos}</p><a class="dugme" href="#/shop/hepsi">${y.cantaBosD}</a></div>`);
    $('.kapat', d).onclick = () => d.close();
    $$('[data-n]', d).forEach((b) => { b.onclick = () => { const s = canta[b.dataset.i], n = +b.dataset.n; if (n) s.adet += n; else canta.splice(b.dataset.i, 1); kayit.yaz('canta', canta); sabitler(); cantaCiz(); }; });
    const ver = $('#ver', d); if (ver) ver.onclick = siparisVer;
  }
  function cantaAc() { cantaCiz(); const d = $('.canta'); if (!d.open) d.showModal(); }

  /* Atölye panosu */
  function ornekPano() {
    const b = new Date(), once = (n) => { const t = new Date(b); t.setDate(t.getDate() + n); while (t.getDay() % 6 === 0) t.setDate(t.getDate() + (n < 0 ? -1 : 1)); return t.toISOString(); };
    const s = (no, id, yuzey, olcu, yazi, adim, g) => ({ no, id, yuzey, olcu, yazi, adet: 1, adim, son: once(g) });
    return { no: 1048, isler: [
      s(1041, 'kaya', 'siyah', { tur: 'yuzuk', deger: 10 }, '', 3, -2), s(1042, 'levha', 'parlak', { tur: 'zincir', deger: '50 cm' }, 'Mina 2019', 2, 1),
      s(1043, 'nar', 'oksit', { tur: 'yuzuk', deger: 7 }, '', 4, 1), s(1044, 'lufer', 'oksit', { tur: 'zincir', deger: '60 cm' }, '', 1, 4),
      s(1045, 'halat', 'vermeil', { tur: 'bilezik', deger: 'M, 17-18 cm' }, '', 1, 6), s(1046, 'kubbe', 'oksit', null, '', 0, 7),
      s(1047, 'lale', 'oksit', { tur: 'yuzuk', deger: 9 }, '', 0, 8)] };
  }
  function siparisVer() {
    pano = pano || ornekPano(); const ilk = pano.no;
    canta.forEach((s) => pano.isler.push({ no: pano.no++, id: s.id, yuzey: s.yuzey, olcu: s.olcu, yazi: s.yazi, adet: s.adet, adim: 0, yeni: true, son: H.isGunuEkle(new Date(), H.hazirlikGunu(s.yuzey, s.yazi)).toISOString() }));
    canta = []; kayit.yaz('canta', canta); kayit.yaz('pano', pano); sabitler(); $('.canta').close(); location.hash = '#/workshop'; haber(Y().tamam(ilk));
  }
  function gecikme(s) { const g = new Date(); g.setHours(0, 0, 0, 0); const t = new Date(s.son); t.setHours(0, 0, 0, 0); return Math.max(0, Math.round((g - t) / 864e5)); }
  const sekmeler = (s) => `<nav class="sekme" aria-label="${Y().atolye}">${[['sPano', ''], ['sAktar', '/import'], ['sIlan', '/listing']].map(([k, u]) => `<a href="#/workshop${u}" ${s === k ? 'aria-current="page"' : ''}>${Y()[k]}</a>`).join('')}</nav>`;

  /* Shopify ve Etsy dosyasından sipariş alma */
  function aktar() {
    const y = Y();
    SAYFA.innerHTML = `<section class="pano-sayfa">${sekmeler('sAktar')}<div class="iki"><div><h1>${y.aktarB}</h1><p style="margin:1.1rem 0 1.6rem;max-width:50ch">${y.aktarY}</p>
      <div class="birak"><label class="dugme" for="dosya">${y.aktarD}</label><input class="gizli" id="dosya" type="file" accept=".csv,text/csv" multiple><button type="button" class="yalin" id="ornek">${y.aktarO}</button><p class="bilgi">${y.aktarN}</p></div></div><div id="aktar-sonuc" aria-live="polite"></div></div></section>`;
    const yaz = [];
    const isle = (metin) => {
      pano = pano || ornekPano(); const s = P.siparisCevir(P.csvOku(metin), URUNLER, pano.isler.map((x) => x.anahtar).concat(pano.biten || []).filter(Boolean));
      s.isler.forEach((x) => pano.isler.push({ no: pano.no++, ...x })); kayit.yaz('pano', pano); yaz.push(s);
      const neden = { parca: y.parca, yuzey: y.yuzeyH, olcu: y.olcuH, adet: y.adetH, tarih: y.tarihH, uzun: y.uzunH }, sorun = yaz.flatMap((x) => x.sorun);
      $('#aktar-sonuc').innerHTML = `<ul class="gelen">${yaz.map((x) => `<li>${x.kanal ? `<b>${y.aktarS(x.isler.length, x.kanal)}</b>${x.tekrar ? `<br>${y.tekrarS(x.tekrar)}` : ''}` : y.tanimsiz}</li>`).join('')}</ul>
        ${sorun.length ? `<h2>${y.sorunB}</h2><ul class="sorun">${sorun.map((x) => `<li><b>${kacis(x.kanal)} ${kacis(x.dis)}</b> <code>${kacis(x.sku)}</code><br>${neden[x.neden]}</li>`).join('')}</ul>` : ''}<a class="dugme" href="#/workshop">${y.panoyaGit}</a>`;
    };
    $('#dosya').onchange = async (e) => { for (const f of e.target.files) isle(await f.text()); e.target.value = ''; };
    const g = (n) => { const t = new Date(); t.setDate(t.getDate() + n); return `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, '0')}-${String(t.getDate()).padStart(2, '0')}`; };
    $('#ornek').onclick = () => { yaz.length = 0; isle(P.ORNEK.shopify(g)); isle(P.ORNEK.etsy(g)); };
    const b = $('.birak'); b.ondragover = (e) => { e.preventDefault(); b.classList.add('ustunde'); }; b.ondragleave = () => b.classList.remove('ustunde');
    b.ondrop = async (e) => { e.preventDefault(); b.classList.remove('ustunde'); for (const f of e.dataTransfer.files) isle(await f.text()); };
  }

  /* İlan metni */
  function ilanSayfa() {
    const y = Y();
    SAYFA.innerHTML = `<section class="pano-sayfa">${sekmeler('sIlan')}<div class="iki"><div><h1>${y.ilanB}</h1><p style="margin:1.1rem 0 1.8rem;max-width:50ch">${y.ilanY}</p>
      <label class="kutu-ad" for="i-parca">${y.ilanP}</label><select id="i-parca">${URUNLER.map((u) => `<option value="${u.id}">${u.ad}, ${u.kisa[dil]}</option>`).join('')}</select>
      <fieldset class="duz-alan"><legend>${y.yuzey}</legend><div class="secim" id="i-yuzey"></div></fieldset><div class="sahne kucuk"></div></div><div id="ilan-sonuc"></div></div></section>`;
    let yz = 'oksit'; const p = $('#i-parca');
    const ciz = () => {
      const u = urun(p.value); if (!u.yuzeyler.includes(yz)) yz = u.yuzeyler[0]; const i = P.ilan(u, yz);
      $('#i-yuzey').innerHTML = u.yuzeyler.map((k) => `<label><input class="gizli" type="radio" name="iy" value="${k}" ${k === yz ? 'checked' : ''}><span class="pul ${k}"></span><span>${y[k]}</span></label>`).join('');
      $$('[name=iy]').forEach((r) => { r.onchange = () => { yz = r.value; ciz(); $(`[name=iy][value=${yz}]`).focus(); }; });
      if (!$('.kucuk img')) $('.kucuk').innerHTML = resim(u.id, yz, u.kisa[dil], `data-k="${u.id + yz}" sizes="40vw"`); else sahneDegis($('.kucuk'), u.id, yz, u.kisa[dil]);
      const blok = (b, m, say) => `<section class="metin"><h2>${b}</h2><span class="say">${say}</span><button type="button" class="yalin" data-m="${kacis(m)}">${y.kopyala}</button><div lang="en">${m === i.etiket.join(', ') ? i.etiket.map((e) => `<span class="etiket">${e}</span>`).join('') : kacis(m).split('\n\n').map((x) => `<p>${x}</p>`).join('')}</div></section>`;
      $('#ilan-sonuc').innerHTML = blok(y.ilanBas, i.baslik, i.baslik.length + ' / 140') + blok(y.ilanE, i.etiket.join(', '), i.etiket.length + ' / 13') + blok(y.ilanA, i.aciklama, '');
      $$('[data-m]').forEach((b) => { b.onclick = async () => { try { await navigator.clipboard.writeText(b.dataset.m); haber(y.kopyalandi); } catch { const r = document.createRange(); r.selectNodeContents(b.nextElementSibling); getSelection().removeAllRanges(); getSelection().addRange(r); } }; });
    };
    p.onchange = ciz; ciz();
  }

  function atolye() {
    pano = pano || ornekPano(); const y = Y(), isler = [...pano.isler].sort((a, b) => new Date(a.son) - new Date(b.son));
    SAYFA.innerHTML = `<section class="pano-sayfa">${sekmeler('sPano')}<div class="bas"><div><h1>${y.panoB}</h1><p style="margin-top:.9rem">${y.panoY}</p></div><p><b>${y.ozet(isler.length, isler.filter(gecikme).length)}</b><br><button type="button" class="yalin" id="sifirla">${y.sifirla}</button></p></div>
      <div class="pano">${ADIM.map((a, i) => { const l = isler.filter((s) => s.adim === i); return `<section class="kolon" data-adim="${i}"><h2><span>${y[a]}</span><span>${l.length}</span></h2>${l.map((s) => { const g = gecikme(s); return `<article class="is ${g ? 'gec' : ''} ${s.yeni ? 'yeni' : ''}" draggable="true" data-no="${s.no}"><img src="${foto(s.id, s.yuzey, 560)}" alt=""><h3>${urun(s.id).ad}${s.adet > 1 ? ' × ' + s.adet : ''}</h3><p class="no">${s.no}, ${s.kanal ? kacis(s.kanal) : y.siteK}</p><dl><dd>${satirYazi(s)}</dd><dd class="tarih">${g ? y.gec(g) : y.son(gun(s.son))}</dd></dl><button type="button" class="yalin">${i < 4 ? y.ilerlet(y[ADIM[i + 1]]) : y.gonder}</button></article>`; }).join('') || `<p>${y.bosS}</p>`}</section>`; }).join('')}</div></section>`;
    const tasi = (no, adim) => { const s = pano.isler.find((x) => x.no === +no); if (!s) return; if (adim > 4) { pano.isler = pano.isler.filter((x) => x !== s); if (s.anahtar) (pano.biten = pano.biten || []).push(s.anahtar); } else { s.adim = adim; delete s.yeni; } kayit.yaz('pano', pano); atolye(); };
    $$('.is', SAYFA).forEach((k) => {
      const s = pano.isler.find((x) => x.no === +k.dataset.no);
      $('button', k).onclick = () => { const no = k.dataset.no; tasi(no, s.adim + 1); const b = $(`.is[data-no="${no}"] button`); if (b) b.focus({ preventScroll: true }); };
      k.ondragstart = (e) => e.dataTransfer.setData('text/plain', k.dataset.no);
    });
    $$('.kolon', SAYFA).forEach((k) => {
      k.ondragover = (e) => { e.preventDefault(); k.classList.add('ustunde'); }; k.ondragleave = () => k.classList.remove('ustunde');
      k.ondrop = (e) => { e.preventDefault(); tasi(e.dataTransfer.getData('text/plain'), +k.dataset.adim); };
    });
    $('#sifirla').onclick = () => { pano = ornekPano(); kayit.yaz('pano', pano); atolye(); };
  }
  function yok() { SAYFA.innerHTML = `<section class="pano-sayfa"><h1>${Y().yok}</h1><p style="margin-top:1.4rem"><a class="dugme" href="#/shop/hepsi">${Y().yokD}</a></p></section>`; }

  /* Yönlendirme */
  let boyda = null, ilk = true;
  function git() {
    const p = location.hash.replace(/^#\/?/, '').split('/').map((x) => { try { return decodeURIComponent(x); } catch { return ''; } });
    boyda = null; $$('dialog[open]').forEach((d) => d.close());
    if (!p[0]) anaSayfa(); else if (p[0] === 'shop') magaza(p[1] || 'hepsi'); else if (p[0] === 'piece') urunSayfa(p[1], p[2], p[3]); else if (p[0] === 'workshop') ({ import: aktar, listing: ilanSayfa }[p[1]] || atolye)(); else yok();
    const u = p[0] === 'piece' && urun(p[1]); document.title = (u ? u.ad + ', ' + u.kisa[dil] + ' | Hadde' : p[0] === 'workshop' ? Y().panoB + ' | Hadde' : Y().baslik);
    $$('.ust nav a').forEach((a) => { if (location.hash.startsWith(a.getAttribute('href'))) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
    if (!ilk) { window.scrollTo({ top: 0, behavior: 'instant' }); SAYFA.focus({ preventScroll: true }); } ilk = false;
  }
  addEventListener('hashchange', git);
  addEventListener('resize', () => boyda && boyda());
  $$('[data-dil]').forEach((b) => { b.onclick = () => { const s = scrollY; dil = b.dataset.dil; kayit.yaz('dil', dil); sabitler(); ilk = true; git(); scrollTo({ top: s, behavior: 'instant' }); }; });
  $('.canta-ac').onclick = cantaAc;
  $$('dialog').forEach((d) => d.addEventListener('click', (e) => { if (e.target === d) d.close(); }));
  sabitler(); git();
})();
