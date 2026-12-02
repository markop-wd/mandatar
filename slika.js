/*
  SLIKA ZA DELJENJE. Crta ishod na platnu (canvas) i vraća PNG kao Blob.
  Sve se dešava u pregledaču: ništa se ne šalje nikuda.

  window.SLIKA(opis) -> Promise<Blob>
  "opis" pravi igra.js (funkcija zaSliku): naziv vlade, sastav sa karikaturama,
  posledice, trajanje mandata i hronika po godinama.
*/
(function () {
  "use strict";

  var SIRINA = 1080, IVICA = 56;
  var CRNO = "#111111", ZUTO = "#ffe500", CRVENO = "#e3120b", PAPIR = "#efece2", SIVO = "#4d4d4d", ZELENO = "#0a8f4f", LJUBICASTO = "#a100ff";
  var NASLOVNI = 'Impact, Haettenschweiler, "Arial Narrow Bold", "Arial Black", sans-serif';
  var KUCANI = 'Consolas, "Cascadia Mono", "Courier New", monospace';
  var OBICNI = '"Segoe UI", system-ui, -apple-system, Roboto, Arial, sans-serif';

  // Karikatura (SVG element) kao slika za platno.
  function ucitaj(svg) {
    return new Promise(function (resi) {
      if (!svg) { resi(null); return; }
      try {
        var kopija = svg.cloneNode(true);
        kopija.setAttribute("xmlns", "http://www.w3.org/2000/svg");
        kopija.setAttribute("width", "160");
        kopija.setAttribute("height", "160");
        var tekst = new XMLSerializer().serializeToString(kopija);
        var img = new Image();
        img.onload = function () { resi(img); };
        img.onerror = function () { resi(null); };
        img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(tekst);
      } catch (e) { resi(null); }
    });
  }

  // Prelama tekst u redove koji staju u zadatu širinu.
  function redovi(ctx, tekst, sirina) {
    var reci = String(tekst).split(/\s+/), izlaz = [], red = "";
    reci.forEach(function (r) {
      var proba = red ? red + " " + r : r;
      if (ctx.measureText(proba).width > sirina && red) { izlaz.push(red); red = r; }
      else red = proba;
    });
    if (red) izlaz.push(red);
    return izlaz;
  }

  // Ispisuje prelomljen tekst i vraća novu visinu.
  function pisi(ctx, tekst, x, y, sirina, visinaReda) {
    redovi(ctx, tekst, sirina).forEach(function (r) { ctx.fillText(r, x, y); y += visinaReda; });
    return y;
  }

  function nalepnica(ctx, tekst, x, y, pozadina, boja, font) {
    ctx.font = font || ("800 22px " + KUCANI);
    var w = ctx.measureText(tekst).width + 20;
    ctx.fillStyle = pozadina;
    ctx.fillRect(x, y, w, 34);
    ctx.fillStyle = boja;
    ctx.fillText(tekst, x + 10, y + 25);
    return w;
  }

  function crtaj(o, slike) {
    var c = document.createElement("canvas");
    c.width = SIRINA;
    c.height = 4200;
    var ctx = c.getContext("2d");
    ctx.textBaseline = "alphabetic";
    var unutra = SIRINA - 2 * IVICA;

    ctx.fillStyle = PAPIR;
    ctx.fillRect(0, 0, c.width, c.height);

    /* zaglavlje */
    ctx.fillStyle = CRNO;
    ctx.fillRect(0, 0, SIRINA, 190);
    ctx.save();
    ctx.translate(IVICA, 142);
    ctx.rotate(-0.03);
    ctx.font = "126px " + NASLOVNI;
    ctx.fillStyle = CRVENO;
    ctx.fillText(o.naslov.toUpperCase(), 5, 5);
    ctx.fillStyle = ZUTO;
    ctx.fillText(o.naslov.toUpperCase(), 0, 0);
    ctx.restore();
    ctx.font = "800 24px " + KUCANI;
    ctx.fillStyle = "#ffffff";
    ctx.textAlign = "right";
    ctx.fillText("VLADA JE PROGLAŠENA", SIRINA - IVICA, 70);
    ctx.textAlign = "left";
    // traka upozorenja
    for (var x = -40; x < SIRINA + 40; x += 56) {
      ctx.fillStyle = ZUTO;
      ctx.beginPath();
      ctx.moveTo(x, 214); ctx.lineTo(x + 28, 214); ctx.lineTo(x + 52, 190); ctx.lineTo(x + 24, 190);
      ctx.closePath();
      ctx.fill();
    }
    var y = 214;

    /* naziv vlade */
    y += 92;
    ctx.fillStyle = CRNO;
    ctx.font = "92px " + NASLOVNI;
    redovi(ctx, o.vlada.toUpperCase(), unutra).forEach(function (r) { ctx.fillText(r, IVICA, y); y += 92; });
    y -= 44;
    ctx.font = "600 31px " + OBICNI;
    y = pisi(ctx, o.opis, IVICA, y, unutra, 42);
    y += 6;

    /* ocena i titula */
    if (typeof o.ocena === "number") {
      var ov = 150, ow = 250;
      ctx.fillStyle = ZUTO;
      ctx.fillRect(IVICA, y, ow, ov);
      ctx.fillStyle = CRNO;
      ctx.fillRect(IVICA + ow, y, unutra - ow, ov);
      ctx.lineWidth = 6; ctx.strokeStyle = CRNO;
      ctx.strokeRect(IVICA, y, unutra, ov);
      ctx.fillStyle = CRNO;
      ctx.font = "800 20px " + KUCANI;
      ctx.fillText("OCENA", IVICA + 20, y + 32);
      ctx.font = "112px " + NASLOVNI;
      ctx.fillText(String(o.ocena), IVICA + 18, y + 132);
      var sirBroja = ctx.measureText(String(o.ocena)).width;
      ctx.font = "800 22px " + KUCANI;
      ctx.fillText("/100", IVICA + 26 + sirBroja, y + 130);
      ctx.fillStyle = ZUTO;
      ctx.font = "800 20px " + KUCANI;
      ctx.fillText("TITULA", IVICA + ow + 22, y + 34);
      ctx.fillStyle = "#ffffff";
      var vt = 64;
      ctx.font = vt + "px " + NASLOVNI;
      var tit = (o.titula || "").toUpperCase();
      while (vt > 34 && redovi(ctx, tit, unutra - ow - 44).length > 1) { vt -= 4; ctx.font = vt + "px " + NASLOVNI; }
      ctx.fillText(redovi(ctx, tit, unutra - ow - 44)[0] || "", IVICA + ow + 22, y + 102);
      y += ov + 20;
      if (o.izazov) {
        var siz = nalepnica(ctx, o.izazov, IVICA, y, CRVENO, "#ffffff", "800 22px " + KUCANI);
        y += 34 + 18 + (siz ? 0 : 0);
      }
    }
    y += 10;

    /* sastav: dve kolone */
    var kol = unutra / 2, visina = 126, pocetak = y;
    o.stavke.forEach(function (s, i) {
      var kx = IVICA + (i % 2) * kol, ky = pocetak + Math.floor(i / 2) * visina;
      ctx.fillStyle = CRNO;
      ctx.fillRect(kx, ky, kol - 14, 3);
      var cx = kx + 46, cy = ky + 60;
      if (slike[i]) {
        ctx.save();
        ctx.beginPath(); ctx.arc(cx, cy, 42, 0, Math.PI * 2); ctx.closePath(); ctx.clip();
        ctx.drawImage(slike[i], cx - 42, cy - 42, 84, 84);
        ctx.restore();
      } else {
        ctx.fillStyle = s.prazno ? "#d9d5c8" : ZUTO;
        ctx.beginPath(); ctx.arc(cx, cy, 42, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = CRNO;
        ctx.font = "40px " + NASLOVNI;
        ctx.textAlign = "center";
        ctx.fillText(s.prazno ? "?" : s.ime.charAt(0).toUpperCase(), cx, cy + 15);
        ctx.textAlign = "left";
      }
      ctx.lineWidth = 4; ctx.strokeStyle = CRNO;
      ctx.beginPath(); ctx.arc(cx, cy, 42, 0, Math.PI * 2); ctx.stroke();

      var tx = kx + 104, tw = kol - 14 - 104;
      ctx.font = "800 20px " + KUCANI;
      ctx.fillStyle = SIVO;
      var oznaka = s.mesto.toUpperCase();
      ctx.fillText(oznaka, tx, ky + 34);
      var ox = tx + ctx.measureText(oznaka).width + 10;
      if (s.pogodak) { ctx.fillStyle = CRNO; ctx.fillRect(ox, ky + 15, 30, 26); ctx.fillStyle = ZUTO; ctx.font = "22px " + OBICNI; ctx.fillText("★", ox + 5, ky + 36); ox += 38; }
      if (s.zao) { ctx.fillStyle = LJUBICASTO; ctx.fillRect(ox, ky + 15, 58, 26); ctx.fillStyle = "#ffffff"; ctx.font = "800 18px " + KUCANI; ctx.fillText("ZLO", ox + 9, ky + 35); }
      ctx.fillStyle = s.prazno ? SIVO : CRNO;
      var velicina = 38;
      ctx.font = velicina + "px " + NASLOVNI;
      var ime = s.ime.toUpperCase();
      if (redovi(ctx, ime, tw).length > 1) { velicina = 30; ctx.font = velicina + "px " + NASLOVNI; }
      while (velicina > 22 && redovi(ctx, ime, tw).length > 2) { velicina -= 2; ctx.font = velicina + "px " + NASLOVNI; }
      var ry = ky + 46 + velicina;
      redovi(ctx, ime, tw).slice(0, 2).forEach(function (r) { ctx.fillText(r, tx, ry); ry += velicina; });
    });
    y = pocetak + Math.ceil(o.stavke.length / 2) * visina + 14;

    /* račun: pogoci, posledice, mandat */
    ctx.fillStyle = CRNO;
    var racunY = y;
    ctx.font = "800 26px " + KUCANI;
    var mandat = redovi(ctx, "MANDAT: " + o.trajanje, unutra - 48);
    var racunV = 30 + 44 + mandat.length * 36 + 20;
    ctx.fillRect(IVICA, racunY, unutra, racunV);
    ctx.fillStyle = ZUTO;
    ctx.fillText("POGOCI " + o.pogodaka + "/" + o.mesta + " + SAVEZI " + (o.saveza || 0) + " − POSLEDICE " + o.posledica + " = " + o.zaTrajanje, IVICA + 24, racunY + 48);
    ctx.fillStyle = "#ffffff";
    var my = racunY + 48 + 40;
    mandat.forEach(function (r) { ctx.fillText(r, IVICA + 24, my); my += 36; });
    y = racunY + racunV + 92;

    /* hronika */
    if (o.hronika.length) {
      ctx.fillStyle = CRNO;
      ctx.font = "62px " + NASLOVNI;
      ctx.fillText("ŠTA ĆE BITI", IVICA, y);
      y += 26;
      o.hronika.forEach(function (h) {
        var w = nalepnica(ctx, h.oznaka.toUpperCase(), IVICA, y, ZUTO, CRNO, "800 24px " + KUCANI);
        ctx.lineWidth = 3; ctx.strokeStyle = CRNO; ctx.strokeRect(IVICA, y, w, 34);
        nalepnica(ctx, h.naVlasti ? "JOŠ NA VLASTI" : "VLADE VIŠE NEMA", IVICA + w + 10, y, h.naVlasti ? ZELENO : CRVENO, "#ffffff", "800 20px " + KUCANI);
        y += 74;
        ctx.fillStyle = CRNO;
        ctx.font = "600 30px " + OBICNI;
        y = pisi(ctx, h.tekst, IVICA, y, unutra, 41);
        y += 8;
      });
    }

    /* podnožje */
    y += 20;
    var podV = o.ozbiljno ? 124 : 86;
    ctx.fillStyle = CRNO;
    ctx.fillRect(0, y, SIRINA, podV);
    ctx.fillStyle = ZUTO;
    ctx.font = "44px " + NASLOVNI;
    ctx.fillText("SASTAVI SVOJU: " + o.adresa.toUpperCase(), IVICA, y + 56);
    if (o.ozbiljno) {
      ctx.fillStyle = "#ffffff";
      ctx.font = "700 24px " + KUCANI;
      ctx.fillText(o.ozbiljno, IVICA, y + 98);
    }
    y += podV;

    var gotovo = document.createElement("canvas");
    gotovo.width = SIRINA;
    gotovo.height = y;
    gotovo.getContext("2d").drawImage(c, 0, 0);
    return gotovo;
  }

  window.SLIKA = function (opis) {
    return Promise.all(opis.stavke.map(function (s) { return ucitaj(s.crtez); })).then(function (slike) {
      var platno = crtaj(opis, slike);
      return new Promise(function (resi, odbij) {
        if (!platno.toBlob) { odbij(new Error("bez toBlob")); return; }
        platno.toBlob(function (blob) { if (blob) resi(blob); else odbij(new Error("prazna slika")); }, "image/png");
      });
    });
  };

  // Za proveru bez preuzimanja: vraća platno umesto fajla.
  window.SLIKA.platno = function (opis) {
    return Promise.all(opis.stavke.map(function (s) { return ucitaj(s.crtez); })).then(function (slike) { return crtaj(opis, slike); });
  };
})();
