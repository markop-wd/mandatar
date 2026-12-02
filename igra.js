/*
  LOGIKA IGRE. Sve podatke čita iz window.PODACI (podaci.js).
  Bez servera, bez spoljnih zahteva, bez čuvanja bilo čega.

  Deljenje: sastav proglašene vlade se upisuje u adresu posle znaka # (ne šalje se
  nikuda), pa ista vlada može da se otvori sa tuđeg uređaja kad igra bude na mreži.

  Još NIJE urađeno (namerno, sledeći korak):
    - osobine likova (govorništvo i sl.) ne utiču ni na šta;
    - slika rezultata za deljenje (za sada tekst i veza).
*/
(function () {
  "use strict";

  var P = window.PODACI;
  if (!P || !P.resori || !P.likovi) {
    document.body.textContent = "Podaci nisu učitani (podaci.js).";
    return;
  }

  /* ---------- stanje ---------- */
  var stanje = {
    dodela: {},        // idResora -> idLika
    aktivan: null,     // idResora koji se trenutno popunjava
    filter: "svi",
    proglaseno: false,
    doveo: {},         // idResora -> idLika koji je tog člana doveo ili povukao (takav član se ne plaća ako je doveden)
    besplatno: {},     // idResora -> true: član je doveden i ne košta ništa
    vest: [],          // šta se upravo desilo samo od sebe (prikazuje se u natpisu "Birate")
    izazov: null       // Vlada dana: izazov koji se trenutno igra (ili null)
  };

  var likPoId = {};
  P.likovi.forEach(function (l) { likPoId[l.id] = l; });

  /* ---------- čista logika ---------- */
  function ministar(resorId) {
    var id = stanje.dodela[resorId];
    return id ? likPoId[id] : null;
  }

  function potroseno() {
    return P.resori.reduce(function (zbir, r) {
      var l = ministar(r.id);
      return zbir + (l && !stanje.besplatno[r.id] ? l.cena : 0);
    }, 0);
  }

  // Budžet partije: u "Vladi dana" izazov može da ga promeni.
  function budzet() { return (stanje.izazov && stanje.izazov.budzet) || P.budzet; }

  function ostatak() { return budzet() - potroseno(); }

  function brojZlih() {
    return P.resori.filter(function (r) { var l = ministar(r.id); return l && l.cena < 0; }).length;
  }

  // Lik koji u ovoj partiji ne može u vladu (pravila izazova).
  function zabranjen(lik) {
    var z = stanje.izazov;
    if (!z) return false;
    if (z.bezGrupe && lik.grupa === z.bezGrupe) return true;
    if (typeof z.najviseZlih === "number" && lik.cena < 0 && !resorLika(lik.id) && brojZlih() >= z.najviseZlih) return true;
    return false;
  }

  function resorLika(likId) {
    for (var i = 0; i < P.resori.length; i++) {
      if (stanje.dodela[P.resori[i].id] === likId) return P.resori[i];
    }
    return null;
  }

  function prviPrazan(posleId) {
    var n = P.resori.length, start = 0, i;
    if (posleId) {
      for (i = 0; i < n; i++) if (P.resori[i].id === posleId) start = i + 1;
    }
    for (i = 0; i < n; i++) {
      var r = P.resori[(start + i) % n];
      if (!stanje.dodela[r.id]) return r.id;
    }
    return null;
  }

  // Koliko para ima na raspolaganju za aktivni resor (ako se menja ministar, njegova cena se vraća).
  function raspolozivo() {
    var sadasnji = stanje.aktivan ? ministar(stanje.aktivan) : null;
    return ostatak() + (sadasnji && !stanje.besplatno[stanje.aktivan] ? sadasnji.cena : 0);
  }

  function mozeDaSeUzme(lik) {
    if (!stanje.aktivan) return false;
    if (resorLika(lik.id)) return false;
    if (zabranjen(lik)) return false;
    var sadasnji = ministar(stanje.aktivan);
    if (sadasnji && sadasnji.neRazresiv) return false;
    return lik.cena <= raspolozivo();
  }

  function brojPopunjenih() {
    return P.resori.filter(function (r) { return !!stanje.dodela[r.id]; }).length;
  }

  function jePogodak(lik, resorId) {
    return !!(lik.posebno && lik.posebno[resorId]);
  }

  function iznos(x) { return x + " " + P.jedinica; }

  /* ---------- nesuglasice ---------- */
  // Parovi iz P.nesuglasice kod kojih su oba lika trenutno u vladi.
  function sukobi() {
    return (P.nesuglasice || []).filter(function (n) {
      return !!resorLika(n.ko[0]) && !!resorLika(n.ko[1]);
    });
  }

  // Imena članova vlade sa kojima bi ovaj lik bio u nesuglasici. Ministar koji se
  // upravo menja (aktivni resor) se ne računa, jer odlazi.
  function uSvadjiSa(lik) {
    var odlazi = stanje.aktivan ? ministar(stanje.aktivan) : null;
    var imena = [];
    (P.nesuglasice || []).forEach(function (n) {
      var drugi = n.ko[0] === lik.id ? n.ko[1] : (n.ko[1] === lik.id ? n.ko[0] : null);
      if (!drugi || !resorLika(drugi)) return;
      if (odlazi && odlazi.id === drugi) return;
      imena.push(likPoId[drugi].ime);
    });
    return imena;
  }

  /* ---------- savezi ---------- */
  // Parovi iz P.savezi kod kojih su oba lika trenutno u vladi.
  function savezi() {
    return (P.savezi || []).filter(function (n) {
      return !!resorLika(n.ko[0]) && !!resorLika(n.ko[1]);
    });
  }

  // Imena članova vlade sa kojima bi ovaj lik bio u savezu.
  function uSavezuSa(lik) {
    var imena = [];
    (P.savezi || []).forEach(function (n) {
      var drugi = n.ko[0] === lik.id ? n.ko[1] : (n.ko[1] === lik.id ? n.ko[0] : null);
      if (drugi && resorLika(drugi)) imena.push(likPoId[drugi].ime);
    });
    return imena;
  }

  /* ---------- Vlada dana ---------- */
  function dvaZnaka(n) { return (n < 10 ? "0" : "") + n; }
  function datumKljuc(d) { return "" + d.getFullYear() + dvaZnaka(d.getMonth() + 1) + dvaZnaka(d.getDate()); }
  function datumLepo(kljuc) { return parseInt(kljuc.slice(6, 8), 10) + ". " + parseInt(kljuc.slice(4, 6), 10) + ". " + kljuc.slice(0, 4) + "."; }

  // Izazov za dati dan (ključ GGGGMMDD): isti za sve, redom iz P.izazovi.
  function izazovZaDan(kljuc) {
    if (!P.izazovi || !P.izazovi.length || !/^\d{8}$/.test(kljuc)) return null;
    var dan = Math.floor(Date.UTC(+kljuc.slice(0, 4), +kljuc.slice(4, 6) - 1, +kljuc.slice(6, 8)) / 86400000);
    var z = P.izazovi[((dan % P.izazovi.length) + P.izazovi.length) % P.izazovi.length];
    var kopija = { datum: kljuc };
    Object.keys(z).forEach(function (k) { kopija[k] = z[k]; });
    return kopija;
  }

  // Uslovi izazova koji se proveravaju na kraju: [{ tekst, ispunjen }].
  function usloviIzazova() {
    var z = stanje.izazov, redovi = [];
    if (!z) return redovi;
    if (z.budzet) redovi.push({ tekst: "Budžet " + iznos(z.budzet), ispunjen: true });
    if (z.bezGrupe) redovi.push({ tekst: "Bez grupe: " + ((grupaPoId[z.bezGrupe] || {}).naziv || z.bezGrupe), ispunjen: true });
    if (typeof z.najviseZlih === "number") redovi.push({ tekst: "Mračnih sila najviše: " + z.najviseZlih, ispunjen: brojZlih() <= z.najviseZlih });
    if (z.mora && likPoId[z.mora]) redovi.push({ tekst: "U vladi mora biti: " + likPoId[z.mora].ime, ispunjen: !!resorLika(z.mora) });
    if (z.mesto) {
      var m = ministar(z.mesto);
      redovi.push({ tekst: imeMestaKratko(z.mesto) + " mora biti iz grupe: " + ((grupaPoId[z.grupa] || {}).naziv || z.grupa), ispunjen: !!(m && m.grupa === z.grupa) });
    }
    return redovi;
  }

  function ukljuciIzazov(da) {
    stanje.izazov = da ? izazovZaDan(datumKljuc(new Date())) : null;
    ispocetka();
  }

  // Ukupna ocena vlade: sastav, pogoci, savezi, nesuglasice, posledice i kasa (osobine se još ne koriste).
  function presuda() {
    var popunjeno = 0, pogodaka = 0, poGrupi = {};
    var stavke = P.resori.map(function (r) {
      var l = ministar(r.id);
      if (!l) return { resor: r, lik: null, tekst: r.prazno, pogodak: false };
      popunjeno++;
      poGrupi[l.grupa] = (poGrupi[l.grupa] || 0) + 1;
      var pun = jePogodak(l, r.id);
      if (pun) pogodaka++;
      return { resor: r, lik: l, tekst: pun ? l.posebno[r.id] : l.potez, pogodak: pun };
    });

    // Naziv vlade: tehnička kad je popunjeno najviše pola mesta; po grupi kad jedna
    // grupa drži bar 60% popunjenih mesta (i ima svoj tekst u P.ishodi); inače mešovita.
    var kljuc = "mesovita";
    if (popunjeno * 2 <= P.resori.length) kljuc = "tehnicka";
    else {
      Object.keys(poGrupi).forEach(function (g) {
        if (poGrupi[g] * 5 >= popunjeno * 3 && P.ishodi[g]) kljuc = g;
      });
    }

    // Svaka nesuglasica poništava jedan pun pogodak pri računanju trajanja mandata.
    // Isto važi i za svaku mračnu silu u vladi (lik sa poljem "posledica").
    var svadje = sukobi();
    var zli = stavke.filter(function (s) { return s.lik && s.lik.posledica; }).map(function (s) { return s.lik; });
    var sav = savezi();
    var zaTrajanje = Math.max(0, pogodaka + sav.length - svadje.length - zli.length);
    var trajanje = "", trajeDo = 0;
    for (var i = 0; i < P.trajanje.length; i++) {
      if (zaTrajanje >= P.trajanje[i].najmanje) {
        trajanje = P.trajanje[i].tekst;
        trajeDo = P.trajanje[i].godina || 0;
        break;
      }
    }

    var ost = ostatak(), kasa;
    if (ost === 0) kasa = P.kasa.prazna;
    else if (ost * 10 >= budzet() * 3) kasa = P.kasa.puna.replace("{x}", iznos(ost));
    else kasa = P.kasa.srednja.replace("{x}", iznos(ost));

    // Ocena 0-100: pogoci i savezi nose, nesuglasice i mračne sile skidaju, popunjena mesta i štednja dodaju malo.
    var ocena = pogodaka * 8 + sav.length * 6 - svadje.length * 6 - zli.length * 7 + popunjeno * 2 +
      Math.min(5, Math.floor(Math.max(0, ost) / 5));
    ocena = Math.max(0, Math.min(100, ocena));
    var T = P.titule || {}, titula = null;
    if (T.posebne) {
      if (popunjeno * 2 <= P.resori.length) titula = T.posebne.bezVlade;
      else if (zli.length >= 3) titula = T.posebne.dusa;
      else if (popunjeno === P.resori.length && zli.length === 0) titula = T.posebne.cist;
    }
    if (!titula) {
      (T.poOceni || []).some(function (t) { if (ocena >= t.najmanje) { titula = t; return true; } return false; });
    }
    var uslovi = usloviIzazova();
    var izazov = stanje.izazov ? {
      naziv: stanje.izazov.naziv,
      datum: datumLepo(stanje.izazov.datum),
      uslovi: uslovi,
      ispunjen: popunjeno > 0 && uslovi.every(function (u) { return u.ispunjen; })
    } : null;

    return {
      ishod: P.ishodi[kljuc],
      ocena: ocena,
      titula: titula || { naziv: "", tekst: "" },
      savezi: sav,
      izazov: izazov,
      stavke: stavke,
      popunjeno: popunjeno,
      pogodaka: pogodaka,
      svadje: svadje,
      zli: zli,
      zaTrajanje: zaTrajanje,
      trajanje: trajanje,
      trajeDo: trajeDo,
      ostalo: ost,
      kasa: kasa
    };
  }

  /* ---------- hronika mandata ---------- */
  // Stalan "nasumičan" izbor: isti sastav uvek daje iste rečenice (bitno za deljenje).
  function otisak(tekst) {
    var h = 7;
    for (var i = 0; i < tekst.length; i++) h = (h * 31 + tekst.charCodeAt(i)) % 1000003;
    return h;
  }

  // Šta biva posle 1, 2, 4 i 10 godina. Vraća [{ godina, naVlasti, tekst }].
  function hronika(p) {
    var H = P.hronika;
    if (!H) return [];
    var clanovi = p.stavke.filter(function (s) { return !!s.lik; }).map(function (s) { return s.lik; });
    if (!clanovi.length) return [];
    var seme = clanovi.map(function (l) { return l.id; }).join(".");
    function naMestu(id) {
      var s = p.stavke.filter(function (x) { return x.resor.id === id; })[0];
      return s && s.lik ? s.lik.ime : "";
    }
    var jeftin = clanovi.slice().sort(function (a, b) { return a.cena - b.cena; }).filter(function (l) { return l.cena > 0; })[0];
    var imena = {
      pred: naMestu("predsednik") || clanovi[0].ime,
      prem: naMestu("premijer") || clanovi[clanovi.length - 1].ime,
      zli: p.zli.length ? p.zli[otisak(seme) % p.zli.length].ime : "",
      svA: p.svadje.length ? likPoId[p.svadje[0].ko[0]].ime : "",
      svB: p.svadje.length ? likPoId[p.svadje[0].ko[1]].ime : "",
      jeftin: (jeftin || clanovi[0]).ime,
      kasa: iznos(p.ostalo)
    };
    // Ko je legao na svoje mesto, ko nije, i gde sedi mračna sila (za rečenice koje imenuju uzrok).
    var pogoci = p.stavke.filter(function (x) { return x.lik && x.pogodak; });
    var promasaji = p.stavke.filter(function (x) { return x.lik && !x.pogodak && !x.lik.posledica; });
    var zleStavke = p.stavke.filter(function (x) { return x.lik && x.lik.posledica; });
    function malo(r) { return (r.kratko || r.naziv).toLowerCase(); }
    if (pogoci.length) { var pg = pogoci[otisak(seme + "pog") % pogoci.length]; imena.pogIme = pg.lik.ime; imena.pogMesto = malo(pg.resor); }
    if (promasaji.length) { var ls = promasaji[otisak(seme + "los") % promasaji.length]; imena.losIme = ls.lik.ime; imena.losMesto = malo(ls.resor); }
    if (zleStavke.length) {
      var zs = zleStavke.filter(function (x) { return x.lik.ime === imena.zli; })[0] || zleStavke[0];
      imena.zliMesto = malo(zs.resor);
    }
    imena.vlada = "vlada";
    function popuni(tekst, godina) {
      imena.neko = clanovi[otisak(seme + "neko" + godina) % clanovi.length].ime;
      return tekst.replace(/\{([a-zA-Z|]+)\}/g, function (sve, kljucevi) {
        var delovi = kljucevi.split("|");
        for (var i = 0; i < delovi.length; i++) if (imena[delovi[i]]) return imena[delovi[i]];
        return imena.neko;
      });
    }
    function iz(spisak, godina) {
      if (!spisak || !spisak.length) return "";
      return popuni(spisak[otisak(seme + godina) % spisak.length], godina);
    }
    return (H.godine || []).map(function (g) {
      var naVlasti = g <= p.trajeDo;
      var tekst;
      if (naVlasti) {
        if (g === 1) tekst = iz(p.svadje.length ? H.vlast.g1_svadja : H.vlast.g1_slozno, g);
        else if (g === 2) tekst = iz(p.zli.length ? H.vlast.g2_zli : (p.ostalo === 0 ? H.vlast.g2_prazna : H.vlast.g2_ima), g);
        else tekst = iz(H.vlast["g" + g], g);
      } else {
        tekst = iz(g === 10 && p.zli.length ? H.posle.g10_zli : H.posle["g" + g], g);
      }
      return { godina: g, naVlasti: naVlasti, tekst: tekst };
    }).filter(function (x) { return !!x.tekst; });
  }

  function oznakaGodine(g) {
    return "Posle " + g + (g === 1 ? " godine" : (g < 5 ? " godine" : " godina"));
  }

  /* ---------- pamćenje u ovom pregledaču (ništa se ne šalje) ---------- */
  function ucitaj(kljuc, podrazumevano) {
    try {
      var t = window.localStorage.getItem("mandatar." + kljuc);
      return t ? JSON.parse(t) : podrazumevano;
    } catch (e) { return podrazumevano; }
  }
  function sacuvaj(kljuc, vrednost) {
    try { window.localStorage.setItem("mandatar." + kljuc, JSON.stringify(vrednost)); } catch (e) { /* bez pamćenja igra radi isto */ }
  }

  // Redni broj Vlade dana, računato od prvog dana igre.
  function danBroj(kljuc) {
    function dan(k) { return Math.floor(Date.UTC(+k.slice(0, 4), +k.slice(4, 6) - 1, +k.slice(6, 8)) / 86400000); }
    return dan(kljuc) - dan("20261202") + 1;
  }

  // Bodovan je samo prvi proglašen pokušaj u danu; ostalo je vežba.
  function bodovano(kljuc) { return ucitaj("dan." + kljuc, null); }

  // Šta je do sada otkriveno u ovom pregledaču.
  function zbirka() {
    var z = ucitaj("zbirka", null) || {};
    ["vlade", "titule", "savezi", "svadje", "zli"].forEach(function (k) { if (!z[k]) z[k] = {}; });
    z.rekord = z.rekord || 0;
    z.partija = z.partija || 0;
    return z;
  }

  // Posle proglašenja: beleži bodovan dnevni pokušaj i dopunjava zbirku. Novo otkriveno ide u stanje.novo.
  function zabelezi() {
    var p = presuda();
    var z = zbirka(), novo = [];
    function otkrij(vrsta, kljuc, naziv) {
      if (z[vrsta][kljuc]) return;
      z[vrsta][kljuc] = 1;
      if (naziv) novo.push(naziv);
    }
    otkrij("vlade", p.ishod.naslov, "naziv vlade: " + p.ishod.naslov);
    if (p.titula.naziv) otkrij("titule", p.titula.naziv, "titula: " + p.titula.naziv);
    p.savezi.forEach(function (n) { otkrij("savezi", n.ko.slice().sort().join("+"), "savez: " + likPoId[n.ko[0]].ime + " i " + likPoId[n.ko[1]].ime); });
    p.svadje.forEach(function (n) { otkrij("svadje", n.ko.slice().sort().join("+"), "nesuglasica: " + likPoId[n.ko[0]].ime + " i " + likPoId[n.ko[1]].ime); });
    p.zli.forEach(function (l) { otkrij("zli", l.id, "mračna sila: " + l.ime); });
    if (p.ocena > z.rekord) { if (z.partija > 0) novo.push("lični rekord: " + p.ocena); z.rekord = p.ocena; }
    z.partija++;
    sacuvaj("zbirka", z);
    stanje.novo = novo;
    stanje.prvi = false;
    if (stanje.izazov && !bodovano(stanje.izazov.datum)) {
      sacuvaj("dan." + stanje.izazov.datum, { ocena: p.ocena, titula: p.titula.naziv, ispunjen: !!(p.izazov && p.izazov.ispunjen) });
      stanje.prvi = true;
    }
  }

  // Jedan red za poruku: ocena, titula i deset kvadratića (pogodak, običan, mračna sila, prazno).
  function kratakTekst(p) {
    var glava = [P.naslov];
    if (p.izazov && stanje.izazov) glava.push("Vlada dana #" + danBroj(stanje.izazov.datum) + (p.izazov.ispunjen ? " ✔" : " ✘"));
    glava.push(p.ocena + "/100");
    glava.push(p.titula.naziv);
    var red = p.stavke.map(function (x) {
      if (!x.lik) return "⬜";
      if (x.lik.posledica) return "🟪";
      return x.pogodak ? "🟩" : "🟨";
    }).join("");
    var jos = [];
    if (p.savezi.length) jos.push("🤝 " + p.savezi.length);
    if (p.svadje.length) jos.push("⚡ " + p.svadje.length);
    if (p.zli.length) jos.push("😈 " + p.zli.length);
    return glava.join(" · ") + "\n" + red + (jos.length ? "  " + jos.join("  ") : "") + "\n" + p.ishod.naslov;
  }

  /* ---------- poređenje sa nasumičnim vladama ---------- */
  // Stalni generator "slučajnih" brojeva iz semena, da svi vide isto za isti dan.
  function generator(seme) {
    var a = seme >>> 0;
    return function () {
      a = (a + 0x6D2B79F5) >>> 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  // Ocena proizvoljnog sastava (idMesta -> idLika), bez diranja onoga što je na ekranu.
  function oceniSastav(dodela) {
    var staro = { d: stanje.dodela, b: stanje.besplatno, v: stanje.doveo };
    stanje.dodela = dodela; stanje.besplatno = {}; stanje.doveo = {};
    var ocena = presuda().ocena;
    stanje.dodela = staro.d; stanje.besplatno = staro.b; stanje.doveo = staro.v;
    return ocena;
  }

  function cenaSastava(dodela) {
    return P.resori.reduce(function (z, r) { return z + (dodela[r.id] ? likPoId[dodela[r.id]].cena : 0); }, 0);
  }
  function zlihU(dodela) {
    return P.resori.filter(function (r) { return dodela[r.id] && likPoId[dodela[r.id]].cena < 0; }).length;
  }
  function dozvoljenU(lik, dodela) {
    var z = stanje.izazov;
    if (!z) return true;
    if (z.bezGrupe && lik.grupa === z.bezGrupe) return false;
    if (typeof z.najviseZlih === "number" && lik.cena < 0 && zlihU(dodela) >= z.najviseZlih) return false;
    return true;
  }

  // Nasumičan sastav u okviru budžeta i pravila izazova.
  function nasumicanSastav(rnd) {
    var dodela = {}, uzeti = {};
    var mesta = P.resori.slice().sort(function () { return rnd() - 0.5; });
    mesta.forEach(function (r) {
      var para = budzet() - cenaSastava(dodela);
      var moguci = P.likovi.filter(function (l) { return !uzeti[l.id] && l.cena <= para && dozvoljenU(l, dodela); });
      if (!moguci.length) return;
      var l = moguci[Math.floor(rnd() * moguci.length)];
      dodela[r.id] = l.id; uzeti[l.id] = 1;
    });
    return dodela;
  }

  // Raspodela ocena nasumičnih vlada i najbolja koju računar nađe prostim popravljanjem. Računa se jednom po danu ili režimu.
  var statistike = {};
  function statistika() {
    var kljuc = stanje.izazov ? "dan" + stanje.izazov.datum : "slobodno";
    if (statistike[kljuc]) return statistike[kljuc];
    var rnd = generator(otisak(kljuc) + 17);
    var ocene = [], najbolji = null, najbolja = -1, i;
    for (i = 0; i < 300; i++) {
      var d = nasumicanSastav(rnd), oc = oceniSastav(d);
      ocene.push(oc);
      if (oc > najbolja) { najbolja = oc; najbolji = d; }
    }
    // popravljanje: zameni jednog člana ako ocena ne opada
    for (i = 0; i < 1400 && najbolji; i++) {
      var r = P.resori[Math.floor(rnd() * P.resori.length)];
      var l = P.likovi[Math.floor(rnd() * P.likovi.length)];
      var proba = {}, vec = false;
      P.resori.forEach(function (x) { if (najbolji[x.id]) { proba[x.id] = najbolji[x.id]; if (najbolji[x.id] === l.id) vec = true; } });
      if (vec) continue;
      delete proba[r.id];
      if (!dozvoljenU(l, proba)) continue;
      proba[r.id] = l.id;
      if (cenaSastava(proba) > budzet()) continue;
      var nova = oceniSastav(proba);
      if (nova >= najbolja) { najbolja = nova; najbolji = proba; }
    }
    ocene.sort(function (a, b) { return a - b; });
    statistike[kljuc] = { ocene: ocene, najbolja: najbolja };
    return statistike[kljuc];
  }

  // Koliko je procenata nasumičnih vlada slabije od date ocene.
  function boljeOd(ocena) {
    var st = statistika(), slabijih = 0;
    st.ocene.forEach(function (o) { if (o < ocena) slabijih++; });
    return { procenat: Math.round((slabijih / st.ocene.length) * 100), najbolja: Math.max(st.najbolja, ocena) };
  }

  function tekstZaDeljenje(p) {
    var redovi = [P.naslov + ": " + p.ishod.naslov, "Ocena " + p.ocena + "/100: " + p.titula.naziv + ".", p.ishod.tekst, ""];
    if (p.izazov) {
      redovi.splice(2, 0, "Vlada dana " + p.izazov.datum + " (" + p.izazov.naziv + "): " + (p.izazov.ispunjen ? "izazov ispunjen" : "izazov nije ispunjen") + ".");
    }
    p.stavke.forEach(function (s) {
      redovi.push(s.resor.naziv + " – " + (s.lik ? s.lik.ime : "upražnjeno"));
      redovi.push("  " + s.tekst);
    });
    redovi.push("");
    if (p.svadje.length || p.zli.length) {
      redovi.push("Nesuglasice i posledice:");
      p.svadje.forEach(function (n) { redovi.push("  " + n.tekst + " (posledica: pogodak manje)"); });
      p.zli.forEach(function (l) { redovi.push("  " + l.posledica + " (posledica: pogodak manje)"); });
      redovi.push("");
    }
    if (p.savezi.length) {
      redovi.push("Savezi:");
      p.savezi.forEach(function (n) { redovi.push("  " + n.tekst + " (pogodak više)"); });
      redovi.push("");
    }
    redovi.push("Puni pogoci: " + p.pogodaka + " od " + P.resori.length + ", savezi " + p.savezi.length + ", posle posledica " + p.zaTrajanje + ".");
    redovi.push("Nesuglasice: " + p.svadje.length + ". Mračne sile: " + p.zli.length + ".");
    redovi.push("Trajanje mandata: " + p.trajanje);
    redovi.push(p.kasa);
    var hr = hronika(p);
    if (hr.length) {
      redovi.push("");
      redovi.push("Šta će biti:");
      hr.forEach(function (x) { redovi.push("  " + oznakaGodine(x.godina) + ": " + x.tekst); });
    }
    return redovi.join("\n");
  }

  /* ---------- potezi ---------- */
  function izmenjeno() {
    stanje.proglaseno = false;
    upisiAdresu(false);
    var upravoMracno = proveriKasu();
    crtaj();
    if (upravoMracno) { vatra(); naKandidate(); }
  }

  /* ---------- kad obične pare nestanu ---------- */
  // Tačno je kad za mesto koje se bira nema više nijednog običnog (plaćenog) kandidata koji staje u kasu.
  function nemaObicnih() {
    if (!stanje.aktivan) return false;
    var para = raspolozivo();
    return !P.likovi.some(function (l) { return l.cena >= 0 && !resorLika(l.id) && !zabranjen(l) && l.cena <= para; });
  }

  // Prebacuje spisak na mračne sile kad pare nestanu i vraća ga kad ih opet ima.
  // Vraća true samo u trenutku prelaska na mračne sile (tada ide vatra).
  function proveriKasu() {
    var zli = (P.grupe || []).filter(function (g) { return g.id === "zli"; })[0];
    if (!zli) return false;
    // Ako izazov ne dozvoljava (više) mračnih sila, nema ni prelaska.
    var imaZlih = P.likovi.some(function (l) { return l.cena < 0 && !resorLika(l.id) && !zabranjen(l); });
    if (nemaObicnih() && imaZlih) {
      if (stanje.mracno) return false;
      stanje.mracno = true;
      stanje.filter = "zli";
      stanje.vest = (stanje.vest || []).concat(["Obične pare su potrošene. Ostaju mračne sile."]);
      return true;
    }
    if (stanje.mracno) {
      stanje.mracno = false;
      stanje.filter = "svi";
    }
    return false;
  }

  // Kratka ljubičasta vatra preko ekrana (oko sekund i po), pa nestaje sama.
  function vatra() {
    var stara = document.getElementById("vatra");
    if (stara) stara.parentNode.removeChild(stara);
    var v = el("div", "vatra");
    v.id = "vatra";
    v.setAttribute("aria-hidden", "true");
    v.appendChild(el("div", "vatra-sjaj"));
    for (var i = 0; i < 16; i++) {
      var p = el("span", "plamen");
      var sirina = 70 + Math.round(Math.random() * 110);
      p.style.left = Math.round((i / 16) * 100 + Math.random() * 6 - 6) + "%";
      p.style.width = sirina + "px";
      p.style.height = Math.round(sirina * (1.7 + Math.random())) + "px";
      p.style.animationDelay = Math.round(Math.random() * 260) + "ms";
      p.style.animationDuration = (900 + Math.round(Math.random() * 500)) + "ms";
      v.appendChild(p);
    }
    var natpis = el("div", "vatra-natpis");
    natpis.appendChild(el("span", "vatra-mali", "Kasa je prazna"));
    natpis.appendChild(el("span", "vatra-veliki", "Mračne sile"));
    v.appendChild(natpis);
    document.body.appendChild(v);
    setTimeout(function () { if (v.parentNode) v.parentNode.removeChild(v); }, 1900);
  }

  /* ---------- deljenje ---------- */
  // Sastav kao niz oznaka likova po redosledu mesta; "-" je prazno mesto.
  function sastavKaoTekst() {
    return P.resori.map(function (r) {
      return stanje.dodela[r.id] ? stanje.dodela[r.id] + (stanje.besplatno[r.id] ? "~" : "") : "-";
    }).join(".");
  }

  function upisiAdresu(proglaseno) {
    if (!window.history || !history.replaceState) return;
    try {
      var osnova = location.pathname + location.search;
      history.replaceState(null, "", proglaseno
        ? osnova + "#v=" + sastavKaoTekst() + (stanje.izazov ? "&d=" + stanje.izazov.datum : "")
        : osnova);
    } catch (e) { /* neki pregledači to ne daju na file://, igra radi i bez toga */ }
  }

  // Čita sastav iz adrese. Vraća true samo ako je ispravan: poznati likovi, bez
  // ponavljanja i u okviru budžeta.
  function procitajAdresu() {
    var m = /^#v=([a-z0-9.~\-]+)(?:&d=(\d{8}))?$/.exec(location.hash || "");
    if (!m) return false;
    stanje.izazov = m[2] ? izazovZaDan(m[2]) : null;
    var delovi = m[1].split(".");
    if (delovi.length !== P.resori.length) return false;
    var dodela = {}, besplatno = {}, vidjeni = {}, zbir = 0, ima = 0;
    for (var i = 0; i < delovi.length; i++) {
      var id = delovi[i];
      if (id === "-") continue;
      var dzabe = id.charAt(id.length - 1) === "~";
      if (dzabe) id = id.slice(0, -1);
      if (!likPoId[id] || vidjeni[id]) return false;
      vidjeni[id] = true;
      dodela[P.resori[i].id] = id;
      if (dzabe) besplatno[P.resori[i].id] = true;
      else zbir += likPoId[id].cena;
      ima++;
    }
    if (!ima || zbir > budzet()) return false;
    stanje.dodela = dodela;
    stanje.besplatno = besplatno;
    stanje.doveo = {};
    stanje.aktivan = prviPrazan(null);
    stanje.proglaseno = true;
    return true;
  }

  // Adresa za deljenje postoji samo kad je igra na mreži (ne za fajl otvoren sa diska).
  function adresaZaDeljenje() {
    return /^https?:$/.test(location.protocol) ? location.href : "";
  }

  // Sve što slika za deljenje treba da zna o ishodu.
  function zaSliku(p) {
    var h = 0;
    return {
      naslov: P.naslov,
      vlada: p.ishod.naslov,
      opis: p.ishod.tekst,
      stavke: p.stavke.map(function (s) {
        var nijansa = 0;
        if (s.lik) for (var i = 0; i < s.lik.id.length; i++) nijansa = (nijansa * 31 + s.lik.id.charCodeAt(i)) % 360;
        return {
          mesto: s.resor.kratko || s.resor.naziv,
          ime: s.lik ? s.lik.ime : "upražnjeno",
          prazno: !s.lik,
          pogodak: s.pogodak,
          zao: !!(s.lik && s.lik.posledica),
          crtez: s.lik && window.CRTEZ && P.crtezi ? window.CRTEZ(P.crtezi[s.lik.id], nijansa) : null
        };
      }),
      ocena: p.ocena,
      titula: p.titula.naziv,
      izazov: p.izazov ? "VLADA DANA " + p.izazov.datum + " · " + p.izazov.naziv + (p.izazov.ispunjen ? " ✔" : " ✘") : "",
      pogodaka: p.pogodaka,
      saveza: p.savezi.length,
      mesta: P.resori.length,
      posledica: p.svadje.length + p.zli.length,
      zaTrajanje: p.zaTrajanje,
      trajanje: p.trajanje,
      hronika: hronika(p).map(function (x) { return { oznaka: oznakaGodine(x.godina), naVlasti: x.naVlasti, tekst: x.tekst }; }),
      adresa: /^https?:$/.test(location.protocol)
        ? (location.host + location.pathname).replace(/\/index\.html$/, "/").replace(/\/$/, "")
        : "mandatar",
      ozbiljno: P.ozbiljno ? P.ozbiljno.tekst + " " + P.ozbiljno.naziv + ": " + P.ozbiljno.adresa.replace(/^https?:\/\//, "") : ""
    };
  }

  function imeSlike(p) {
    return "mandatar-" + p.ishod.naslov.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") + ".png";
  }

  function sacuvajSliku(p, dugme) {
    var natpis = dugme.textContent;
    dugme.textContent = "Crtam…";
    window.SLIKA(zaSliku(p)).then(function (blob) {
      var a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = imeSlike(p);
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(function () { URL.revokeObjectURL(a.href); }, 4000);
      dugme.textContent = "Sačuvano";
    }, function () {
      dugme.textContent = "Slika nije uspela";
    }).then(function () {
      setTimeout(function () { dugme.textContent = natpis; }, 1800);
    });
  }

  function podeli(p, dugme) {
    var tekst = kratakTekst(p);
    var adresa = adresaZaDeljenje();
    // Prvo slika (sa hronikom) ako uređaj ume da deli fajlove; inače tekst.
    if (window.SLIKA && navigator.share && navigator.canShare && window.File) {
      window.SLIKA(zaSliku(p)).then(function (blob) {
        var fajl = new File([blob], imeSlike(p), { type: "image/png" });
        if (!navigator.canShare({ files: [fajl] })) throw new Error("bez fajlova");
        var sta = { files: [fajl], title: P.naslov + ": " + p.ishod.naslov, text: tekst };
        if (adresa) sta.url = adresa;
        return navigator.share(sta);
      }).catch(function (e) {
        if (e && e.name === "AbortError") return;
        podeliTekst(p, dugme, tekst, adresa);
      });
      return;
    }
    podeliTekst(p, dugme, tekst, adresa);
  }

  function podeliTekst(p, dugme, tekst, adresa) {
    if (navigator.share) {
      var sta = { title: P.naslov + ": " + p.ishod.naslov, text: tekst };
      if (adresa) sta.url = adresa;
      navigator.share(sta).catch(function (e) {
        // Odustajanje nije greška; sve drugo pada na kopiranje.
        if (!e || e.name !== "AbortError") kopiraj(adresa ? tekst + "\n\n" + adresa : tekst, dugme, "Podeli");
      });
    } else {
      kopiraj(adresa ? tekst + "\n\n" + adresa : tekst, dugme, "Podeli");
    }
  }

  function izaberiResor(resorId) {
    stanje.aktivan = resorId;
    stanje.vest = [];
    izmenjeno();
  }

  /* ---------- ko koga dovodi i povlači ---------- */
  function vaziZa(pravilo, resorId) {
    if (!pravilo.kad) return true;
    return [].concat(pravilo.kad).indexOf(resorId) !== -1;
  }

  function ocistiMesto(resorId) {
    delete stanje.dodela[resorId];
    delete stanje.besplatno[resorId];
    delete stanje.doveo[resorId];
  }

  /*
    Posle izbora lika na mesto resorId:
      povlaci  [{ ko, mesto, kad? }]  određeni lik MORA na određeno mesto. Ako je tamo neko običan,
               biva razrešen; mračna sila se ne pomera, pa povučeni tada ide na prvo prazno mesto.
               Povučeni se računa po svojoj ceni (mračna sila puni kasu i nosi svoju posledicu).
      dovodi   { koga:[...] | grupa, koliko, kad? }  lik dovodi svoje na prazna mesta, besplatno.
    Dovedeni i povučeni ne pokreću dalje svoja pravila.
  */
  function primeniPravila(lik, resorId) {
    var vesti = [];
    (lik.povlaci || []).forEach(function (p) {
      var ko = likPoId[p.ko];
      if (!ko || ko.id === lik.id || !vaziZa(p, resorId) || zabranjen(ko)) return;
      var sada = resorLika(ko.id);
      var cilj = p.mesto;
      var tamo = cilj && cilj !== resorId ? ministar(cilj) : null;
      if (!cilj || cilj === resorId || (tamo && tamo.id !== ko.id && (tamo.cena < 0 || tamo.neRazresiv))) {
        if (sada) return;              // već je u vladi, a traženo mesto ne može da dobije
        cilj = prviPrazan(resorId);
        if (!cilj) return;
        tamo = null;
      }
      if (sada && sada.id === cilj) return;
      if (sada) ocistiMesto(sada.id);
      var imeMesta = P.resori.filter(function (r) { return r.id === cilj; })[0].naziv;
      if (tamo && tamo.id !== ko.id) {
        ocistiMesto(cilj);
        vesti.push(tamo.ime + " je razrešen da napravi mesto.");
      }
      stanje.dodela[cilj] = ko.id;
      stanje.doveo[cilj] = lik.id;
      delete stanje.besplatno[cilj];
      vesti.push(lik.ime + " povlači: " + ko.ime + " → " + imeMesta + ".");
    });

    var d = lik.dovodi;
    if (d && vaziZa(d, resorId)) {
      var kandidati = d.koga
        ? d.koga.map(function (id) { return likPoId[id]; }).filter(Boolean)
        : promesaj(P.likovi.filter(function (l) { return l.grupa === d.grupa; }));
      var koliko = d.koga ? kandidati.length : (d.koliko || 1);
      var dosli = [];
      kandidati.forEach(function (k) {
        if (dosli.length >= koliko || k.id === lik.id || resorLika(k.id) || zabranjen(k)) return;
        var mesto = prviPrazan(resorId);
        if (!mesto) return;
        stanje.dodela[mesto] = k.id;
        stanje.besplatno[mesto] = true;
        stanje.doveo[mesto] = lik.id;
        dosli.push(k.ime);
      });
      if (dosli.length) vesti.push(lik.ime + " dovodi svoje, besplatno: " + dosli.join(", ") + ".");
    }
    return vesti;
  }

  function dodeli(likId) {
    var lik = likPoId[likId];
    if (!lik || !mozeDaSeUzme(lik)) return;
    var resorId = stanje.aktivan;
    ocistiMesto(resorId);
    stanje.dodela[resorId] = likId;
    stanje.vest = primeniPravila(lik, resorId);
    stanje.aktivan = prviPrazan(resorId);
    // Kad je poslednje mesto popunjeno, vlada se proglašava sama.
    if (!stanje.aktivan) { proglasi(); return; }
    izmenjeno();
  }

  // Mračne sile pune kasu. Razrešenje je moguće samo ako kasa posle toga ne ode u minus.
  function mozeDaSeRazresi(lik) {
    if (lik.neRazresiv) return false;
    var mesto = resorLika(lik.id);
    if (mesto && stanje.besplatno[mesto.id]) return true;
    return ostatak() + lik.cena >= 0;
  }

  // Kratak opis pravila lika, za karticu: koga dovodi i koga povlači.
  function imeMestaKratko(id) {
    var r = P.resori.filter(function (x) { return x.id === id; })[0];
    return r ? (r.kratko || r.naziv) : id;
  }
  function pravilaLika(lik) {
    var redovi = [];
    (lik.povlaci || []).forEach(function (p) {
      if (!likPoId[p.ko]) return;
      redovi.push("Povlači: " + likPoId[p.ko].ime + (p.mesto ? " → " + imeMestaKratko(p.mesto) : ""));
    });
    var d = lik.dovodi;
    if (d) {
      var gde = d.kad ? "Kao " + [].concat(d.kad).map(imeMestaKratko).join(" ili ").toLowerCase() + " " : "";
      var koga = d.koga
        ? d.koga.map(function (id) { return likPoId[id] ? likPoId[id].ime : id; }).join(", ")
        : (d.koliko || 1) + " iz grupe " + ((grupaPoId[d.grupa] || {}).kratko || d.grupa);
      redovi.push((gde ? gde + "dovodi besplatno: " : "Dovodi besplatno: ") + koga);
    }
    return redovi;
  }

  // Nalepnica sa cenom; za lik koji puni kasu piše koliko donosi.
  function nalepnica(lik) {
    if (lik.cena < 0) return el("span", "cena cena-plus", "+" + iznos(-lik.cena) + " u kasu");
    return el("span", "cena", iznos(lik.cena));
  }

  function ukloni(resorId) {
    var sadasnji = ministar(resorId);
    if (sadasnji && !mozeDaSeRazresi(sadasnji)) return;
    ocistiMesto(resorId);
    stanje.vest = [];
    stanje.aktivan = resorId;
    izmenjeno();
  }

  function ispocetka() {
    stanje.dodela = {};
    stanje.besplatno = {};
    stanje.doveo = {};
    stanje.vest = [];
    stanje.aktivan = P.resori[0].id;
    izmenjeno();
  }

  function promesaj(niz) {
    var a = niz.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }

  // Popunjava sve resore nasumično, čuvajući dovoljno para da i preostali resori dobiju nekoga.
  function nasumicno() {
    stanje.dodela = {};
    stanje.besplatno = {};
    stanje.doveo = {};
    stanje.vest = [];
    var bezGrupe = stanje.izazov && stanje.izazov.bezGrupe;
    var bezZlih = stanje.izazov && typeof stanje.izazov.najviseZlih === "number";
    var slobodni = P.likovi.filter(function (l) { return l.grupa !== bezGrupe && !(bezZlih && l.cena < 0); });
    var para = budzet();
    var redosled = promesaj(P.resori);

    redosled.forEach(function (r, k) {
      var preostalo = redosled.length - k - 1;
      var kandidati = promesaj(slobodni).filter(function (l) {
        var ostali = slobodni
          .filter(function (o) { return o !== l; })
          .map(function (o) { return o.cena; })
          .sort(function (a, b) { return a - b; })
          .slice(0, preostalo);
        if (ostali.length < preostalo) return false;
        var rezerva = ostali.reduce(function (z, c) { return z + c; }, 0);
        return l.cena + rezerva <= para;
      });
      if (!kandidati.length) return;
      var izbor = kandidati[0];
      stanje.dodela[r.id] = izbor.id;
      para -= izbor.cena;
      slobodni = slobodni.filter(function (o) { return o !== izbor; });
    });

    stanje.aktivan = prviPrazan(null);
    if (!stanje.aktivan) { proglasi(); return; }
    izmenjeno();
  }

  function proglasi() {
    if (!brojPopunjenih()) return;
    stanje.proglaseno = true;
    upisiAdresu(true);
    zabelezi();
    crtaj();
    var ishod = document.getElementById("ishod");
    ishod.focus();
    if (ishod.scrollIntoView) ishod.scrollIntoView({ block: "start" });
  }

  function kopiraj(tekst, dugme, natpis) {
    function gotovo(uspelo) {
      dugme.textContent = uspelo ? "Kopirano" : "Kopiranje nije uspelo";
      setTimeout(function () { dugme.textContent = natpis || "Kopiraj tekst"; }, 1800);
    }
    function rucno() {
      var polje = document.createElement("textarea");
      polje.value = tekst;
      polje.setAttribute("readonly", "");
      polje.style.position = "fixed";
      polje.style.opacity = "0";
      document.body.appendChild(polje);
      polje.select();
      var uspelo = false;
      try { uspelo = document.execCommand("copy"); } catch (e) { uspelo = false; }
      document.body.removeChild(polje);
      gotovo(uspelo);
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(tekst).then(function () { gotovo(true); }, rucno);
    } else {
      rucno();
    }
  }

  /* ---------- crtanje ---------- */
  function el(oznaka, klasa, tekst) {
    var e = document.createElement(oznaka);
    if (klasa) e.className = klasa;
    if (tekst !== undefined && tekst !== null) e.textContent = tekst;
    return e;
  }

  function isprazni(cvor) {
    while (cvor.firstChild) cvor.removeChild(cvor.firstChild);
  }

  function inicijali(ime) {
    var reci = ime.split(/\s+/).filter(Boolean);
    var prva = reci[0] ? reci[0].charAt(0) : "";
    var druga = reci.length > 1 ? reci[reci.length - 1].charAt(0) : "";
    return (prva + druga).toUpperCase();
  }

  // Umesto fotografije: krug sa inicijalima; boja se računa iz id-ja da bude stalna.
  function znak(lik) {
    var h = 0;
    for (var i = 0; i < lik.id.length; i++) h = (h * 31 + lik.id.charCodeAt(i)) % 360;
    // Karikatura iz crtezi.js; ako je nema, ostaju inicijali.
    var crtez = window.CRTEZ && P.crtezi ? window.CRTEZ(P.crtezi[lik.id], h) : null;
    var z = el("span", "znak" + (crtez ? " znak-crtez" : ""), crtez ? null : inicijali(lik.ime));
    if (crtez) z.appendChild(crtez);
    z.style.setProperty("--nijansa", String(h));
    z.setAttribute("aria-hidden", "true");
    return z;
  }

  // Traka "Vlada dana" iznad natpisa: današnji izazov i dugme za ulazak ili izlazak.
  function crtajDana() {
    var kutija = document.getElementById("dana");
    if (!kutija) return;
    isprazni(kutija);
    var danas = izazovZaDan(datumKljuc(new Date()));
    var z = stanje.izazov || danas;
    if (!z) { kutija.hidden = true; return; }
    kutija.hidden = false;
    kutija.className = "dana" + (stanje.izazov ? " ukljucena" : "");
    var tekst = el("div", "dana-tekst");
    tekst.appendChild(el("span", "dana-oznaka", "Vlada dana #" + danBroj(z.datum) + " · " + datumLepo(z.datum)));
    var danasnji = bodovano(z.datum);
    if (danasnji) tekst.appendChild(el("span", "dana-rezultat", "Vaš bodovani rezultat: " + danasnji.ocena + "/100 · " + danasnji.titula));
    tekst.appendChild(el("strong", "dana-naziv", z.naziv));
    tekst.appendChild(el("span", "dana-opis", z.opis));
    kutija.appendChild(tekst);
    if (stanje.izazov) {
      var ul = el("ul", "dana-uslovi");
      usloviIzazova().forEach(function (u) { ul.appendChild(el("li", u.ispunjen ? "da" : "ne", (u.ispunjen ? "✔ " : "✘ ") + u.tekst)); });
      kutija.appendChild(ul);
    }
    var d = el("button", "dugme " + (stanje.izazov ? "sporedno" : "glavno"), stanje.izazov ? "Izađi iz izazova" : "Igraj izazov");
    d.type = "button";
    d.addEventListener("click", function () { ukljuciIzazov(!stanje.izazov); });
    kutija.appendChild(d);
  }

  function crtajKasu() {
    var ost = ostatak();
    document.getElementById("ostatak").textContent = iznos(ost);
    document.getElementById("od-ukupno").textContent = "od " + iznos(budzet());
    document.getElementById("traka").style.width =
      Math.max(0, Math.min(100, (ost / budzet()) * 100)) + "%";
    // Na početku nema šta da se proglasi ni poništi: ta dva dugmeta se pojavljuju posle prvog izbora.
    var pocetak = brojPopunjenih() === 0;
    document.getElementById("proglasi").disabled = pocetak;
    document.getElementById("proglasi").hidden = pocetak;
    document.getElementById("ispocetka").hidden = pocetak && !stanje.izazov;
    document.getElementById("kasa").className = "kasa" + (pocetak && !stanje.izazov ? " pocetak" : "");
  }

  function crtajResore() {
    var lista = document.getElementById("resori");
    isprazni(lista);
    P.resori.forEach(function (r) {
      var l = ministar(r.id);
      var li = el("li", "resor" + (stanje.aktivan === r.id ? " aktivan" : "") + (l ? " popunjen" : ""));

      var izbor = el("button", "resor-izbor");
      izbor.type = "button";
      izbor.setAttribute("aria-pressed", stanje.aktivan === r.id ? "true" : "false");
      izbor.appendChild(el("span", "resor-naziv", r.naziv));
      izbor.appendChild(el("span", "resor-opis", r.opis));
      if (l) {
        var red = el("span", "resor-ministar");
        red.appendChild(znak(l));
        red.appendChild(el("span", "resor-ime", l.ime));
        red.appendChild(stanje.besplatno[r.id] ? el("span", "cena cena-dzabe", "besplatno") : nalepnica(l));
        if (stanje.doveo[r.id] && likPoId[stanje.doveo[r.id]]) {
          red.appendChild(el("span", "resor-doveo", (stanje.besplatno[r.id] ? "doveo: " : "povukao: ") + likPoId[stanje.doveo[r.id]].ime));
        }
        izbor.appendChild(red);
        if (!mozeDaSeRazresi(l)) izbor.appendChild(el("span", "resor-duzan", l.neRazresiv
          ? "Ne može se razrešiti: konkurs je u pripremi"
          : "Ne može se razrešiti: bez njega je kasa u minusu"));
      } else {
        izbor.appendChild(el("span", "resor-prazan",
          stanje.aktivan === r.id ? "Izaberite kandidata sa spiska" : "Upražnjeno"));
      }
      izbor.addEventListener("click", function () { izaberiResor(r.id); naKandidate(); });
      li.appendChild(izbor);

      if (l) {
        var x = el("button", "resor-ukloni", "Razreši");
        x.type = "button";
        x.setAttribute("aria-label", "Razreši: " + l.ime + " (" + r.naziv + ")");
        x.disabled = !mozeDaSeRazresi(l);
        x.addEventListener("click", function () { ukloni(r.id); naKandidate(); });
        li.appendChild(x);
      }
      lista.appendChild(li);
    });
  }

  function crtajFiltere() {
    var kutija = document.getElementById("filteri");
    isprazni(kutija);
    if (!P.grupe || !P.grupe.length) { kutija.hidden = true; return; }
    kutija.hidden = false;
    // Mračne sile se pojavljuju tek kad obične pare nestanu.
    var opcije = [{ id: "svi", kratko: "Svi", boja: "" }].concat(P.grupe.filter(function (g) {
      if (stanje.izazov && stanje.izazov.bezGrupe === g.id) return false;
      return g.id !== "zli" || stanje.mracno;
    }));
    opcije.forEach(function (g) {
      var d = el("button", "filter" + (stanje.filter === g.id ? " ukljucen" : ""), g.kratko || g.naziv);
      d.type = "button";
      if (g.boja) d.style.setProperty("--boja-grupe", g.boja);
      d.setAttribute("aria-pressed", stanje.filter === g.id ? "true" : "false");
      d.addEventListener("click", function () { stanje.filter = g.id; crtaj(); });
      kutija.appendChild(d);
    });
  }

  var grupaPoId = {};
  (P.grupe || []).forEach(function (g) { grupaPoId[g.id] = g; });

  /* ---------- telefon ---------- */
  /* Na uskom ekranu resori i kandidati stoje jedni ispod drugih. */
  function uzak() {
    return !!(window.matchMedia && window.matchMedia("(max-width: 800px)").matches);
  }

  /* Visina lepljive trake sa kasom, da se ostalo lepi i zaustavlja ispod nje. */
  function meriKasu() {
    var k = document.getElementById("kasa");
    document.documentElement.style.setProperty("--kasa-v", k.offsetHeight + "px");
  }

  /* Posle izbora mesta strana se vraća na veliki natpis "Birate" i spisak kandidata. */
  function naKandidate() {
    var n = document.getElementById("birate");
    if (n.scrollIntoView) n.scrollIntoView({ block: "start", behavior: "smooth" });
  }

  /*
    Veliki natpis: koje mesto se upravo bira, i traka sa svim mestima (dodir menja mesto).
  */
  function crtajBirate() {
    var kutija = document.getElementById("birate");
    isprazni(kutija);

    var redni = 0, aktivno = null;
    P.resori.forEach(function (r, i) { if (r.id === stanje.aktivan) { aktivno = r; redni = i + 1; } });

    kutija.className = "birate" + (stanje.mracno ? " mracno" : "");
    var glava = el("div", "birate-glava");
    if (aktivno) {
      var sadasnji = ministar(aktivno.id);
      glava.appendChild(el("p", "birate-oznaka", sadasnji ? "Menjate" : "Birate"));
      glava.appendChild(el("h2", "birate-mesto", aktivno.naziv));
      // Pre prvog izbora umesto opisa mesta stoji jedino uputstvo koje igraču treba.
      glava.appendChild(el("p", "birate-opis", brojPopunjenih() === 0 && !stanje.proglaseno
        ? "Dodirnite lika sa spiska ispod. Svako ima cenu, a u kasi je " + iznos(budzet()) + "."
        : aktivno.opis));
      var meta = el("p", "birate-meta");
      meta.appendChild(el("span", "birate-broj", "Mesto " + redni + " od " + P.resori.length));
      meta.appendChild(el("span", "birate-pare", "Na raspolaganju: " + iznos(raspolozivo())));
      if (sadasnji) meta.appendChild(el("span", "birate-sad", "Sada: " + sadasnji.ime));
      glava.appendChild(meta);
    } else {
      glava.appendChild(el("p", "birate-oznaka", "Gotovo"));
      glava.appendChild(el("h2", "birate-mesto", "Sva mesta su popunjena"));
      glava.appendChild(el("p", "birate-opis", "Dodirnite mesto u traci ispod ako želite zamenu."));
    }
    if (stanje.vest && stanje.vest.length) {
      var vest = el("ul", "birate-vest");
      stanje.vest.forEach(function (t) { vest.appendChild(el("li", null, t)); });
      glava.appendChild(vest);
    }
    kutija.appendChild(glava);

    var traka = el("div", "mesta");
    traka.setAttribute("role", "group");
    traka.setAttribute("aria-label", "Mesta u vladi");
    P.resori.forEach(function (r, i) {
      var l = ministar(r.id);
      var d = el("button", "mesto" + (r.id === stanje.aktivan ? " aktivno" : "") + (l ? " popunjeno" : ""));
      d.type = "button";
      d.setAttribute("aria-pressed", r.id === stanje.aktivan ? "true" : "false");
      d.setAttribute("aria-label", r.naziv + (l ? ": " + l.ime : ": upražnjeno"));
      if (l) d.appendChild(znak(l));
      else d.appendChild(el("span", "znak znak-prazan", String(i + 1)));
      d.appendChild(el("span", "mesto-ime", r.kratko || r.naziv));
      d.addEventListener("click", function () { izaberiResor(r.id); });
      traka.appendChild(d);
    });
    kutija.appendChild(traka);

    // Na telefonu aktivno mesto u traci treba da bude vidljivo bez prevlačenja.
    var akt = traka.querySelector(".mesto.aktivno");
    if (akt && traka.scrollTo) traka.scrollTo({ left: Math.max(0, akt.offsetLeft - traka.clientWidth / 2 + akt.offsetWidth / 2) });
  }

  function crtajLikove() {
    var poruka = document.getElementById("za-resor");
    if (stanje.aktivan) {
      var r = P.resori.filter(function (x) { return x.id === stanje.aktivan; })[0];
      poruka.textContent = "Birate: " + r.naziv + " · " + iznos(raspolozivo());
    } else {
      poruka.textContent = "Sva mesta su popunjena. Izaberite mesto ako želite zamenu.";
    }

    var lista = document.getElementById("likovi");
    isprazni(lista);
    // Likovi idu po grupama, redom iz P.grupe; unutar grupe po redosledu iz podataka.
    var redosled = [];
    (P.grupe || []).forEach(function (g) {
      P.likovi.forEach(function (l) { if (l.grupa === g.id) redosled.push(l); });
    });
    P.likovi.forEach(function (l) { if (!grupaPoId[l.grupa]) redosled.push(l); });

    var prethodna = null;
    redosled.forEach(function (l) {
      if (l.grupa === "zli" && !stanje.mracno) return;
      if (stanje.izazov && stanje.izazov.bezGrupe === l.grupa) return;
      if (stanje.filter !== "svi" && l.grupa !== stanje.filter) return;
      var grupa = grupaPoId[l.grupa];
      if (grupa && grupa.id !== prethodna) {
        prethodna = grupa.id;
        var naslov = el("li", "grupa-naslov");
        naslov.style.setProperty("--boja-grupe", grupa.boja || "");
        naslov.appendChild(el("span", "grupa-ime", grupa.naziv));
        var uGrupi = P.likovi.filter(function (x) { return x.grupa === grupa.id; }).length;
        naslov.appendChild(el("span", "grupa-broj", String(uGrupi)));
        lista.appendChild(naslov);
      }
      var gde = resorLika(l.id);
      var moze = mozeDaSeUzme(l);

      var li = el("li", "lik-stavka");
      if (grupa && grupa.boja) li.style.setProperty("--boja-grupe", grupa.boja);
      var d = el("button", "lik" + (gde ? " zauzet" : "") + (!gde && !moze ? " nedostupan" : ""));
      d.type = "button";
      d.disabled = !moze;

      d.appendChild(znak(l));
      var telo = el("span", "lik-telo");
      var glava = el("span", "lik-glava");
      glava.appendChild(el("span", "lik-ime", l.ime));
      glava.appendChild(nalepnica(l));
      telo.appendChild(glava);
      if (l.doba) telo.appendChild(el("span", "lik-vrsta", l.doba));
      telo.appendChild(el("span", "lik-opis", l.opis));
      if (gde) telo.appendChild(el("span", "lik-stanje", "Već u vladi: " + gde.naziv));
      else if (!moze && stanje.aktivan) telo.appendChild(el("span", "lik-stanje", "Nema dovoljno u kasi"));
      if (!gde) {
        var svadja = uSvadjiSa(l);
        if (svadja.length) telo.appendChild(el("span", "lik-svadja", "Ne podnosi se sa: " + svadja.join(", ")));
        var savez = uSavezuSa(l);
        if (savez.length) telo.appendChild(el("span", "lik-savez", "Slaže se sa: " + savez.join(", ")));
        if (l.posledica) telo.appendChild(el("span", "lik-svadja lik-posledica", "Ima posledice: kraći mandat"));
        pravilaLika(l).forEach(function (t) { telo.appendChild(el("span", "lik-pravilo", t)); });
      }
      d.appendChild(telo);

      d.addEventListener("click", function () { dodeli(l.id); });
      li.appendChild(d);
      lista.appendChild(li);
    });
  }

  function crtajIshod() {
    var kutija = document.getElementById("ishod");
    isprazni(kutija);
    if (!stanje.proglaseno) { kutija.hidden = true; return; }
    kutija.hidden = false;

    var p = presuda();
    kutija.appendChild(el("p", "ishod-nadnaslov", "Vlada je proglašena"));
    kutija.appendChild(el("h2", "ishod-naslov", p.ishod.naslov));
    kutija.appendChild(el("p", "ishod-tekst", p.ishod.tekst));

    var oc = el("div", "ocena");
    var broj = el("div", "ocena-broj");
    broj.appendChild(el("span", "ocena-oznaka", "Ocena"));
    broj.appendChild(el("strong", "ocena-vrednost", String(p.ocena)));
    broj.appendChild(el("span", "ocena-od", "od 100"));
    oc.appendChild(broj);
    var tit = el("div", "ocena-titula");
    tit.appendChild(el("span", "ocena-oznaka", "Titula"));
    tit.appendChild(el("strong", "titula-naziv", p.titula.naziv));
    tit.appendChild(el("span", "titula-tekst", p.titula.tekst));
    oc.appendChild(tit);
    kutija.appendChild(oc);

    // Poređenje sa nasumičnim vladama (računa se u pregledaču, isto za sve istog dana).
    var por = boljeOd(p.ocena);
    var pr = el("p", "poredjenje");
    pr.appendChild(el("span", "poredjenje-glavno", "Bolje od " + por.procenat + "% nasumičnih vlada"));
    pr.appendChild(el("span", "poredjenje-sporedno", "Najbolja koju je računar našao" + (stanje.izazov ? " danas" : "") + ": " + por.najbolja));
    kutija.appendChild(pr);

    if (stanje.izazov) {
      var bod = bodovano(stanje.izazov.datum);
      if (bod) {
        kutija.appendChild(el("p", "bodovano" + (stanje.prvi ? " prvi" : ""), stanje.prvi
          ? "Ovo je vaš bodovani pokušaj za Vladu dana #" + danBroj(stanje.izazov.datum) + ": " + bod.ocena + "/100."
          : "Vežba. Bodovani pokušaj za danas ostaje " + bod.ocena + "/100 (" + bod.titula + ")."));
      }
    }

    if (p.izazov) {
      var iz = el("div", "ishod-izazov" + (p.izazov.ispunjen ? " ispunjen" : ""));
      iz.appendChild(el("strong", "izazov-ime", "Vlada dana " + p.izazov.datum + " · " + p.izazov.naziv));
      iz.appendChild(el("span", "izazov-ishod", p.izazov.ispunjen ? "Izazov ispunjen" : "Izazov nije ispunjen"));
      var ul = el("ul", "izazov-uslovi");
      p.izazov.uslovi.forEach(function (u) { ul.appendChild(el("li", u.ispunjen ? "da" : "ne", (u.ispunjen ? "✔ " : "✘ ") + u.tekst)); });
      iz.appendChild(ul);
      kutija.appendChild(iz);
    }

    var lista = el("ul", "ishod-lista");
    p.stavke.forEach(function (s) {
      var li = el("li", "ishod-stavka" + (s.lik ? "" : " prazna") + (s.pogodak ? " pogodak" : ""));
      if (s.lik) li.appendChild(znak(s.lik));
      else li.appendChild(el("span", "znak znak-prazan", "?"));
      li.appendChild(el("span", "ishod-resor", s.resor.naziv));
      var ime = el("span", "ishod-ime", s.lik ? s.lik.ime : "Upražnjeno");
      li.appendChild(ime);
      if (s.pogodak) li.appendChild(el("span", "ishod-znacka", "pun pogodak"));
      if (s.lik && stanje.doveo[s.resor.id] && likPoId[stanje.doveo[s.resor.id]]) {
        li.appendChild(el("span", "ishod-doveo", (stanje.besplatno[s.resor.id] ? "doveo ga: " : "povukao ga: ") + likPoId[stanje.doveo[s.resor.id]].ime));
      }
      li.appendChild(el("span", "ishod-opis", s.tekst));
      lista.appendChild(li);
    });
    kutija.appendChild(lista);

    // Nesuglasice i cena mračnih sila na jednom mestu, svaka sa svojom posledicom.
    if (p.svadje.length || p.zli.length || p.savezi.length) {
      var blok = el("div", "ishod-svadje");
      blok.appendChild(el("h3", "ishod-svadje-naslov", "Savezi, nesuglasice i posledice"));
      var sl = el("ul", "ishod-svadje-lista");
      var stavka = function (vrsta, tekst, dobro) {
        var li = el("li", null);
        li.appendChild(el("span", "svadja-vrsta", vrsta));
        li.appendChild(el("span", "svadja-tekst", tekst));
        li.appendChild(el("span", "svadja-posledica" + (dobro ? " dobra" : ""),
          dobro ? "Korist: jedan pun pogodak više" : "Posledica: jedan pun pogodak manje"));
        sl.appendChild(li);
      };
      p.savezi.forEach(function (n) { stavka("Savez", n.tekst, true); });
      p.svadje.forEach(function (n) { stavka("Nesuglasica", n.tekst); });
      p.zli.forEach(function (l) { stavka("Cena mračnih sila", l.posledica); });
      blok.appendChild(sl);
      var ukupno = p.svadje.length + p.zli.length;
      blok.appendChild(el("p", "svadje-zbir", "Ukupno: " + p.pogodaka + " punih pogodaka + " + p.savezi.length + " − " + ukupno +
        " = " + p.zaTrajanje + " za trajanje mandata."));
      kutija.appendChild(blok);
    }

    var zbir = el("dl", "ishod-zbir");
    [
      ["Puni pogoci", p.pogodaka + " od " + P.resori.length + (p.zaTrajanje !== p.pogodaka ? ", posle posledica " + p.zaTrajanje : "")],
      ["Savezi", p.savezi.length === 0 ? "nijedan" : String(p.savezi.length)],
      ["Nesuglasice", p.svadje.length === 0 ? "nema, za sada" : String(p.svadje.length)],
      ["Mračne sile", p.zli.length === 0 ? "nijedna" : String(p.zli.length)],
      ["Trajanje mandata", p.trajanje],
      ["Kasa", p.kasa]
    ].forEach(function (par) {
      zbir.appendChild(el("dt", null, par[0]));
      zbir.appendChild(el("dd", null, par[1]));
    });
    kutija.appendChild(zbir);

    // Hronika: šta biva posle godinu, dve, četiri i deset godina.
    var hr = hronika(p);
    if (hr.length) {
      var hb = el("div", "hronika");
      hb.appendChild(el("h3", "hronika-naslov", "Šta će biti"));
      var hl = el("ol", "hronika-lista");
      hr.forEach(function (x) {
        var li = el("li", "hronika-stavka" + (x.naVlasti ? "" : " posle-pada"));
        var glava = el("span", "hronika-glava");
        glava.appendChild(el("span", "hronika-godina", oznakaGodine(x.godina)));
        glava.appendChild(el("span", "hronika-stanje", x.naVlasti ? "još na vlasti" : "vlade više nema"));
        li.appendChild(glava);
        li.appendChild(el("span", "hronika-tekst", x.tekst));
        hl.appendChild(li);
      });
      hb.appendChild(hl);
      kutija.appendChild(hb);
    }

    // Zbirka: šta je do sada otkriveno u ovom pregledaču.
    var zb = zbirka();
    var zk = el("div", "zbirka");
    zk.appendChild(el("h3", "zbirka-naslov", "Zbirka"));
    if (stanje.novo && stanje.novo.length) {
      var nl = el("ul", "zbirka-novo");
      stanje.novo.forEach(function (t) { nl.appendChild(el("li", null, "Novo: " + t)); });
      zk.appendChild(nl);
    }
    var redZb = el("dl", "zbirka-red");
    [
      ["Nazivi vlada", Object.keys(zb.vlade).length + "/" + Object.keys(P.ishodi).length],
      ["Titule", Object.keys(zb.titule).length + "/" + ((P.titule.poOceni || []).length + Object.keys(P.titule.posebne || {}).length)],
      ["Savezi", Object.keys(zb.savezi).length + "/" + (P.savezi || []).length],
      ["Nesuglasice", Object.keys(zb.svadje).length + "/" + (P.nesuglasice || []).length],
      ["Mračne sile", Object.keys(zb.zli).length + "/" + P.likovi.filter(function (l) { return !!l.posledica; }).length],
      ["Lični rekord", String(zb.rekord)]
    ].forEach(function (par) {
      var kut = el("div", "zbirka-stavka");
      kut.appendChild(el("dt", null, par[0]));
      kut.appendChild(el("dd", null, par[1]));
      redZb.appendChild(kut);
    });
    zk.appendChild(redZb);
    kutija.appendChild(zk);

    var dugmad = el("div", "ishod-dugmad");
    var deli = el("button", "dugme glavno", "Podeli");
    deli.type = "button";
    deli.addEventListener("click", function () { podeli(p, deli); });
    dugmad.appendChild(deli);
    if (window.SLIKA) {
      var slika = el("button", "dugme sporedno", "Sačuvaj sliku");
      slika.type = "button";
      slika.addEventListener("click", function () { sacuvajSliku(p, slika); });
      dugmad.appendChild(slika);
    }
    var kop = el("button", "dugme sporedno", "Kopiraj tekst");
    kop.type = "button";
    kop.addEventListener("click", function () {
      var adresa = adresaZaDeljenje();
      kopiraj(kratakTekst(p) + (adresa ? "\n" + adresa : ""), kop);
    });
    var menjaj = el("button", "dugme sporedno", "Menjaj sastav");
    menjaj.type = "button";
    menjaj.addEventListener("click", function () { izmenjeno(); });
    var nova = el("button", "dugme sporedno", "Nova vlada");
    nova.type = "button";
    nova.addEventListener("click", ispocetka);
    dugmad.appendChild(kop);
    dugmad.appendChild(menjaj);
    dugmad.appendChild(nova);
    kutija.appendChild(dugmad);

    var veza = vezaOzbiljno("ishod-ozbiljno");
    if (veza) kutija.appendChild(veza);
  }

  // Red "Za ozbiljniju vladu pogledajte ..." sa vezom iz podataka.
  function vezaOzbiljno(klasa) {
    var o = P.ozbiljno;
    if (!o || !/^https:\/\//.test(o.adresa || "")) return null;
    var a = el("a", klasa + " ozbiljno-veza");
    a.href = o.adresa;
    a.target = "_blank";
    a.rel = "noopener noreferrer";
    var znacka = el("span", "ozbiljno-znacka");
    znacka.setAttribute("aria-hidden", "true");
    znacka.appendChild(el("span", "ozbiljno-za", "ZA"));
    znacka.appendChild(el("span", "ozbiljno-protiv", "PROTIV"));
    a.appendChild(znacka);
    var tekst = el("span", "ozbiljno-tekst");
    tekst.appendChild(el("span", "ozbiljno-mali", o.tekst));
    tekst.appendChild(el("strong", "ozbiljno-naziv", o.naziv));
    a.appendChild(tekst);
    var strelica = el("span", "ozbiljno-strelica", "→");
    strelica.setAttribute("aria-hidden", "true");
    a.appendChild(strelica);
    return a;
  }

  function crtaj() {
    crtajKasu();
    crtajIshod();
    crtajResore();
    crtajFiltere();
    crtajLikove();
    crtajBirate();
    crtajDana();
    // Uputstvo je potrebno samo pre prvog izbora.
    var uputstvo = document.querySelector(".uputstvo");
    if (uputstvo) uputstvo.hidden = brojPopunjenih() > 0 || stanje.proglaseno;
    meriKasu();
  }

  /* ---------- pokretanje ---------- */
  document.title = P.naslov;
  document.getElementById("naslov").textContent = P.naslov;
  document.getElementById("podnaslov").textContent = P.podnaslov;
  document.getElementById("napomena").textContent = P.napomena;
  document.getElementById("nasumicno").addEventListener("click", nasumicno);
  document.getElementById("ispocetka").addEventListener("click", ispocetka);
  document.getElementById("proglasi").addEventListener("click", proglasi);

  window.addEventListener("resize", meriKasu);

  var gore = vezaOzbiljno("ozbiljno");
  if (gore) document.getElementById("ozbiljno").appendChild(gore);

  // Vlada podeljena vezom se otvara odmah kao proglašena.
  if (!procitajAdresu()) stanje.aktivan = P.resori[0].id;
  crtaj();
})();
