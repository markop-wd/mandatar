/*
  KARIKATURE. Male crtane glave sastavljene od delova (kosa, kapa, brkovi...).
  Bez slika i bez spoljnih zahteva: sve je SVG nacrtan ovde.
  Opis glave za svaki lik je u podaci.js, u PODACI.crtezi[idLika].

  Polja opisa (sva su neobavezna):
    koza      "svetla" | "srednja" | "tamnija" | "bleda"
    kosa      "kratka" | "razdeljak" | "zalizana" | "duga" | "siske" | "kovrdzava" | "rascupana" |
              "bokovi" | "pundja" | "perika" | "visoka" | "celav"
    bojaKose  "crna" | "smedja" | "plava" | "seda" | "bela" | "ridja" | "roze" | "platinasta"
    brada     "puna" | "duga" | "neobrijan" | "vratna" | "kozja"
    brkovi    "obicni" | "veliki" | "tanki" | "dugi"
    kapa      "kruna" | "tijara" | "lovor" | "dvorogi" | "fes" | "turban" | "subara" | "nemes" | "marama" |
              "kacket" | "sapka" | "kapuljaca" | "slusalice" | "kamilavka" | "kapa" | "krzneni" |
              "beretka" | "slem" | "folija"
    bojaKape  boja (#rrggbb) za kapu, maramu, kačket, beretku
    oci       "obicne" | "srecne" | "umorne" | "ljute" | "sminka"
    naocare   "obicne" | "suncane" | "cviker"
    usta      "osmeh" | "smesak" | "ravna" | "mrgud" | "otvorena" | "zubi" | "skupljena"
    odeca     boja (#rrggbb)
    dodaci    spisak: "kravata" | "leptir" | "ogrlica" | "lanac" | "trenerka" | "potkosulja" |
              "olovka" | "rumenilo" | "nos"
    tip       "robot" | "golub" | "fikus" | "macka" | "pecat" | "automat" (crta se nešto drugo umesto lica)
*/
(function () {
  "use strict";

  var NS = "http://www.w3.org/2000/svg";
  var brojac = 0;

  var KOSA = { crna: "#2a2422", smedja: "#5b3b24", plava: "#d8b354", seda: "#b9b9b6", bela: "#f1f1ee", ridja: "#a4532b", roze: "#f06fae", platinasta: "#efe3bd" };
  var KOZA = { svetla: "#f3cfae", srednja: "#e6b98f", tamnija: "#cf9c70", bleda: "#f7dcc6", samrtna: "#e4e6ec", crvena: "#d9483a", zelena: "#93c26b" };
  var TAMNO = "#23262d", ZLATO = "#e7c14a", CRVENO = "#b3261e", USNE = "#7a2e22";

  function linija(d, boja, deb) {
    return '<path d="' + d + '" fill="none" stroke="' + boja + '" stroke-width="' + deb +
      '" stroke-linecap="round" stroke-linejoin="round"/>';
  }
  function oblik(d, boja, jos) { return '<path d="' + d + '" fill="' + boja + '"' + (jos || "") + "/>"; }
  function krug(x, y, r, boja, jos) {
    return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + boja + '"' + (jos || "") + "/>";
  }

  /* ---------- stvari koje nisu lica ---------- */
  function posebni(tip) {
    if (tip === "golub") {
      return oblik("M10 48 C8 34 16 24 26 24 C35 24 40 34 38 48 Z", "#8d99a6") +
        oblik("M14 40 C18 30 30 30 36 40 C30 36 20 36 14 40 Z", "#6f7c8a") +
        krug(27, 17, 8.5, "#9aa6b2") + oblik("M22 22 C24 27 31 27 33 22 Z", "#5fae8a") +
        oblik("M34.5 16 L41 18 L34.5 20 Z", "#e2a13a") + krug(29.5, 15, 1.6, "#fff") + krug(29.8, 15, 0.9, TAMNO);
    }
    if (tip === "fikus") {
      return oblik("M15 48 L17 36 L31 36 L33 48 Z", "#b5653a") + oblik("M14.5 36 L33.5 36 L33 33 L15 33 Z", "#9a5230") +
        linija("M24 34 L24 14", "#5b3b24", 1.6) +
        oblik("M24 26 C14 26 11 18 12 14 C19 14 24 19 24 26 Z", "#3f8f4f") +
        oblik("M24 24 C34 24 37 16 36 12 C29 12 24 17 24 24 Z", "#4fa55f") +
        oblik("M24 16 C17 15 15 9 16 5 C22 6 25 11 24 16 Z", "#56b068") +
        oblik("M24 15 C30 13 32 8 31 4 C26 5 23 10 24 15 Z", "#3f8f4f") +
        oblik("M24 31 C17 32 14 28 14 25 C19 25 23 27 24 31 Z", "#4fa55f");
    }
    if (tip === "macka") {
      return oblik("M8 48 C8 38 15 35 24 35 C33 35 40 38 40 48 Z", "#e0913f") +
        oblik("M12 20 L13 6 L21 13 Z", "#e0913f") + oblik("M36 20 L35 6 L27 13 Z", "#e0913f") +
        oblik("M14.5 16 L15 9.5 L19 13 Z", "#f2b9a0") + oblik("M33.5 16 L33 9.5 L29 13 Z", "#f2b9a0") +
        '<ellipse cx="24" cy="23" rx="12.5" ry="11" fill="#e8a04e"/>' +
        oblik("M22 12 L24 17 L26 12 Z", "#c9772c") + oblik("M17 13 L19 17 L20 12.5 Z", "#c9772c") +
        oblik("M31 13 L29 17 L28 12.5 Z", "#c9772c") +
        '<ellipse cx="19" cy="22" rx="2.2" ry="2.6" fill="#cfe38a"/><ellipse cx="29" cy="22" rx="2.2" ry="2.6" fill="#cfe38a"/>' +
        '<ellipse cx="19" cy="22" rx="0.7" ry="2.2" fill="' + TAMNO + '"/><ellipse cx="29" cy="22" rx="0.7" ry="2.2" fill="' + TAMNO + '"/>' +
        oblik("M22.6 26 L25.4 26 L24 27.8 Z", "#d9705c") + linija("M24 27.8 Q22 30.4 20 28.8 M24 27.8 Q26 30.4 28 28.8", TAMNO, 0.8) +
        linija("M17 27 L9 25.5 M17 28.4 L9 29.5 M31 27 L39 25.5 M31 28.4 L39 29.5", "#fff", 0.6);
    }
    if (tip === "pecat") {
      return oblik("M12 44 L36 44 L36 39 L12 39 Z", "#3a2e28") + oblik("M15 39 L33 39 L31 33 L17 33 Z", "#8a5a34") +
        oblik("M20.5 33 L27.5 33 L26.5 20 L21.5 20 Z", "#a06a3e") + krug(24, 14.5, 7.5, "#b5763f") +
        krug(21.5, 12, 2.2, "#d39a62") + oblik("M10 46 L38 46 L38 44 L10 44 Z", "#b3261e");
    }
    if (tip === "automat") {
      return '<rect x="11" y="5" width="26" height="40" rx="3" fill="#7a4b2a"/>' +
        '<rect x="14" y="9" width="20" height="11" rx="1.5" fill="#f4e3c1"/>' +
        linija("M17 13 L31 13 M17 16 L27 16", "#7a4b2a", 1) +
        krug(17, 25, 1.7, "#e7c14a") + krug(22, 25, 1.7, "#d9705c") + krug(27, 25, 1.7, "#7cc0a0") + krug(32, 25, 1.7, "#8fb4e0") +
        '<rect x="17" y="30" width="14" height="11" rx="1.5" fill="#2a1c12"/>' +
        oblik("M20.5 41 L21.5 34.5 L26.5 34.5 L27.5 41 Z", "#fff") +
        linija("M22.5 33 Q23.5 31.5 22.5 30.6 M25.5 33 Q26.5 31.5 25.5 30.6", "#cfc7bb", 0.7);
    }
    // List papira sa naslovom i pečatom: tender, studija, diploma, akcija.
    var PAPIRI = { tender: ["TENDER", "1 PONUDA", "#dfe6ee", -5], studija: ["STUDIJA", "400 STR.", "#e6e0d2", 5], diploma: ["DIPLOMA", "ZA VIKEND", "#f1e3b8", -3], akcija: ["AKCIJA", "0,00 DIN", "#dcecd6", 6] };
    if (PAPIRI[tip]) {
      var pp = PAPIRI[tip];
      return '<rect x="0" y="0" width="48" height="48" fill="' + pp[2] + '"/>' +
        '<g transform="rotate(' + pp[3] + ' 24 24)"><rect x="8" y="5" width="32" height="40" fill="#fffdf5" stroke="#3a3a3a" stroke-width="1.2"/>' +
        '<text x="24" y="14" text-anchor="middle" font-family="Impact, Arial Black, sans-serif" font-size="6.4" fill="' + TAMNO + '">' + pp[0] + "</text>" +
        linija("M12 19 L36 19 M12 23 L36 23 M12 27 L30 27", "#8a8a8a", 1) +
        krug(32, 38, 5, "none", ' stroke="#e3120b" stroke-width="1.3"') + krug(32, 38, 3.6, "none", ' stroke="#e3120b" stroke-width="0.6"') +
        '<text x="19" y="34" text-anchor="middle" font-family="Arial, sans-serif" font-weight="700" font-size="3" fill="#e3120b" transform="rotate(-10 19 34)">' + pp[1] + "</text></g>";
    }
    if (tip === "stednja") {
      return '<rect x="0" y="0" width="48" height="48" fill="#e6dccb"/>' +
        '<rect x="9" y="7" width="30" height="36" rx="2" fill="#a3262a" stroke="#5c1214" stroke-width="1.4" transform="rotate(5 24 24)"/>' +
        '<g transform="rotate(5 24 24)"><text x="24" y="19" text-anchor="middle" font-family="Arial, sans-serif" font-weight="700" font-size="4.2" fill="' + ZLATO + '">DEVIZNA</text>' +
        '<text x="24" y="24.4" text-anchor="middle" font-family="Arial, sans-serif" font-weight="700" font-size="4.2" fill="' + ZLATO + '">ŠTEDNJA</text>' +
        '<text x="24" y="36" text-anchor="middle" font-family="Impact, Arial Black, sans-serif" font-size="8" fill="' + ZLATO + '">DM</text></g>' +
        linija("M30 4 L37 4 L37 11 M33.5 7.5 a3.5 3.5 0 0 1 7 0", "#3a3a3a", 1.6);
    }
    if (tip === "sprat") {
      return '<rect x="0" y="0" width="48" height="48" fill="#bfe0f2"/><rect x="0" y="42" width="48" height="6" fill="#7d8a5a"/>' +
        '<rect x="12" y="26" width="24" height="16" fill="#f1ead8" stroke="#3a3a3a" stroke-width="1.2"/>' + oblik("M10 26 L24 18 L38 26 Z", "#b3472e", ' stroke="#3a3a3a" stroke-width="1"') +
        '<rect x="15" y="30" width="6" height="6" fill="#6fa8c9"/><rect x="27" y="30" width="6" height="12" fill="#7a5230"/>' +
        '<g transform="rotate(-7 24 14)"><rect x="9" y="8" width="30" height="11" fill="#d8703c" stroke="#3a3a3a" stroke-width="1.2"/>' +
        linija("M9 13.5 L39 13.5 M16 8 L16 13.5 M26 8 L26 13.5 M34 8 L34 13.5 M12 13.5 L12 19 M21 13.5 L21 19 M30 13.5 L30 19", "#8a3f1c", 0.7) +
        '<rect x="20" y="10" width="7" height="7" fill="#2b2f36"/></g>' + linija("M40 4 L40 12 M38 4 L42 4 M36.5 1.5 L40 4 L43.5 1.5", "#3a3a3a", 1);
    }
    if (tip === "tezga") {
      return '<rect x="0" y="0" width="48" height="48" fill="#d6d0c4"/><rect x="0" y="40" width="48" height="8" fill="#8a8a8a"/>' +
        oblik("M6 24 L42 24 L39 41 L9 41 Z", "#b98a55", ' stroke="#5c3d1e" stroke-width="1.3"') + linija("M24 24 L24 41", "#5c3d1e", 0.8) +
        '<rect x="9" y="15" width="9" height="9" fill="#fbfbf8" stroke="#3a3a3a" stroke-width="0.8"/><rect x="9" y="15" width="9" height="3.4" fill="#e3120b"/>' +
        '<rect x="19.5" y="15" width="9" height="9" fill="#fbfbf8" stroke="#3a3a3a" stroke-width="0.8"/><rect x="19.5" y="15" width="9" height="3.4" fill="#2f6fb5"/>' +
        '<rect x="30" y="13" width="9" height="11" fill="#2f5fa0" stroke="#173f6e" stroke-width="0.8"/>' + linija("M32 16 L37 16", ZLATO, 1) +
        '<text x="24" y="35.5" text-anchor="middle" font-family="Arial, sans-serif" font-weight="700" font-size="4.6" fill="#3a2410">IZ TRSTA</text>';
    }
    if (tip === "novcanica") {
      return '<rect x="0" y="0" width="48" height="48" fill="#d9e8c8"/>' +
        '<rect x="3" y="12" width="42" height="24" fill="#b9d48f" stroke="#4f6b2a" stroke-width="1.4"/>' +
        '<rect x="6" y="15" width="36" height="18" fill="none" stroke="#4f6b2a" stroke-width="0.7"/>' + krug(13, 24, 4.4, "#8fb35a", ' stroke="#4f6b2a" stroke-width="0.7"') +
        '<text x="30" y="23.5" text-anchor="middle" font-family="Arial, sans-serif" font-weight="700" font-size="6.2" fill="#2f4418">500</text>' +
        '<text x="30" y="30" text-anchor="middle" font-family="Arial, sans-serif" font-weight="700" font-size="3.6" fill="#2f4418">000000000</text>' +
        '<rect x="5" y="38" width="42" height="6" fill="#b9d48f" stroke="#4f6b2a" stroke-width="0.8" opacity="0.7"/><rect x="1" y="6" width="42" height="5" fill="#b9d48f" stroke="#4f6b2a" stroke-width="0.8" opacity="0.7"/>';
    }
    if (tip === "piramida") {
      return '<rect x="0" y="0" width="48" height="48" fill="#f4d9a0"/>' + oblik("M24 6 L44 42 L4 42 Z", "#e2a81f", ' stroke="#8a5a00" stroke-width="1.4"') +
        oblik("M24 6 L44 42 L24 42 Z", "#c98f10") + linija("M14.5 23 L33.5 23 M9.6 32 L38.4 32", "#8a5a00", 1) +
        krug(24, 17, 3.2, "#fff") + krug(24, 17, 1.4, TAMNO) +
        '<text x="24" y="40" text-anchor="middle" font-family="Arial, sans-serif" font-weight="700" font-size="6" fill="#5a3a00">15%</text>';
    }
    if (tip === "flasa") {
      return '<rect x="0" y="0" width="48" height="48" fill="#cfd6dc"/><rect x="0" y="40" width="48" height="8" fill="#8a8a8a"/>' +
        oblik("M19 14 L29 14 L33 22 L33 42 L15 42 L15 22 Z", "#e9f3f7", ' stroke="#6a7a84" stroke-width="1.2" opacity="0.95"') +
        oblik("M15.6 27 L32.4 27 L32.4 41.4 L15.6 41.4 Z", "#e2a81f", ' opacity="0.85"') +
        '<rect x="20" y="8" width="8" height="6" fill="#e9f3f7" stroke="#6a7a84" stroke-width="1"/><rect x="19.4" y="5" width="9.2" height="3.6" fill="#e3120b"/>' +
        linija("M15 23 L33 23 M15 30 L33 30 M15 36 L33 36", "#6a7a84", 0.6) +
        '<rect x="36" y="27" width="9" height="15" fill="#e9f3f7" stroke="#6a7a84" stroke-width="0.9"/><rect x="36.4" y="33" width="8.2" height="8.6" fill="#e2a81f" opacity="0.85"/><rect x="38.4" y="24" width="4.2" height="3" fill="#e3120b"/>';
    }
    if (tip === "knjizica") {
      return '<rect x="0" y="0" width="48" height="48" fill="#dfe3ea"/>' +
        '<rect x="11" y="5" width="27" height="38" rx="2" fill="#3a4a6a" stroke="#1f2a40" stroke-width="1.4" transform="rotate(-6 24 24)"/>' +
        '<g transform="rotate(-6 24 24)">' + krug(24.5, 18, 6, "none", ' stroke="' + ZLATO + '" stroke-width="1.4"') + krug(24.5, 18, 2.4, ZLATO) +
        linija("M16 30 L33 30 M16 34 L33 34 M19 38 L30 38", ZLATO, 1.2) + "</g>";
    }
    if (tip === "novine") {
      return '<rect x="0" y="0" width="48" height="48" fill="#d9d9d9"/>' +
        '<rect x="6" y="5" width="36" height="40" fill="#fffdf5" stroke="#3a3a3a" stroke-width="1.2" transform="rotate(4 24 24)"/>' +
        '<g transform="rotate(4 24 24)"><rect x="9" y="8" width="30" height="6" fill="#e3120b"/>' +
        '<text x="24" y="13" text-anchor="middle" font-family="Impact, Arial Black, sans-serif" font-size="5.4" fill="#fff">ŠOK!!!</text>' +
        '<rect x="9" y="17" width="14" height="12" fill="#8a8a8a"/>' + linija("M26 18 L39 18 M26 22 L39 22 M26 26 L36 26", TAMNO, 2.2) +
        linija("M9 33 L39 33 M9 36.6 L39 36.6 M9 40.2 L30 40.2", "#8a8a8a", 1) + "</g>";
    }
    if (tip === "koverta") {
      return '<rect x="0" y="0" width="48" height="48" fill="#dfe9f5"/>' +
        '<rect x="5" y="13" width="38" height="25" fill="#2f6fb5" stroke="#173f6e" stroke-width="1.4" transform="rotate(-8 24 24)"/>' +
        '<g transform="rotate(-8 24 24)">' + linija("M5 13 L24 28 L43 13", "#173f6e", 1.4) +
        oblik("M17 9 L31 9 L31 17 L24 22.4 L17 17 Z", "#b9d48f", ' stroke="#4f6b2a" stroke-width="0.8"') + linija("M20 12.4 L28 12.4 M20 15 L28 15", "#4f6b2a", 0.8) + "</g>";
    }
    if (tip === "kofer") {
      return '<rect x="0" y="0" width="48" height="48" fill="#cfe3ee"/><rect x="0" y="41" width="48" height="7" fill="#9aa6ad"/>' +
        '<rect x="18" y="8" width="12" height="8" rx="2" fill="none" stroke="#3a2e28" stroke-width="2.2"/>' +
        '<rect x="7" y="15" width="34" height="26" rx="3" fill="#8a5a34" stroke="#3a2e28" stroke-width="1.4"/>' +
        linija("M14 15 L14 41 M34 15 L34 41", "#3a2e28", 2) + '<rect x="21" y="25" width="6" height="5" fill="' + ZLATO + '"/>' +
        '<rect x="26" y="31" width="12" height="7" fill="#fbfbf8" stroke="#3a2e28" stroke-width="0.6" transform="rotate(-10 32 34)"/>' +
        '<text x="32" y="36.4" text-anchor="middle" font-family="Arial, sans-serif" font-weight="700" font-size="4" fill="#3a2e28" transform="rotate(-10 32 34)">MUC</text>';
    }
    if (tip === "oblak") {
      return '<rect x="0" y="0" width="48" height="48" fill="#8a97a8"/>' +
        krug(15, 20, 9, "#3a3f4a") + krug(26, 15, 11, "#3a3f4a") + krug(36, 21, 8, "#3a3f4a") + '<rect x="9" y="20" width="33" height="9" rx="4" fill="#3a3f4a"/>' +
        '<ellipse cx="20" cy="19" rx="3" ry="2.2" fill="#ffe500"/><ellipse cx="31" cy="19" rx="3" ry="2.2" fill="#ffe500"/>' + krug(20, 19, 1, TAMNO) + krug(31, 19, 1, TAMNO) +
        linija("M16 15.4 L23 17 M35 15.4 L28 17", TAMNO, 1.4) + oblik("M19 24 L32 24 L29.6 27 L27.4 24.6 L25.4 27 L23.4 24.6 L21.4 27 Z", "#fff") +
        krug(13, 36, 2, "#eaf6fb") + krug(22, 41, 2.2, "#eaf6fb") + krug(30, 35, 1.8, "#eaf6fb") + krug(38, 40, 2.1, "#eaf6fb") + krug(18, 45, 1.6, "#eaf6fb") + krug(34, 46, 1.6, "#eaf6fb");
    }
    if (tip === "psoglav") {
      return oblik("M6 48 C6 38 14 35 24 35 C34 35 42 38 42 48 Z", "#3a2e28") +
        oblik("M11 16 L8 2 L19 10 Z", "#6b4a34") + oblik("M37 16 L40 2 L29 10 Z", "#6b4a34") +
        '<ellipse cx="24" cy="19" rx="13" ry="12" fill="#7a573e"/>' + '<ellipse cx="24" cy="29" rx="8.6" ry="7.4" fill="#8d6a50"/>' +
        '<ellipse cx="24" cy="15.6" rx="5" ry="4.2" fill="#fff"/>' + krug(24, 15.8, 2.6, "#e3120b") + krug(24, 15.8, 1.1, TAMNO) +
        linija("M17.6 9.6 L30.4 9.6", "#3a2e28", 1.8) + oblik("M21 24.4 L27 24.4 L24 27.4 Z", TAMNO) +
        oblik("M17.4 30 L30.6 30 L30.6 33.4 L17.4 33.4 Z", "#2a1a14") +
        oblik("M18 30 L19.6 33 L21.2 30 L22.8 33 L24.4 30 L26 33 L27.6 30 L29.2 33 L30.6 30 Z", "#c9ced4");
    }
    if (tip === "bauk") {
      return '<rect x="0" y="0" width="48" height="48" fill="#111111"/>' + oblik("M0 34 L48 30 L48 48 L0 48 Z", "#2a2a2a") +
        '<ellipse cx="16.5" cy="22" rx="5" ry="3.4" fill="#ffe500"/><ellipse cx="31.5" cy="22" rx="5" ry="3.4" fill="#ffe500"/>' +
        '<ellipse cx="16.5" cy="22" rx="1.3" ry="3" fill="#111111"/><ellipse cx="31.5" cy="22" rx="1.3" ry="3" fill="#111111"/>' +
        linija("M10.4 17 L22 19.6 M37.6 17 L26 19.6", "#111111", 3) +
        linija("M5 39 L12 37 M5 42.4 L12 41 M43 38 L36 36.6 M43 41.6 L36 40.6", "#5a5a5a", 1.2);
    }
    if (tip === "promaja") {
      return '<rect x="0" y="0" width="48" height="48" fill="#bfe3f2"/>' +
        '<rect x="9" y="7" width="30" height="34" fill="#eaf7fd" stroke="#6b4a2e" stroke-width="3"/>' +
        linija("M24 7 L24 41 M9 24 L39 24", "#6b4a2e", 2) +
        oblik("M9 8 C18 10 20 22 30 26 C36 29 40 36 46 44 L9 41 Z", "#ffffff", ' opacity="0.92" stroke="#c9c9c9" stroke-width="0.6"') +
        linija("M2 16 C8 13 12 19 18 16 M0 27 C7 24 12 30 20 27 M3 37 C9 34 13 40 19 37", "#5aa7c7", 1.5) +
        linija("M30 14 C35 12 38 17 44 14 M32 33 C37 31 40 36 46 33", "#5aa7c7", 1.3);
    }
    if (tip === "jugo") {
      return '<rect x="0" y="36" width="48" height="12" fill="#6f6f6f"/>' +
        oblik("M5 33 L8 23 L15 22 L19 14 L33 14 L38 22 L43 24 L44 33 Z", "#d6332a", ' stroke="#7c1a14" stroke-width="1"') +
        oblik("M20.5 16 L31.8 16 L35.6 22 L17 22 Z", "#cfeaf5", ' stroke="#7c1a14" stroke-width="0.8"') +
        linija("M26 16 L26 22", "#7c1a14", 0.9) + linija("M6 28 L44 28", "#7c1a14", 0.8) +
        krug(14, 34, 5, "#1b1b1b") + krug(14, 34, 2.1, "#bdbdbd") + krug(35, 34, 5, "#1b1b1b") + krug(35, 34, 2.1, "#bdbdbd") +
        '<rect x="41" y="25.5" width="3" height="2.4" fill="#ffe500"/><rect x="5" y="26" width="2.6" height="2.2" fill="#ffb000"/>' +
        linija("M2 31 C0 29 1 27 3 26 M1 34 C-1 33 -1 31 0 30", "#9a9a9a", 1);
    }
    if (tip === "milje") {
      var m = '<rect x="0" y="0" width="48" height="48" fill="#7a4b2a"/>' + krug(24, 24, 19, "#fffdf5", ' stroke="#d9d2bd" stroke-width="0.8"');
      for (var k = 0; k < 12; k++) {
        var ugao = (k / 12) * Math.PI * 2;
        m += krug((24 + Math.cos(ugao) * 19).toFixed(1), (24 + Math.sin(ugao) * 19).toFixed(1), 3.4, "#fffdf5", ' stroke="#d9d2bd" stroke-width="0.7"');
        m += krug((24 + Math.cos(ugao) * 12).toFixed(1), (24 + Math.sin(ugao) * 12).toFixed(1), 1.5, "#7a4b2a");
      }
      return m + krug(24, 24, 6, "none", ' stroke="#d9d2bd" stroke-width="1.2"') + krug(24, 24, 2, "#7a4b2a");
    }
    if (tip === "regal") {
      return '<rect x="6" y="5" width="36" height="40" fill="#8a5a34" stroke="#5a3a20" stroke-width="1.4"/>' +
        '<rect x="9" y="8" width="30" height="14" fill="#d9eef5" stroke="#5a3a20" stroke-width="1"/>' + linija("M24 8 L24 22", "#5a3a20", 1) +
        oblik("M12 20 L13 14 L17 14 L18 20 Z", "#ffffff", ' opacity="0.9"') + oblik("M28 20 L29.4 12 L30.6 12 L32 20 Z", "#ffe9a8") +
        krug(35, 17, 2.6, "#ffffff", ' opacity="0.9"') +
        '<rect x="9" y="25" width="14" height="8" fill="#9c6a40" stroke="#5a3a20" stroke-width="0.9"/><rect x="25" y="25" width="14" height="8" fill="#9c6a40" stroke="#5a3a20" stroke-width="0.9"/>' +
        '<rect x="9" y="35" width="30" height="8" fill="#9c6a40" stroke="#5a3a20" stroke-width="0.9"/>' +
        krug(16, 29, 1, ZLATO) + krug(32, 29, 1, ZLATO) + krug(21, 39, 1, ZLATO) + krug(27, 39, 1, ZLATO);
    }
    if (tip === "smederevac") {
      return '<rect x="20" y="0" width="5" height="12" fill="#4a4a4a"/>' +
        '<rect x="6" y="11" width="36" height="5" fill="#2a2a2a"/>' + '<rect x="8" y="16" width="32" height="26" fill="#f4f1e8" stroke="#2a2a2a" stroke-width="1.4"/>' +
        '<ellipse cx="16" cy="13.5" rx="4.4" ry="1.3" fill="#555555"/><ellipse cx="30" cy="13.5" rx="4.4" ry="1.3" fill="#555555"/>' +
        '<rect x="11" y="19" width="12" height="9" fill="#2a2a2a"/>' + oblik("M13 27 C13 23 15 24 15.6 21 C17 23 17.4 22 18 20.4 C19.6 23 21 23 21 27 Z", "#ff7a00") +
        oblik("M15 27 C15 25 16.4 25.4 17 23.6 C18 25 19 25 19 27 Z", "#ffe500") +
        '<rect x="26" y="19" width="11" height="20" fill="#e2ddcf" stroke="#2a2a2a" stroke-width="1"/>' + linija("M28 22 L35 22", "#2a2a2a", 1.4) +
        '<rect x="11" y="31" width="12" height="8" fill="#e2ddcf" stroke="#2a2a2a" stroke-width="1"/>' +
        linija("M10 42 L10 46 M38 42 L38 46", "#2a2a2a", 2) + linija("M22 -1 C19 -3 25 -5 22 -8", "#9a9a9a", 1.2);
    }
    if (tip === "bojler") {
      return '<rect x="0" y="0" width="48" height="48" fill="#cfe6ee"/>' +
        '<rect x="13" y="4" width="22" height="34" rx="9" fill="#fbfbf8" stroke="#8a8a8a" stroke-width="1.4"/>' +
        '<rect x="13" y="29" width="22" height="3" fill="#d9d9d4"/>' + krug(24, 24, 3.4, "#e9e9e4", ' stroke="#8a8a8a" stroke-width="0.9"') +
        linija("M24 24 L26 22", "#e3120b", 1.1) + krug(30, 33.6, 1.5, "#e3120b") +
        linija("M19 38 L19 46 M29 38 L29 46", "#8a8a8a", 2) + krug(19, 46, 1.6, "#e3120b") + krug(29, 46, 1.6, "#2f6fb5") +
        linija("M38 30 C40 32 40 34 38 36", "#2f6fb5", 1.2) + oblik("M39 39 C37.6 41 37.8 42.6 39 42.6 C40.2 42.6 40.4 41 39 39 Z", "#2f6fb5");
    }
    if (tip === "ktulu") {
      return oblik("M4 48 C4 38 12 34 24 34 C36 34 44 38 44 48 Z", "#1f5a4a") +
        oblik("M6 30 C2 22 5 16 11 17 L13 30 Z", "#2f7a63") + oblik("M42 30 C46 22 43 16 37 17 L35 30 Z", "#2f7a63") +
        '<ellipse cx="24" cy="17" rx="13.5" ry="12.5" fill="#3d9a7c"/>' +
        '<ellipse cx="18" cy="9" rx="2.2" ry="1.4" fill="#2f7a63"/><ellipse cx="29.5" cy="7.5" rx="1.8" ry="1.2" fill="#2f7a63"/><ellipse cx="24" cy="5.5" rx="1.4" ry="1" fill="#2f7a63"/>' +
        '<ellipse cx="18" cy="18" rx="3.2" ry="2.3" fill="#ffe500"/><ellipse cx="30" cy="18" rx="3.2" ry="2.3" fill="#ffe500"/>' +
        '<ellipse cx="18" cy="18" rx="2.4" ry="0.7" fill="' + TAMNO + '"/><ellipse cx="30" cy="18" rx="2.4" ry="0.7" fill="' + TAMNO + '"/>' +
        linija("M14 13.4 L21.6 15.8 M34 13.4 L26.4 15.8", "#1f5a4a", 1.5) +
        linija("M17 25 C15 31 19 35 16 41", "#3d9a7c", 3.4) + linija("M21.5 26 C20.5 33 23.5 37 21.5 44", "#3d9a7c", 3.4) +
        linija("M26.5 26 C27.5 33 24.5 37 26.5 44", "#3d9a7c", 3.4) + linija("M31 25 C33 31 29 35 32 41", "#3d9a7c", 3.4) +
        krug(16.4, 34, 0.8, "#bfe8d8") + krug(21.6, 36, 0.8, "#bfe8d8") + krug(26.4, 36, 0.8, "#bfe8d8") + krug(31.6, 34, 0.8, "#bfe8d8");
    }
    if (tip === "zmaj") {
      return oblik("M6 48 C6 38 14 34 24 34 C34 34 42 38 42 48 Z", "#2f8f4a") +
        oblik("M13 14 L9 3 L18 10 Z", "#e7c14a") + oblik("M35 14 L39 3 L30 10 Z", "#e7c14a") +
        oblik("M20 9 L24 3 L28 9 Z", "#1f6b35") +
        '<ellipse cx="24" cy="20" rx="13" ry="11" fill="#3aa85a"/>' +
        '<ellipse cx="24" cy="29" rx="9.5" ry="7" fill="#4fbf70"/>' +
        '<ellipse cx="18.5" cy="18" rx="3" ry="3.4" fill="#ffe500"/><ellipse cx="29.5" cy="18" rx="3" ry="3.4" fill="#ffe500"/>' +
        '<ellipse cx="18.5" cy="18" rx="0.9" ry="2.8" fill="' + TAMNO + '"/><ellipse cx="29.5" cy="18" rx="0.9" ry="2.8" fill="' + TAMNO + '"/>' +
        linija("M14.5 13.2 L21.5 15.4 M33.5 13.2 L26.5 15.4", "#1f6b35", 1.4) +
        krug(21.4, 27.6, 1, "#1f6b35") + krug(26.6, 27.6, 1, "#1f6b35") +
        linija("M17 32 Q24 35.6 31 32", "#1f6b35", 1.1) +
        oblik("M19 32.6 L20.4 35.4 L21.8 33.2 Z", "#fff") + oblik("M26.2 33.2 L27.6 35.4 L29 32.6 Z", "#fff") +
        oblik("M31.5 30 C37 28 39 31 43 27 C42 33 38 35 33.5 33.5 Z", "#ff7a00") + oblik("M33 31 C36 30.4 38 31.4 40 29.8 C39 32.4 36.6 33 34 32.4 Z", "#ffe500");
    }
    if (tip === "robot") {
      return oblik("M7 48 C7 39 14 36.5 24 36.5 C34 36.5 41 39 41 48 Z", "#5d6f80") +
        '<rect x="21" y="31" width="6" height="7" fill="#8493a1"/>' +
        linija("M24 11 L24 5", "#5d6f80", 1.4) + krug(24, 4, 2.2, "#f2b134") +
        '<rect x="12.5" y="11" width="23" height="21.5" rx="5" fill="#c3ced7"/>' +
        '<rect x="10" y="18" width="2.6" height="7" rx="1.2" fill="#8493a1"/><rect x="35.4" y="18" width="2.6" height="7" rx="1.2" fill="#8493a1"/>' +
        krug(19.5, 20, 3.2, "#1d2733") + krug(28.5, 20, 3.2, "#1d2733") + krug(19.5, 20, 1.5, "#58d6e8") + krug(28.5, 20, 1.5, "#58d6e8") +
        '<rect x="18" y="26" width="12" height="3.4" rx="1.2" fill="#1d2733"/>' +
        linija("M21 26 L21 29.4 M24 26 L24 29.4 M27 26 L27 29.4", "#c3ced7", 0.7);
    }
    return "";
  }

  /* ---------- lice od delova ---------- */
  function lice(c) {
    var koza = KOZA[c.koza] || KOZA.svetla;
    var kosa = KOSA[c.bojaKose] || KOSA.smedja;
    var odeca = c.odeca || "#4a5a6a";
    var bojaKape = c.bojaKape || "#3f6fa5";
    var dodaci = c.dodaci || [];
    function ima(x) { return dodaci.indexOf(x) !== -1; }
    var s = "";

    /* iza glave */
    if (c.kosa === "duga" || c.kosa === "siske") s += oblik("M11 24 C9 5 39 5 37 24 L38.5 41 L9.5 41 Z", kosa);
    if (c.kosa === "perika") {
      s += oblik("M9 42 C5 30 8 7 24 5 C40 7 43 30 39 42 Z", kosa);
      [[10, 20], [9, 27], [10, 34], [38, 20], [39, 27], [38, 34]].forEach(function (t) {
        s += krug(t[0], t[1], 4.2, kosa, ' stroke="rgba(0,0,0,0.12)" stroke-width="0.5"');
      });
    }
    if (c.kosa === "visoka") s += oblik("M12.5 24 C8 10 14 -1 24 -1 C34 -1 40 10 35.5 24 Z", kosa);
    if (c.kapa === "nemes") {
      s += oblik("M8 42 L12 14 C14 2.5 34 2.5 36 14 L40 42 Z", "#2f5aa8") +
        linija("M11.5 20 L15 19 M10.6 26 L15.4 25 M9.8 32 L15.6 31 M9 38 L15.8 37 M36.5 20 L33 19 M37.4 26 L32.6 25 M38.2 32 L32.4 31 M39 38 L32.2 37", ZLATO, 1.3);
    }
    if (c.kapa === "marama") s += oblik("M11 26 C8 3.5 40 3.5 37 26 C37 31 34 36 31 38.5 L17 38.5 C14 36 11 31 11 26 Z", bojaKape);
    if (c.kapa === "kapuljaca") s += oblik("M8.5 40 C4.5 20 10 3.5 24 3.5 C38 3.5 43.5 20 39.5 40 Z", odeca, ' stroke="rgba(0,0,0,0.18)" stroke-width="0.6"');

    /* ramena i odeća */
    if (ima("potkosulja")) {
      s += oblik("M5 48 C5 38 13 35.5 24 35.5 C35 35.5 43 38 43 48 Z", koza) +
        oblik("M14.5 48 L17 37 Q24 43.5 31 37 L33.5 48 Z", "#fbfbf8", ' stroke="#d5d5cf" stroke-width="0.5"');
    } else {
      s += oblik("M5 48 C5 38 13 35.5 24 35.5 C35 35.5 43 38 43 48 Z", odeca);
    }
    if (ima("trenerka")) {
      s += linija("M9.5 40.5 L14 37.6 M11.5 42 L16 38.6", "#fff", 1.1) + linija("M38.5 40.5 L34 37.6 M36.5 42 L32 38.6", "#fff", 1.1) +
        linija("M24 37 L24 48", "#fff", 0.8);
    }
    if (ima("kravata") || ima("leptir")) s += oblik("M18 36.3 L24 40.5 L30 36.3 L27.2 35.2 L24 37.4 L20.8 35.2 Z", "#fbfbf8");
    if (ima("kravata")) s += oblik("M22.6 38.6 L25.4 38.6 L26.6 48 L21.4 48 Z", CRVENO);
    if (ima("leptir")) s += oblik("M24 39 L19.2 36.4 L19.2 41.6 Z M24 39 L28.8 36.4 L28.8 41.6 Z", TAMNO) + krug(24, 39, 1, TAMNO);
    if (ima("ogrlica")) {
      s += '<path d="M17.5 37.5 Q24 44.5 30.5 37.5" fill="none" stroke="#fdfdfb" stroke-width="1.7" stroke-dasharray="0.1 2.5" stroke-linecap="round"/>';
    }
    if (ima("lanac")) s += linija("M18 37.4 Q24 45 30 37.4", ZLATO, 1.5) + krug(24, 42.2, 1.6, ZLATO);

    /* vrat, uši, glava */
    s += '<rect x="20.5" y="30" width="7" height="7.5" fill="' + koza + '"/>' +
      oblik("M20.5 34 Q24 36.6 27.5 34 L27.5 33 Q24 35.4 20.5 33 Z", "rgba(0,0,0,0.12)");
    s += krug(14.3, 23, 2.2, koza) + krug(33.7, 23, 2.2, koza);
    s += '<ellipse cx="24" cy="22.5" rx="9.8" ry="11.3" fill="' + koza + '"/>';

    /* brada (ispod crta lica) */
    var bojaBrade = c.bojaBrade ? (KOSA[c.bojaBrade] || kosa) : kosa;
    if (c.brada === "puna") s += oblik("M14.3 23 C14 33 19 37 24 37 C29 37 34 33 33.7 23 C32 27 29 28.5 24 28.5 C19 28.5 16 27 14.3 23 Z", bojaBrade);
    if (c.brada === "duga") s += oblik("M14.3 23 C12.6 36 19 45.5 24 45.5 C29 45.5 35.4 36 33.7 23 C32 27 29 28.5 24 28.5 C19 28.5 16 27 14.3 23 Z", bojaBrade);
    if (c.brada === "neobrijan") s += oblik("M14.3 23 C14 33 19 34.6 24 34.6 C29 34.6 34 33 33.7 23 C32 27 29 28 24 28 C19 28 16 27 14.3 23 Z", "#2a2422", ' opacity="0.22"');
    if (c.brada === "vratna") s += oblik("M15.6 29 C16.5 37.5 21 39 24 39 C27 39 31.5 37.5 32.4 29 C29 34.4 19 34.4 15.6 29 Z", bojaBrade);
    if (c.brada === "kozja") s += oblik("M21.4 31.4 L26.6 31.4 L24 38 Z", bojaBrade);

    /* obrazi, nos */
    if (ima("rumenilo")) s += krug(17.6, 26.4, 2.1, "#e9788a", ' opacity="0.5"') + krug(30.4, 26.4, 2.1, "#e9788a", ' opacity="0.5"');
    if (ima("nos")) s += krug(24, 25.2, 2, "#d9705c");
    else s += linija("M24 22.6 Q25.7 25.4 23.6 26.1", "rgba(120,70,40,0.75)", 0.9);

    /* oči i obrve */
    var obrva = c.bojaKose === "plava" || c.bojaKose === "seda" || c.bojaKose === "bela" ? "#7d6a55" : "#3a2c25";
    if (c.naocare !== "suncane") {
      if (c.oci === "srecne") {
        s += linija("M18.3 22.5 Q20 20.4 21.7 22.5 M26.3 22.5 Q28 20.4 29.7 22.5", TAMNO, 1.1);
      } else {
        s += krug(20, 22, 1.35, TAMNO) + krug(28, 22, 1.35, TAMNO);
        if (c.oci === "umorne") s += linija("M18.1 24.4 Q20 25.6 21.9 24.4 M26.1 24.4 Q28 25.6 29.9 24.4", "rgba(110,80,70,0.8)", 0.75);
        if (c.oci === "sminka") s += linija("M18.6 21.5 L15.9 20.3 M29.4 21.5 L32.1 20.3", TAMNO, 0.95);
      }
      if (c.oci === "ljute") s += linija("M17.8 18.4 L22 20.1 M30.2 18.4 L26 20.1", obrva, 1.3);
      else s += linija("M18.2 19.4 L21.6 19 M26.4 19 L29.8 19.4", obrva, 0.9);
    }

    /* usta */
    var u = c.usta || "osmeh";
    if (u === "osmeh") s += linija("M20.5 29.6 Q24 32.6 27.5 29.6", USNE, 1.1);
    if (u === "smesak") s += linija("M21 30.3 Q25 31.6 27.9 29.2", USNE, 1.1);
    if (u === "ravna") s += linija("M21 30.4 L27 30.4", USNE, 1.1);
    if (u === "mrgud") s += linija("M20.8 31.2 Q24 28.9 27.2 31.2", USNE, 1.1);
    if (u === "otvorena") s += '<ellipse cx="24" cy="30.8" rx="2.3" ry="1.8" fill="' + USNE + '"/>';
    if (u === "zubi") s += oblik("M19.6 29 Q24 34.8 28.4 29 Z", "#fff", ' stroke="' + USNE + '" stroke-width="0.7"');
    if (u === "skupljena") s += '<ellipse cx="24" cy="30.6" rx="1.4" ry="1" fill="#b5524a"/>';
    if (u === "ocnjaci") {
      s += oblik("M19.8 29.4 Q24 33.4 28.2 29.4 Z", "#5a0f14") +
        oblik("M20.8 29.6 L21.8 32.6 L22.8 29.8 Z", "#fff") + oblik("M25.2 29.8 L26.2 32.6 L27.2 29.6 Z", "#fff");
    }

    /* brkovi */
    if (c.brkovi === "obicni") s += oblik("M18.5 28 Q21.5 25.6 24 27.3 Q26.5 25.6 29.5 28 Q26.5 29.4 24 28.3 Q21.5 29.4 18.5 28 Z", bojaBrade);
    if (c.brkovi === "veliki") s += oblik("M15.2 28.8 Q20.5 24.4 24 27.2 Q27.5 24.4 32.8 28.8 Q27.5 31 24 28.5 Q20.5 31 15.2 28.8 Z", bojaBrade);
    if (c.brkovi === "tanki") s += linija("M18.2 27.8 Q21 26.6 24 27.7 Q27 26.6 29.8 27.8", bojaBrade, 1);
    if (c.brkovi === "dugi") s += linija("M18.2 27.8 Q21 26.6 24 27.7 Q27 26.6 29.8 27.8 M18.2 27.8 L17.2 34 M29.8 27.8 L30.8 34", bojaBrade, 1.1);

    /* kosa spreda */
    var K = c.kosa;
    if (K === "kratka" || K === "duga" || K === "pundja") s += oblik("M14.2 21 C12.6 10.5 19 7.6 24 7.6 C29 7.6 35.4 10.5 33.8 21 C32.6 15.5 29.5 13.2 24 13.2 C18.5 13.2 15.4 15.5 14.2 21 Z", kosa);
    if (K === "pundja") s += krug(24, 5.4, 4.2, kosa);
    if (K === "razdeljak") s += oblik("M14.2 21.5 C12.8 10.5 19.5 7.2 24 9 C28.5 7.2 35.2 10.5 33.8 21.5 C33 15.5 29.5 12.5 24 14.2 C18.5 12.5 15 15.5 14.2 21.5 Z", kosa);
    if (K === "zalizana") s += oblik("M14.2 20 C12.5 9 21 5.8 26 6.8 C32 7.8 35.5 12 33.8 20 C32 14 28 12 22 12.5 C18 13 15.5 15 14.2 20 Z", kosa);
    if (K === "siske") s += oblik("M14.2 18.6 C13.4 9.8 19 7.6 24 7.6 C29 7.6 34.6 9.8 33.8 18.6 Z", kosa);
    if (K === "visoka") s += oblik("M14.2 20 C13 12 18 9 24 9 C30 9 35 12 33.8 20 C32 15 28 13.5 24 13.5 C20 13.5 16 15 14.2 20 Z", kosa);
    if (K === "kovrdzava") {
      [[16, 14, 3.7], [20, 10.4, 3.9], [24, 9.4, 4.1], [28, 10.4, 3.9], [32, 14, 3.7], [14.4, 18.6, 3], [33.6, 18.6, 3]].forEach(function (t) {
        s += krug(t[0], t[1], t[2], kosa);
      });
    }
    if (K === "rascupana") s += oblik("M13 20.5 L10.5 13 L15 14 L13.5 6.5 L19 10 L20 3.5 L24 9 L28 3.5 L29 10 L34.5 6.5 L33 14 L37.5 13 L35 20.5 C33 15 29 13 24 13 C19 13 15 15 13 20.5 Z", kosa);
    if (K === "bokovi") s += krug(13.9, 19.4, 3.7, kosa) + krug(34.1, 19.4, 3.7, kosa) + krug(13.4, 23.6, 2.6, kosa) + krug(34.6, 23.6, 2.6, kosa);
    if (K === "perika") s += krug(18, 10, 4.6, kosa) + krug(24, 7.8, 5.1, kosa) + krug(30, 10, 4.6, kosa);

    /* kape spreda */
    var kp = c.kapa;
    if (kp === "kruna") {
      s += oblik("M14 13.6 L13.4 3.8 L19 9 L24 2.2 L29 9 L34.6 3.8 L34 13.6 Z", ZLATO, ' stroke="#b8922a" stroke-width="0.6"') +
        krug(24, 10, 1.3, CRVENO) + krug(18.6, 11, 0.95, "#2f6fb5") + krug(29.4, 11, 0.95, "#2f6fb5");
    }
    if (kp === "tijara") s += oblik("M16 11.8 L18 6.8 L21 10 L24 4.6 L27 10 L30 6.8 L32 11.8 Z", ZLATO, ' stroke="#b8922a" stroke-width="0.5"') + krug(24, 8.6, 1, "#58a6d6");
    if (kp === "lovor") {
      [[13.6, 17.4, -72], [15, 13.2, -52], [18, 10, -32], [21.8, 8.4, -12], [34.4, 17.4, 72], [33, 13.2, 52], [30, 10, 32], [26.2, 8.4, 12]].forEach(function (t) {
        s += '<ellipse cx="' + t[0] + '" cy="' + t[1] + '" rx="2.8" ry="1.25" fill="#4f8a3c" transform="rotate(' + t[2] + " " + t[0] + " " + t[1] + ')"/>';
      });
    }
    if (kp === "dvorogi") {
      s += oblik("M4.5 14.5 C10 3 20 0.8 24 0.8 C28 0.8 38 3 43.5 14.5 C36 11.2 30 10.6 24 10.6 C18 10.6 12 11.2 4.5 14.5 Z", TAMNO) +
        linija("M7.5 12.6 C14 9.6 34 9.6 40.5 12.6", ZLATO, 0.9) + krug(24, 5.8, 2, CRVENO) + krug(24, 5.8, 1.2, "#fff") + krug(24, 5.8, 0.55, "#2f5aa8");
    }
    if (kp === "fes") s += oblik("M17 13.2 L18.6 4.4 L29.4 4.4 L31 13.2 C27 11.6 21 11.6 17 13.2 Z", CRVENO) + linija("M24 4.4 L31.4 6 L31.8 11.4", TAMNO, 0.85);
    if (kp === "turban") {
      s += oblik("M18 7 C20 2.6 28 2.6 30 7 Z", CRVENO) +
        oblik("M12.8 15.6 C11.6 7 18 4.6 24 4.6 C30 4.6 36.4 7 35.2 15.6 C31 12.8 17 12.8 12.8 15.6 Z", "#f4f0e6", ' stroke="#c9c2b0" stroke-width="0.5"') +
        linija("M15 9.4 C21 11.8 30 10.4 34 7.6 M13.6 12.6 C20 13.4 29 9.4 31.6 6", "#c9c2b0", 0.7);
    }
    if (kp === "subara") {
      s += oblik("M12.8 16 C10.6 0.6 37.4 0.6 35.2 16 C30 13.2 18 13.2 12.8 16 Z", "#3a2e28") +
        linija("M16 8 L17 11 M20 5.4 L20.6 8.6 M24 4.6 L24 8 M28 5.4 L27.4 8.6 M32 8 L31 11 M18 12 L18.6 10 M30 12 L29.4 10", "#5a4a40", 0.8);
    }
    if (kp === "nemes") s += oblik("M13.4 15.4 C17 11.6 31 11.6 34.6 15.4 L34.2 12 C31 8.2 17 8.2 13.8 12 Z", ZLATO) + krug(24, 9.6, 1.5, "#c9982a");
    if (kp === "marama") {
      s += oblik("M13.2 19.4 C13 8.8 19 6.3 24 6.3 C29 6.3 35 8.8 34.8 19.4 C31 14.6 17 14.6 13.2 19.4 Z", bojaKape) +
        krug(18.6, 10.6, 0.8, "#fff") + krug(24, 8.8, 0.8, "#fff") + krug(29.4, 10.6, 0.8, "#fff") + krug(21.2, 12.6, 0.7, "#fff") + krug(26.8, 12.6, 0.7, "#fff") +
        oblik("M21.4 34.4 L24 36 L26.6 34.4 L27.8 39.4 L24 37.6 L20.2 39.4 Z", bojaKape, ' stroke="rgba(0,0,0,0.2)" stroke-width="0.5"');
    }
    if (kp === "kacket") s += oblik("M13.6 16 C12.4 4.6 35.6 4.6 34.4 16 Z", bojaKape) + oblik("M13 14.8 L39 14.8 Q42.4 17.6 38 17.9 L13.6 17.3 Z", "rgba(0,0,0,0.55)");
    if (kp === "sapka") {
      s += oblik("M12.4 14 C13 4.6 35 4.6 35.6 14 Z", "#2a3550") + '<rect x="12.8" y="12" width="22.4" height="2.8" fill="#161d30"/>' +
        oblik("M14 14.8 Q24 20 34 14.8 Q24 16.6 14 14.8 Z", "#0e0f12") + krug(24, 9.2, 1.7, ZLATO);
    }
    if (kp === "kapuljaca") {
      s += oblik("M12.4 24.5 C9.6 6.4 38.4 6.4 35.6 24.5 C35.2 13.6 29 10.4 24 10.4 C19 10.4 12.8 13.6 12.4 24.5 Z", odeca, ' stroke="rgba(0,0,0,0.18)" stroke-width="0.6"') +
        linija("M21 37.5 L20.4 43 M27 37.5 L27.6 43", "#fff", 0.8);
    }
    if (kp === "kamilavka") s += oblik("M14.4 14.2 L15 7.4 C19 5.2 29 5.2 33 7.4 L33.6 14.2 C29 12.2 19 12.2 14.4 14.2 Z", "#1c1c1c") + '<ellipse cx="24" cy="7" rx="8.4" ry="2.3" fill="' + CRVENO + '"/>';
    if (kp === "kapa") s += oblik("M13.4 15.4 C11.6 2.6 36.4 2.6 34.6 15.4 C30 12.6 18 12.6 13.4 15.4 Z", bojaKape);
    if (kp === "krzneni") {
      s += oblik("M14 13 C15 3.6 33 3.6 34 13 Z", "#7a3b1e") + oblik("M22.4 5 L24 0.6 L25.6 5 Z", CRVENO) +
        '<rect x="12.2" y="11.2" width="23.6" height="5" rx="2.5" fill="#d8c7a8"/>' +
        linija("M16 12.4 L16.6 15 M20 12 L20.4 15.2 M24 12 L24 15.4 M28 12 L27.6 15.2 M32 12.4 L31.4 15", "#b9a585", 0.7);
    }
    if (kp === "beretka") s += oblik("M10.8 13.6 C8.6 3.6 30 1 36.2 9 C38.2 12 35 14.8 33 13.6 C28 11.6 18 11.8 13.4 14.6 C12.4 15.2 11.1 14.8 10.8 13.6 Z", bojaKape) + krug(27, 3.6, 1.2, bojaKape);
    if (kp === "slem") {
      s += oblik("M15 9.4 C17 -1.6 31 -1.6 33 9.4 C30 4.6 18 4.6 15 9.4 Z", CRVENO) +
        oblik("M13.2 17.4 C11.6 4.8 36.4 4.8 34.8 17.4 C31 14 17 14 13.2 17.4 Z", "#d9b24a", ' stroke="#a9852a" stroke-width="0.6"') +
        linija("M24 6.6 L24 14.6", "#a9852a", 0.8);
    }
    if (kp === "carobnjak") {
      s += oblik("M15.5 13.4 L25 -3 L32.5 13.4 Z", bojaKape) +
        '<ellipse cx="24" cy="13.8" rx="14.5" ry="3.3" fill="' + bojaKape + '" stroke="rgba(0,0,0,0.35)" stroke-width="0.6"/>' +
        oblik("M23.4 4.6 L24.1 6.4 L26 6.5 L24.5 7.7 L25 9.6 L23.4 8.5 L21.8 9.6 L22.3 7.7 L20.8 6.5 L22.7 6.4 Z", ZLATO) +
        krug(28, 11, 0.8, ZLATO) + krug(19.4, 11.4, 0.7, ZLATO);
    }
    if (kp === "rogovi") {
      s += oblik("M15.5 13.5 C11 11 10.5 5 13 1.5 C13.6 6 16 9 19.5 10.6 Z", "#3a1d1d") +
        oblik("M32.5 13.5 C37 11 37.5 5 35 1.5 C34.4 6 32 9 28.5 10.6 Z", "#3a1d1d");
    }
    if (kp === "cilindar") {
      s += '<rect x="16" y="-2" width="16" height="14.5" fill="#15161a"/>' + '<rect x="16" y="8.6" width="16" height="2.6" fill="' + CRVENO + '"/>' +
        '<ellipse cx="24" cy="12.6" rx="13.5" ry="2.6" fill="#15161a"/>';
    }
    if (kp === "folija") {
      s += oblik("M12.6 16 L24 0.4 L35.4 16 C30 13.2 18 13.2 12.6 16 Z", "#d5dce2", ' stroke="#98a4ad" stroke-width="0.6"') +
        linija("M24 0.4 L20.6 13.8 M24 0.4 L28.4 14 M17.4 9.4 L22 10.6", "#98a4ad", 0.6);
    }

    /* naočare */
    if (c.naocare === "obicne") {
      s += '<circle cx="20" cy="22" r="3.2" fill="rgba(255,255,255,0.28)" stroke="' + TAMNO + '" stroke-width="0.95"/>' +
        '<circle cx="28" cy="22" r="3.2" fill="rgba(255,255,255,0.28)" stroke="' + TAMNO + '" stroke-width="0.95"/>' +
        linija("M23.2 22 L24.8 22 M16.8 21.8 L14.4 21.2 M31.2 21.8 L33.6 21.2", TAMNO, 0.95);
    }
    if (c.naocare === "cviker") {
      s += '<circle cx="20.2" cy="22" r="2.5" fill="rgba(255,255,255,0.3)" stroke="' + TAMNO + '" stroke-width="0.8"/>' +
        '<circle cx="27.8" cy="22" r="2.5" fill="rgba(255,255,255,0.3)" stroke="' + TAMNO + '" stroke-width="0.8"/>' + linija("M22.7 21.6 Q24 20.6 25.3 21.6", TAMNO, 0.8);
    }
    if (c.naocare === "suncane") {
      s += '<rect x="16.2" y="19.6" width="6.9" height="4.9" rx="1.9" fill="#15171b"/><rect x="24.9" y="19.6" width="6.9" height="4.9" rx="1.9" fill="#15171b"/>' +
        linija("M23.1 21.2 L24.9 21.2 M16.2 21 L14.3 20.6 M31.8 21 L33.7 20.6", "#15171b", 1) +
        linija("M17.6 21 L19.4 20.6 M26.3 21 L28.1 20.6", "rgba(255,255,255,0.5)", 0.6);
    }
    if (kp === "slusalice") {
      s += linija("M12.6 22 C11.4 4.6 36.6 4.6 35.4 22", TAMNO, 2.3) +
        '<rect x="10.2" y="18.8" width="4.8" height="8.6" rx="2.2" fill="' + TAMNO + '"/><rect x="33" y="18.8" width="4.8" height="8.6" rx="2.2" fill="' + TAMNO + '"/>' +
        linija("M12.6 27.4 Q12.8 33.4 19.6 32.8", TAMNO, 1) + krug(20.4, 32.7, 1.3, TAMNO);
    }
    if (ima("kragna")) {
      s += oblik("M9 40 L12 26 L20 36 Z", "#15161a") + oblik("M39 40 L36 26 L28 36 Z", "#15161a") +
        oblik("M11.4 38 L13 29.4 L18 35.6 Z", CRVENO) + oblik("M36.6 38 L35 29.4 L30 35.6 Z", CRVENO);
    }
    if (ima("olovka")) s += linija("M32.6 12.6 L36.4 22.6", "#e7b93a", 1.8) + linija("M36.4 22.6 L36.9 24", TAMNO, 1.2);
    return s;
  }

  /*
    Vraća <svg> element sa karikaturom. "opis" je iz PODACI.crtezi, "nijansa" je
    boja pozadine (0-359). Ako opisa nema, vraća null i igra crta inicijale.
  */
  window.CRTEZ = function (opis, nijansa) {
    if (!opis) return null;
    var id = "crtez-isecak-" + (++brojac);
    var svg = document.createElementNS(NS, "svg");
    svg.setAttribute("viewBox", "0 0 48 48");
    svg.setAttribute("class", "crtez");
    svg.setAttribute("aria-hidden", "true");
    svg.setAttribute("focusable", "false");
    svg.innerHTML =
      '<defs><clipPath id="' + id + '"><circle cx="24" cy="24" r="24"/></clipPath></defs>' +
      '<circle cx="24" cy="24" r="24" fill="hsl(' + (nijansa || 0) + ',92%,62%)"/>' +
      '<g clip-path="url(#' + id + ')">' + (opis.tip ? posebni(opis.tip) : lice(opis)) + "</g>";
    return svg;
  };
})();
