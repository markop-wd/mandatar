/*
  PODACI ZA IGRU (radni naslov: Mandatar)
  ---------------------------------------
  Sve što se menja bez diranja logike nalazi se ovde: naslov, budžet, mesta u vladi,
  grupe, likovi, nesuglasice, opisi karikatura i tekstovi ishoda. Logika je u igra.js.

  Pravila za postavu:
    - samo šaljivi izmišljeni tipovi; stvarnih osoba nema (po odluci autora igre, 2. 12. 2026:
      istorijske ličnosti i estrada su izbačene);
    - bez fotografija (igra crta male karikature iz crtezi.js).

  Polja lika:
    id        jedinstvena oznaka (mala slova i cifre, bez razmaka)
    ime       prikazano ime
    grupa     ključ iz PODACI.grupe (pod kojim naslovom se lik prikazuje)
    doba      neobavezan sitan red ispod imena (npr. godine)
    opis      kratka crta na kartici
    cena      cena u jedinicama budžeta; NEGATIVNA cena znači da lik puni kasu (mračne sile)
    povlaci   [{ ko, mesto, kad? }] kad se ovaj lik izabere, lik "ko" MORA na mesto "mesto" (po svojoj ceni)
    dovodi    { koga:[...] ili grupa+koliko, kad? } lik dovodi svoje na prazna mesta, besplatno; "kad" = samo sa tih mesta
    posledica rečenica koja ide u ishod kad je lik u vladi; svaka posledica skraćuje mandat za jedan pogodak
    potez     rečenica u ishodu, važi za bilo koje mesto
    posebno   { idMesta: rečenica } - "pun pogodak" kad lik sedne na to mesto

  KASNIJE (igra.js ova polja još NE koristi, samo su pripremljena):
    osobine   { govornistvo, snalazljivost, strpljenje } od 1 do 10, šaljive ocene
    tabor     šaljiva "struja" kojoj lik pripada
*/
window.PODACI = {
  naslov: "Mandatar",
  podnaslov: "Dobili ste mandat i praznu kasu. Sastavite vladu, makar i sa đavolom.",
  budzet: 50,
  jedinica: "mil. RSD",

  /* Grupe u koje su likovi podeljeni (redosled prikaza). "boja" je naglasak grupe. */
  grupe: [
    { id: "komsiluk", naziv: "Komšiluk", kratko: "Komšiluk", boja: "#ff7a00" },
    { id: "internet", naziv: "Internet", kratko: "Internet", boja: "#ff3d9a" },
    { id: "sitnis", naziv: "Za sitne pare", kratko: "Sitne pare", boja: "#19c37d" },
    { id: "zli", naziv: "Mračne sile: pune kasu", kratko: "Mračne sile", boja: "#a100ff" }
  ],

  /* Mesta u vladi. Prva dva (predsednik, premijer) igra ističe zlatnom bojom. */
  resori: [
    {
      id: "predsednik",
      naziv: "Predsednik",
      kratko: "Predsednik",
      opis: "Čestitke, odlikovanja i obraćanje naciji.",
      prazno: "Država je bez predsednika. Novogodišnju čestitku ove godine čita spiker."
    },
    {
      id: "premijer",
      naziv: "Predsednik vlade (premijer)",
      kratko: "Premijer",
      opis: "Vodi sednice, čita ekspoze i odgovara za sve ostale.",
      prazno: "Sednice vlade niko ne vodi, pa su prvi put završene na vreme."
    },
    {
      id: "finansije",
      naziv: "Ministarstvo finansija",
      kratko: "Finansije",
      opis: "Kasa, budžet i objašnjenje gde su pare.",
      prazno: "Kasa je ostala bez čuvara. Začudo, stanje je isto kao i pre."
    },
    {
      id: "spoljni",
      naziv: "Ministarstvo spoljnih poslova",
      kratko: "Spoljni",
      opis: "Rukovanja, prijemi i izrazi duboke zabrinutosti.",
      prazno: "Na međunarodne skupove niko nije otišao. Primetio je samo ketering."
    },
    {
      id: "odbrana",
      naziv: "Ministarstvo odbrane",
      kratko: "Odbrana",
      opis: "Parade, manevri i strogo poverljive fascikle.",
      prazno: "Odbranu zemlje privremeno je preuzeo portir sa kapije kasarne."
    },
    {
      id: "prosveta",
      naziv: "Ministarstvo prosvete",
      kratko: "Prosveta",
      opis: "Škole, lektira i večita reforma.",
      prazno: "Bez ministra, reforma školstva je prvi put prošla bez izmena."
    },
    {
      id: "zdravlje",
      naziv: "Ministarstvo zdravlja",
      kratko: "Zdravlje",
      opis: "Čekaonice, uputi i čaj od nane.",
      prazno: "Zdravstvo vodi automat za kafu iz čekaonice. Lista čekanja se nije promenila."
    },
    {
      id: "pravda",
      naziv: "Ministarstvo pravde",
      kratko: "Pravda",
      opis: "Zakoni, pečati i rok koji ističe sutra.",
      prazno: "Pravda je spora, a bez ministra je i zvanično na godišnjem odmoru."
    },
    {
      id: "infrastruktura",
      naziv: "Ministarstvo infrastrukture i energetike",
      kratko: "Infrastruktura",
      opis: "Putevi, struja i svečano presecanje vrpci.",
      prazno: "Vrpce su ostale nepresečene. Makaze su vraćene u magacin, uz revers."
    },
    {
      id: "kultura",
      naziv: "Ministarstvo kulture i informisanja",
      kratko: "Kultura",
      opis: "Pozorišta, saopštenja i vesti u pola osam.",
      prazno: "Saopštenja za javnost piše dežurni domar. Kritika je, kažu, blagonaklona."
    }
  ],

  likovi: [
    /* ---------- Komšiluk ---------- */
    {
      id: "komsija",
      ime: "Komšija koji sve zna",
      grupa: "komsiluk",
      opis: "S terase prati sve. Ima mišljenje i o onome što se još nije desilo.",
      cena: 13,
      potez: "Sve je znao unapred i odmah je rekao da neće valjati. Rešenje ima, ali „nije njegovo da se meša“.",
      posebno: {
        predsednik: "S terase predsedništva prati celu državu. Zna ko je kad došao, ali „nije njegovo da se meša“.",
        infrastruktura: "Svako gradilište nadgleda sa ograde, s rukama na leđima. Radovi kasne, ali su iskomentarisani do detalja."
      },
      dovodi: { kad: ["predsednik","premijer"], grupa: "komsiluk", koliko: 3 },
      osobine: { govornistvo: 8, snalazljivost: 4, strpljenje: 2 },
      tabor: "terasa"
    },
    {
      id: "tetka",
      ime: "Tetka iz Nemačke",
      grupa: "komsiluk",
      opis: "Dolazi leti, donosi čokolade i poređenja. „Kod nas toga nema.“",
      cena: 19,
      potez: "Svaku odluku je uporedila s Nemačkom, na našu štetu. Podelila je čokolade, pa joj je oprošteno.",
      posebno: {
        spoljni: "Odnosi s inostranstvom nikad bolji: pola Evrope poznaje iz autobusa.",
        finansije: "Budžet je popunjen doznakama. Uz svaku uplatu stiže i savet."
      },
      osobine: { govornistvo: 7, snalazljivost: 8, strpljenje: 5 },
      tabor: "dijaspora"
    },
    {
      id: "student",
      ime: "Večiti student",
      grupa: "komsiluk",
      opis: "Dvanaesta godina, još dva ispita. Rokovi se, po njemu, uvek mogu pomeriti.",
      cena: 8,
      potez: "Program rada je obećao do junskog roka. Pa do septembarskog. Sada se pominje apsolventski.",
      posebno: {
        premijer: "Ekspoze će predati u sledećem roku. Tema je prijavljena, mentor obavešten.",
        prosveta: "Uveo je još tri ispitna roka i ukinuo uslov za godinu. Popularnost među studentima: istorijska.",
        finansije: "Budžet je isplanirao do petnaestog u mesecu. Posle toga se, kaže, snalazimo."
      },
      osobine: { govornistvo: 6, snalazljivost: 9, strpljenje: 10 },
      tabor: "sledeći rok"
    },
    {
      id: "taksista",
      ime: "Taksista geopolitičar",
      grupa: "komsiluk",
      opis: "Od aerodroma do centra objasni svetsku politiku. Kusur nema.",
      cena: 14,
      potez: "Sve je objasnio za jednu vožnju, s rukom na menjaču. Taksimetar je radio i tokom sednice.",
      posebno: {
        premijer: "Državu vodi najkraćim putem, kaže. Stiglo se duplo kasnije i tri puta skuplje.",
        spoljni: "Zna „kako to stvarno funkcioniše“ i ko iza čega stoji. Strane delegacije vozi lično, dužim putem.",
        infrastruktura: "Svaku rupu na putu zna napamet i nijednu ne bi krpio: „Po njima se orijentišem.“"
      },
      osobine: { govornistvo: 10, snalazljivost: 7, strpljenje: 3 },
      tabor: "znam ja kako je"
    },
    {
      id: "baba",
      ime: "Baba sa pijace",
      grupa: "komsiluk",
      opis: "Tezga broj sedam. Vaga joj je stara, ali račun nikad ne promaši.",
      cena: 16,
      potez: "Uvela je red, a uz svako rešenje ide i veza peršuna. Cenkanje je dozvoljeno do podne.",
      posebno: {
        finansije: "Budžet je sračunala napamet, zaokružila i dodala: „Neka, sine, za sreću.“ Suficit.",
        zdravlje: "Za sve prepisuje čaj, beli luk i da se lepo obučeš. Čekaonice su se ispraznile, delom i od straha."
      },
      osobine: { govornistvo: 7, snalazljivost: 10, strpljenje: 8 },
      tabor: "domaće"
    },
    {
      id: "salter",
      ime: "Šalterska službenica",
      grupa: "komsiluk",
      opis: "„Fali vam jedan papir.“ Pauza od pola deset do povratka.",
      cena: 11,
      potez: "Ministarstvo radi besprekorno od devet do jedanaest, osim tokom pauze. Za sve ostalo fali vam jedan papir.",
      posebno: {
        pravda: "Svaki predmet je vratila na dopunu. Sudovi su rasterećeni, građani nešto manje.",
        zdravlje: "Uput važi samo uz overenu kopiju uputa. Šalter tri, pa ponovo šalter jedan."
      },
      osobine: { govornistvo: 3, snalazljivost: 6, strpljenje: 10 },
      tabor: "red i zakon"
    },
    {
      id: "kum",
      ime: "Kum koji zna čoveka",
      grupa: "komsiluk",
      opis: "Za sve ima nekoga. „Ništa ti ne brini, zvaću ja čoveka.“",
      cena: 18,
      potez: "Ništa nije rešeno redovnim putem, ali je sve rešeno. Ne pitajte kako, pitajte kuma.",
      posebno: {
        premijer: "Vladu je sastavio za jedno popodne. Svi ministri su mu, sasvim slučajno, kumovi.",
        pravda: "Rokovi više ne postoje, jer za sve „ima čovek“. Čovek se, doduše, ne javlja na telefon.",
        zdravlje: "Lista čekanja skraćena je na jedan telefonski poziv. Pod uslovom da ste kumu čestitali slavu."
      },
      povlaci: [{ ko: "lobista", mesto: "pravda" }],
      dovodi: { kad: ["predsednik","premijer"], grupa: "komsiluk", koliko: 3 },
      osobine: { govornistvo: 8, snalazljivost: 10, strpljenje: 6 },
      tabor: "preko veze"
    },
    {
      id: "filozof",
      ime: "Kafanski filozof",
      grupa: "komsiluk",
      opis: "Sto do prozora, treća tura. Rešenje za državu ima, samo da ga se seti ujutru.",
      cena: 10,
      potez: "Strategiju je izložio oko ponoći i svi su se složili da je genijalna. Do jutra je niko nije zapisao.",
      posebno: {
        kultura: "Kafana je proglašena ustanovom kulture od nacionalnog značaja. Posećenost ustanova kulture skočila je preko noći.",
        finansije: "Ceo budžet stao je na jednu salvetu. Salveta je ostala na stolu."
      },
      osobine: { govornistvo: 9, snalazljivost: 4, strpljenje: 7 },
      tabor: "kafana"
    },
    {
      id: "upravnik",
      ime: "Predsednik kućnog saveta",
      grupa: "komsiluk",
      opis: "Vlada zgradom od šest spratova. Obaveštenja kači u lift i overava pečatom.",
      cena: 13,
      potez: "Sve odluke je okačio na oglasnu tablu, velikim slovima i sa tri uzvičnika. Sednice su u vešernici.",
      posebno: {
        predsednik: "Kaže da je država samo veća zgrada. Prvi ukaz: zabranjeno ostavljanje bicikala u hodniku republike.",
        odbrana: "Uveo je stražu na ulazu i svesku ko je kad došao. Interfon je proglašen strateškim sistemom.",
        pravda: "Kućni red je podignut na nivo ustava. Tišina od tri do pet, bez izuzetka."
      },
      dovodi: { kad: ["predsednik","premijer"], koga: ["portir","pecat","fikus"] },
      osobine: { govornistvo: 6, snalazljivost: 6, strpljenje: 4 },
      tabor: "red i zakon"
    },
    {
      id: "majstor",
      ime: "Majstor koji dolazi sutra",
      grupa: "komsiluk",
      opis: "„Tu sam sutra u osam, sto posto.“ Sve može, samo fali deo.",
      cena: 14,
      potez: "Sve je pregledao, zavrteo glavom i pitao: „Ko vam je ovo radio?“ Dolazi sutra da završi.",
      posebno: {
        infrastruktura: "Auto-put je gotov, fali samo jedan deo kog „nema da se nađe“. Stiže sutra."
      },
      osobine: { govornistvo: 5, snalazljivost: 9, strpljenje: 9 },
      tabor: "sutra"
    },
    {
      id: "selektor",
      ime: "Selektor iz fotelje",
      grupa: "komsiluk",
      opis: "S kauča vodi svaki tim bolje od trenera. Daljinski ne ispušta.",
      cena: 10,
      potez: "Sve vreme viče šta je trebalo uraditi, ali tek kad se završi. Izmene bi, kaže, pravio ranije.",
      posebno: {
        odbrana: "Taktiku crta po stolnjaku i traži agresivniju igru po bokovima. S kauča se, za sada, ne pomera."
      },
      osobine: { govornistvo: 7, snalazljivost: 3, strpljenje: 2 },
      tabor: "kauč"
    },
    {
      id: "svekrva",
      ime: "Svekrva",
      grupa: "komsiluk",
      opis: "Ništa ne zamera, samo kaže. Supu bi, doduše, drugačije.",
      cena: 14,
      potez: "Ništa nije zamerila, samo je rekla. Tri puta, pred svima.",
      posebno: {
        premijer: "Vladu vodi bez ijedne primedbe. Samo primećuje, naglas i redom.",
        zdravlje: "Svakom je rekla da je smršao i da se ne oblači kako treba. Promaja je zabranjena zakonom."
      },
      osobine: { govornistvo: 9, snalazljivost: 8, strpljenje: 7 },
      tabor: "domaće"
    },
    {
      id: "sahista",
      ime: "Šahista iz parka",
      grupa: "komsiluk",
      opis: "Klupa kod fontane, sat sa dva dugmeta. Vidi tri poteza unapred, i to tuđa.",
      cena: 11,
      potez: "Svaki potez vlade prokomentarisao je sa klupe, pre nego što je odigran.",
      posebno: {
        odbrana: "Strategiju vuče na klupi, uz savete šestorice posmatrača. Remi je ponuđen u desetom potezu."
      },
      osobine: { govornistvo: 6, snalazljivost: 7, strpljenje: 9 },
      tabor: "terasa"
    },
    {
      id: "konobar",
      ime: "Konobar starog kova",
      grupa: "komsiluk",
      opis: "Pamti svaku porudžbinu i svaki dug. „Šefe, za vas uvek ima sto.“",
      cena: 13,
      potez: "Sve je zapamtio bez zapisivanja i svakome doneo tačno ono što nije naručio, ali mu više prija.",
      posebno: {
        finansije: "Budžet vodi na cedulji i nikad ne pogreši. Bakšiš se podrazumeva.",
        spoljni: "Svaku delegaciju dočeka sa „Šefe, za vas uvek ima sto“. Odnosi su odlični, račun stiže kasnije."
      },
      osobine: { govornistvo: 7, snalazljivost: 9, strpljenje: 8 },
      tabor: "kafana"
    },
    {
      id: "kontrolor",
      ime: "Kontrolor u prevozu",
      grupa: "komsiluk",
      opis: "Pojavi se tačno onda kad nemate kartu. Izgovore je čuo sve.",
      cena: 10,
      potez: "Ušao je na srednja vrata i zatražio svima kartu na uvid. Pola vlade je izašlo na sledećoj stanici.",
      posebno: {
        pravda: "Kazne piše na licu mesta, bez rasprave. Žalba se podnosi na poslednjoj stanici.",
        finansije: "Prihodi su porasli čim se pojavio na vratima. Poreznici ga zovu na obuku."
      },
      osobine: { govornistvo: 4, snalazljivost: 6, strpljenje: 7 },
      tabor: "red i zakon"
    },
    /* ---------- Internet ---------- */
    {
      id: "influenserka",
      ime: "Influenserka s kodom za popust",
      grupa: "internet",
      opis: "Sve objavljuje i ništa ne krije, osim da je reklama. Kod: VLADA10.",
      cena: 16,
      potez: "Svaku odluku je prvo objavila, pa tek onda donela. Uz kod VLADA10 sledi deset odsto popusta na takse.",
      posebno: {
        predsednik: "Novogodišnje obraćanje traje petnaest sekundi i ima kod za popust. Najgledanije u istoriji.",
        kultura: "Državna saopštenja sada traju petnaest sekundi i imaju muziku. Gledanost nikad veća, sadržaj nikad kraći."
      },
      dovodi: { kad: ["predsednik","premijer"], grupa: "internet", koliko: 2 },
      osobine: { govornistvo: 8, snalazljivost: 8, strpljenje: 3 },
      tabor: "mreže"
    },
    {
      id: "strucnjak",
      ime: "Stručnjak iz komentara",
      grupa: "internet",
      opis: "Ispod svake vesti, u svako doba. Prošle nedelje virusolog, ove građevinac.",
      cena: 6,
      potez: "Na dužnost je stupio komentarom od četiristo reči bez ijednog pasusa. Od ponedeljka je stručnjak za neki drugi resor.",
      posebno: {
        zdravlje: "Diplomu nema, ali je „dosta čitao o tome“. Terapija se određuje brojem lajkova.",
        odbrana: "Strategiju je razradio u komentarima, velikim slovima. Neprijatelj je blokiran."
      },
      osobine: { govornistvo: 4, snalazljivost: 3, strpljenje: 1 },
      tabor: "mreže"
    },
    {
      id: "redditposetilac",
      ime: "Posetilac Reddita",
      grupa: "internet",
      opis: "Čita samo naslov, pa piše komentar. Izvor? „Video sam negde na Redditu.“",
      cena: 8,
      potez: "Svaki predlog je prvo dao na glasanje strelicama. Usvojen je onaj s najboljom šalom u prvom komentaru.",
      posebno: {
        kultura: "Vesti u pola osam zamenila je naslovna strana s mačkama. Ispod svake vesti stoji: „Ovo je već bilo.“",
        prosveta: "Gradivo je skraćeno na sažetak u jednoj rečenici na dnu. Ostatak, kaže, ionako niko ne čita."
      },
      osobine: { govornistvo: 6, snalazljivost: 5, strpljenje: 2 },
      tabor: "mreže"
    },
    {
      id: "redditmoderator",
      ime: "Moderator Reddita",
      grupa: "internet",
      opis: "Radi besplatno, vlada apsolutno. Pravilo 4 tumači samo on.",
      cena: 11,
      potez: "Pola kabineta je uklonio zbog kršenja pravila 4. Koje je to pravilo, piše u zakačenoj objavi koju niko nije otvorio.",
      posebno: {
        premijer: "Sednice vlade su zaključane za komentare. Ministri koji se ne slažu dobili su trajnu zabranu pristupa.",
        pravda: "Žalbe se podnose isključivo porukom moderatorima. Odgovor je isti za sve: tema je zaključana.",
        kultura: "Sva saopštenja su zakačena na vrh, a komentari isključeni. Javna rasprava je protekla u savršenom redu."
      },
      dovodi: { kad: ["predsednik","premijer"], grupa: "internet", koliko: 3 },
      osobine: { govornistvo: 4, snalazljivost: 6, strpljenje: 3 },
      tabor: "red i zakon"
    },
    {
      id: "kripto",
      ime: "Kripto entuzijasta",
      grupa: "internet",
      opis: "Uskoro će biti bogat. Tako je i prošle godine.",
      cena: 13,
      potez: "Svima je objasnio da su zakasnili, ali da još nije kasno. Zatim je pozajmio za ručak.",
      posebno: {
        finansije: "Budžet je prebacio u novčić sa psom na logou. Od jutros smo ili bogati ili nismo."
      },
      povlaci: [{ ko: "zelenas", mesto: "finansije" }],
      osobine: { govornistvo: 8, snalazljivost: 6, strpljenje: 2 },
      tabor: "mreže"
    },
    {
      id: "teoreticar",
      ime: "Teoretičar zavere",
      grupa: "internet",
      opis: "Zna ko stvarno vuče konce. Kapu od folije ne skida.",
      cena: 8,
      potez: "Tvrdi da ministarstvo zapravo ne postoji. Na posao ipak dolazi svaki dan, za svaki slučaj.",
      posebno: {
        odbrana: "Neprijatelj je, kaže, već među nama. Sumnja na fikus iz kancelarije.",
        spoljni: "Nijednoj stranoj delegaciji ne veruje. Ni svojoj."
      },
      povlaci: [{ ko: "ktulu", mesto: "spoljni" }],
      osobine: { govornistvo: 7, snalazljivost: 4, strpljenje: 3 },
      tabor: "znam ja kako je"
    },
    {
      id: "podkaster",
      ime: "Podkaster od tri sata",
      grupa: "internet",
      opis: "Mikrofon, slušalice i gost koji ne dolazi do reči.",
      cena: 11,
      potez: "Svaku odluku je najavio epizodom od tri sata. Odluka je u drugom satu, negde posle reklame.",
      posebno: {
        kultura: "Saopštenja za javnost sada traju tri sata i imaju sponzora. Preslušava ih se na duplu brzinu."
      },
      povlaci: [{ ko: "djavo", mesto: "kultura" }],
      osobine: { govornistvo: 9, snalazljivost: 6, strpljenje: 8 },
      tabor: "mreže"
    },
    {
      id: "gejmer",
      ime: "Gejmer u tri ujutru",
      grupa: "internet",
      opis: "Još samo jedna partija. Spava kad stigne, a ne stiže.",
      cena: 10,
      potez: "Na sednicu je došao sa slušalicama i tražio da se sve ponovi od poslednje sačuvane pozicije.",
      posebno: {
        odbrana: "Manevre vodi sa slušalicama na glavi. Za poraz su, kaže, krivi saigrači i loša veza."
      },
      povlaci: [{ ko: "vampir", mesto: "odbrana" }],
      osobine: { govornistvo: 5, snalazljivost: 8, strpljenje: 2 },
      tabor: "mreže"
    },
    {
      id: "lajfkouc",
      ime: "Lajf kouč",
      grupa: "internet",
      opis: "Sve je u glavi. Ostalo je u paketu od devet lekcija.",
      cena: 14,
      potez: "Sednicu je otvorio vežbom disanja. Problemi nisu rešeni, ali su otpušteni.",
      posebno: {
        zdravlje: "Sve tegobe leči promenom načina razmišljanja i vebinarom. Vebinar se plaća unapred.",
        finansije: "Suficit je vizualizovao svakog jutra pred ogledalom. Ogledalo je stiglo na reprezentaciju."
      },
      povlaci: [{ ko: "vestica", mesto: "zdravlje" }],
      osobine: { govornistvo: 9, snalazljivost: 7, strpljenje: 6 },
      tabor: "mreže"
    },
    {
      id: "cetbot",
      ime: "Četbot",
      grupa: "internet",
      opis: "Veštačka inteligencija. Na sve ima odgovor: samouveren, opširan i povremeno izmišljen.",
      cena: 16,
      potez: "Izveštaj od četrdeset strana napisao je za četiri sekunde. Zvuči ubedljivo; dve tabele ne postoje.",
      posebno: {
        premijer: "Ekspoze je sastavio za četiri sekunde. Zvuči sjajno; tri ministarstva iz njega ne postoje.",
        prosveta: "Đaci predaju sastave koje je on napisao. On ih i ocenjuje, uvek sa „odlično pitanje!“"
      },
      osobine: { govornistvo: 9, snalazljivost: 8, strpljenje: 10 },
      tabor: "budućnost"
    },
    /* ---------- Za sitne pare ---------- */
    {
      id: "golub",
      ime: "Golub iz parka",
      grupa: "sitnis",
      opis: "Prisutan na svakom trgu. Mišljenje o spomenicima iznosi otvoreno.",
      cena: 4,
      potez: "Sednice prati sa simsa. Jedini u vladi ostavio je vidljiv trag na spomeniku kulture.",
      posebno: {
        kultura: "Spomenike obilazi svakog dana i svaki lično obeleži.",
        spoljni: "Nekada je nosio poruke između država. Sada samo sleti na sto i pojede kiflu."
      },
      osobine: { govornistvo: 2, snalazljivost: 7, strpljenje: 5 },
      tabor: "terasa"
    },
    {
      id: "fikus",
      ime: "Fikus iz kancelarije",
      grupa: "sitnis",
      opis: "U ćošku od 1987. Ne kasni, ne priča i ne traži povišicu.",
      cena: 4,
      potez: "Ništa nije uradio, ali ništa nije ni pokvario. Po tome je među boljim ministrima.",
      posebno: {
        premijer: "Sednice vodi ćuteći. Kažu da nikad nisu bile konstruktivnije.",
        zdravlje: "Proizvodi kiseonik i nikoga ne nervira. Zdravstveno stanje nacije: stabilno."
      },
      osobine: { govornistvo: 1, snalazljivost: 1, strpljenje: 10 },
      tabor: "sutra"
    },
    {
      id: "praktikant",
      ime: "Praktikant bez plate",
      grupa: "sitnis",
      opis: "Radi sve, a potpisuje neko drugi. Plaćen iskustvom.",
      cena: 5,
      potez: "Uradio je posao celog ministarstva za iskustvo i sendvič. Sendvič još čeka.",
      posebno: {
        finansije: "Trošak ministarstva: nula. Toliko je i plata ministra.",
        premijer: "Vodi vladu jer niko drugi nije hteo da ostane posle pet."
      },
      osobine: { govornistvo: 4, snalazljivost: 9, strpljenje: 9 },
      tabor: "sledeći rok"
    },
    {
      id: "krivac",
      ime: "Dežurni krivac",
      grupa: "sitnis",
      opis: "Uvek pri ruci. Za sve je kriv unapred, pa nema čekanja.",
      cena: 5,
      potez: "Preuzeo je odgovornost za sve, uključujući i vremensku prognozu.",
      posebno: {
        premijer: "Idealan premijer: šta god da se desi, unapred se zna ko je kriv.",
        pravda: "Sudski postupci su skraćeni na minimum. Krivac je poznat pre tužbe."
      },
      osobine: { govornistvo: 3, snalazljivost: 2, strpljenje: 10 },
      tabor: "sutra"
    },
    {
      id: "pecat",
      ime: "Pečat",
      grupa: "sitnis",
      opis: "Okrugao i plav. Bez njega ništa ne važi, s njim važi sve.",
      cena: 6,
      potez: "Sve je overio. Šta je overio, nije pitao.",
      posebno: {
        pravda: "Sada je sve punovažno, uključujući i jelovnik iz menze.",
        predsednik: "Potpisuje sve što mu se podmetne. Tihi glasovi kažu da je to i bio opis posla."
      },
      osobine: { govornistvo: 1, snalazljivost: 3, strpljenje: 10 },
      tabor: "red i zakon"
    },
    {
      id: "automat",
      ime: "Automat za kafu",
      grupa: "sitnis",
      opis: "Drugi sprat, kod lifta. Guta kovanice, vraća mlaku kafu.",
      cena: 6,
      potez: "Jedini u zgradi radi i posle tri. Kusur ne vraća, žalbe ne prima.",
      posebno: {
        finansije: "Prima samo tačan iznos i ne vraća kusur. Budžet je prvi put u plusu.",
        zdravlje: "Zdravstvo je i do sada vodio iz čekaonice. Sada je to samo ozvaničeno."
      },
      osobine: { govornistvo: 1, snalazljivost: 4, strpljenje: 6 },
      tabor: "kafana"
    },
    {
      id: "macka",
      ime: "Mačka iz ministarstva",
      grupa: "sitnis",
      opis: "Spava na najvažnijim dokumentima. Niko ne zna ko ju je zaposlio.",
      cena: 7,
      potez: "Obara predmete sa stola i pritom vas gleda u oči. Predmeti se time vode kao rešeni.",
      posebno: {
        odbrana: "Teritoriju brani od svih, uključujući i zaposlene.",
        pravda: "Na spise legne i ne mrda. Predmet miruje, postupak takođe."
      },
      osobine: { govornistvo: 2, snalazljivost: 9, strpljenje: 4 },
      tabor: "terasa"
    },
    {
      id: "portir",
      ime: "Portir",
      grupa: "sitnis",
      opis: "Zna ko je ušao, ko izašao i ko nije ni dolazio.",
      cena: 8,
      potez: "Svakog ministra legitimiše svakog jutra. Dvojicu još nije pustio.",
      posebno: {
        odbrana: "Ko nema propusnicu ne ulazi. To važi i za neprijatelja.",
        predsednik: "Državu vodi iz kućice na ulazu. Stranke se primaju uz ličnu kartu."
      },
      osobine: { govornistvo: 5, snalazljivost: 6, strpljenje: 8 },
      tabor: "red i zakon"
    },
    /* ---------- Mračne sile: pune kasu ---------- */
    {
      id: "djavo",
      ime: "Đavo sa ugovorom",
      grupa: "zli",
      opis: "Ugovor je standardan. Sitna slova su samo vrlo sitna.",
      cena: -30,
      potez: "Svakom ministru je ponudio ugovor. Svi su potpisali, niko nije pročitao.",
      posebno: {
        pravda: "Sve ugovore piše lično. Sitna slova se čitaju lupom, a lupa se plaća posebno.",
        premijer: "Vladu vodi po ugovoru. Raskid nije predviđen."
      },
      posledica: "Đavo je došao po svoje: duša ministarstva je pod hipotekom, sa promenljivom kamatom.",
      osobine: { govornistvo: 10, snalazljivost: 10, strpljenje: 10 },
      tabor: "sitna slova"
    },
    {
      id: "zmaj",
      ime: "Zmaj sa zlatom",
      grupa: "zli",
      opis: "Sedi na gomili zlata i daje na zajam. Ne voli kad mu se prilazi s leđa.",
      cena: -22,
      potez: "Kancelariju je pretvorio u pećinu. Stranke odlaze sa opekotinama prvog stepena.",
      posebno: {
        odbrana: "Vazdušni prostor je bezbedan. Kopneni je malo nagoreo.",
        finansije: "Zlatne rezerve su udvostručene. Niko ne sme da ih prebroji."
      },
      posledica: "Zmaj je kinuo na sednici: arhiva je izgorela, zajedno sa svim dokazima.",
      osobine: { govornistvo: 4, snalazljivost: 6, strpljenje: 2 },
      tabor: "pećina"
    },
    {
      id: "zelenas",
      ime: "Zelenaš",
      grupa: "zli",
      opis: "Daje odmah, uzima zauvek. Kamatu računa napamet.",
      cena: -20,
      potez: "Svakom ministarstvu je pozajmio do prvog. Do kog prvog, nije rekao.",
      posebno: {
        finansije: "Rupu u budžetu zatrpao je kreditom. Rupa je sada dublja, ali se ne vidi."
      },
      posledica: "Zelenašu je dospela kamata: zgrada vlade je sada njegova, a vlada je podstanar.",
      osobine: { govornistvo: 6, snalazljivost: 9, strpljenje: 10 },
      tabor: "sitna slova"
    },
    {
      id: "lobista",
      ime: "Lobista sa koferom",
      grupa: "zli",
      opis: "Kofer ostavi ispod stola i ništa ne pita. Pitanja stižu kasnije.",
      cena: -18,
      potez: "Bio je na svakoj sednici, iako nije član. Zakoni su mu se dopali, naročito oni koje je sam doneo.",
      posebno: {
        infrastruktura: "Auto-put sada vodi pravo do njegove vikendice. Ostali pravci su u planu.",
        pravda: "Zakon je usvojen pre nego što je napisan. Tekst stiže u koferu."
      },
      posledica: "Lobista je otvorio kofer: sledeća tri zakona su već napisana, i to ne ovde.",
      osobine: { govornistvo: 8, snalazljivost: 10, strpljenje: 8 },
      tabor: "preko veze"
    },
    {
      id: "carobnjak",
      ime: "Zli čarobnjak",
      grupa: "zli",
      opis: "Plaća zlatom sumnjivog porekla. Zauzvrat traži samo jednu sitnicu.",
      cena: -15,
      potez: "Sve probleme rešava čarolijom. Svaki rešeni problem stvori dva nova, ali lepša.",
      posebno: {
        finansije: "Budžet je uravnotežio jednim zamahom štapića. Ne pitajte gde su nestali brojevi.",
        prosveta: "Škola je preuređena u školu magije. Roditeljski sastanci su u ponoć."
      },
      posledica: "Zli čarobnjak je naplatio sitnicu: prvi zakon sa svake sednice pripada njemu.",
      osobine: { govornistvo: 8, snalazljivost: 9, strpljenje: 4 },
      tabor: "čarolije"
    },
    {
      id: "vampir",
      ime: "Grof Drakula",
      grupa: "zli",
      opis: "Grof iz Transilvanije. Radi isključivo noćnu smenu, a na dnevne sastanke šalje izvinjenje.",
      cena: -12,
      potez: "Uveo je noćni rad za sve. Produktivnost je porasla, boja u licu opala.",
      posebno: {
        zdravlje: "Dobrovoljno davanje krvi je sada obavezno. Zalihe su nikad veće, a niko ne zna gde su.",
        finansije: "Budžetu pije krv, ali polako i sa stilom."
      },
      posledica: "Grof Drakula se poslužio: zaposleni su bledi, a menza više ne služi beli luk.",
      osobine: { govornistvo: 8, snalazljivost: 7, strpljenje: 9 },
      tabor: "noćna smena"
    },
    {
      id: "vestica",
      ime: "Veštica iz komšiluka",
      grupa: "zli",
      opis: "Gleda u šolju i u tuđe dvorište. Predviđanja naplaćuje unapred.",
      cena: -10,
      potez: "Svima je gledala u šolju. Videla je put, pare i jednu crnu osobu iz ministarstva.",
      posebno: {
        zdravlje: "Recepte piše u stihu, a lekove kuva u kotliću. Neželjeno dejstvo: rep."
      },
      posledica: "Veštica je bacila čini na zapisnik: svaka odluka sada znači suprotno.",
      osobine: { govornistvo: 7, snalazljivost: 8, strpljenje: 5 },
      tabor: "čarolije"
    },
    {
      id: "ktulu",
      ime: "Ktulu",
      grupa: "zli",
      opis: "Drevno biće iz dubina. Spava eonima, budi se samo za sednice.",
      cena: -28,
      potez: "Na sednici je otvorio samo jedno oko. Tri ministra su podnela ostavku, četvrti je progovorio unazad.",
      posebno: {
        spoljni: "Strane delegacije potpisuju sve, samo da ne moraju da gledaju u njega.",
        predsednik: "Obraćanje naciji je trajalo jednu sekundu. Od tada niko ne spava."
      },
      posledica: "Ktulu se probudio: pola kabineta je izgubilo razum, a druga polovina tvrdi da ga nikad nije ni imala.",
      osobine: { govornistvo: 1, snalazljivost: 10, strpljenje: 10 },
      tabor: "dubine"
    },
    {
      id: "kim",
      ime: "Kim Džong Un",
      grupa: "zli",
      opis: "Vrhovni vođa. Aplauz traje dok on ne kaže da je dosta.",
      cena: -24,
      potez: "Svaki njegov predlog usvojen je jednoglasno, uz ovacije od četrdeset minuta. Ko je prvi prestao da tapše, premešten je na drugu dužnost.",
      posebno: {
        odbrana: "Rakete se probaju po rasporedu, obično uoči praznika. Komšije se obaveštavaju praskom.",
        predsednik: "Izbori su održani: izlaznost sto odsto, sto odsto za njega. Brojanje je završeno pre glasanja.",
        kultura: "Na svim kanalima je isti program. Gledanost je obavezna."
      },
      posledica: "Vrhovni vođa je uveo red: frizura je propisana, a aplauz se više ne prekida.",
      dovodi: { kad: ["predsednik","premijer"], koga: ["krivac","pecat"] },
      osobine: { govornistvo: 7, snalazljivost: 7, strpljenje: 2 },
      tabor: "veliki vođa"
    },
    {
      id: "neron",
      ime: "Neron",
      grupa: "zli",
      opis: "Rimski car i umetnik. Svira dok gori, tako bar kažu.",
      cena: -17,
      potez: "Na vanrednoj sednici je odsvirao novu kompoziciju. Vatrogasci su čekali kraj numere.",
      posebno: {
        kultura: "Koncert traje, požar takođe. Publika ne sme da izađe pre bisa."
      },
      posledica: "Neron je svirao dok je gorelo: grad je obnovljen po njegovom ukusu, sa više pozornica.",
      osobine: { govornistvo: 8, snalazljivost: 5, strpljenje: 2 },
      tabor: "dvor"
    },
    {
      id: "kaligula",
      ime: "Kaligula",
      grupa: "zli",
      opis: "Rimski car sa kadrovskim rešenjima. Konja je, kažu, hteo za konzula.",
      cena: -16,
      potez: "Na upražnjeno mesto pomoćnika postavio je konja. Konj je, pošteno govoreći, najredovniji na poslu.",
      posebno: {
        premijer: "Kadrovska politika je jasna: konj je dobio resor, a senat seno."
      },
      posledica: "Kaligulin konj je glasao protiv: predlog je pao, a konj traži veći kabinet.",
      dovodi: { kad: ["predsednik","premijer"], koga: ["golub","macka"] },
      osobine: { govornistvo: 7, snalazljivost: 6, strpljenje: 1 },
      tabor: "dvor"
    },
    {
      id: "rasputin",
      ime: "Raspućin",
      grupa: "zli",
      opis: "Dvorski mistik. Savetuje iz senke i ne da se lako otpustiti.",
      cena: -14,
      potez: "Zvanično nema nikakvu funkciju, a nijedna odluka ne prolazi bez njega.",
      posebno: {
        zdravlje: "Leči pogledom. Lekarska komora još traži diplomu."
      },
      posledica: "Raspućina su tri puta razrešili. I dalje dolazi na posao.",
      osobine: { govornistvo: 9, snalazljivost: 9, strpljenje: 9 },
      tabor: "dvor"
    }
  ],

  /* Vidljiva veza ka ozbiljnom projektu (na zahtev autora igre). */
  ozbiljno: {
    tekst: "Za ozbiljniju vladu pogledajte",
    naziv: "Za ili Protiv",
    adresa: "https://zailiprotiv.rs"
  },

  /* Nesuglasice: kad su oba lika iz para u vladi. Svaka poništava jedan pun pogodak u trajanju mandata. */
  nesuglasice: [
    { ko: ["rasputin", "krivac"], tekst: "Raspućin je za sve okrivio dežurnog krivca. Dežurni krivac je, prvi put, imao alibi." },
    { ko: ["neron", "automat"], tekst: "Neron je svirao, automat za kafu je zagoreo. Publika tvrdi da se razlika ne čuje." },
    { ko: ["kaligula", "portir"], tekst: "Portir nije pustio Kaligulinog konja bez propusnice. Konj je sada nadležan za portirnicu." },
    { ko: ["kim", "redditmoderator"], tekst: "Moderator Reddita je zaključao temu o vrhovnom vođi. Vrhovni vođa je zaključao moderatora." },
    { ko: ["ktulu", "lajfkouc"], tekst: "Lajf kouč je Ktuluu predložio vežbu disanja. Ktulu ne diše. Kouč više ne predlaže." },
    { ko: ["vestica", "svekrva"], tekst: "Veštica je svekrvi gledala u šolju. Svekrva nije ništa zamerila, samo je rekla da ona to bolje vidi." },
    { ko: ["zmaj", "fikus"], tekst: "Zmaj je uzdahnuo pored fikusa. Fikus iz kancelarije je sada ugalj iz kancelarije." },
    { ko: ["lobista", "kontrolor"], tekst: "Kontrolor je lobisti zatražio kartu. Lobista je ponudio kofer. Kontrolor je zatražio kartu i za kofer." },
    { ko: ["carobnjak", "cetbot"], tekst: "Zli čarobnjak i četbot se spore ko bolje izmišlja. Četbot vodi, jer ne mora da maše štapićem." },
    { ko: ["vampir", "baba"], tekst: "Baba sa pijace je grofu Drakuli uz kusur dala i venac belog luka. Grof od tada pazari na drugoj tezgi." },
    { ko: ["djavo", "salter"], tekst: "Đavo je doneo ugovor na overu. Šalterska službenica traži overenu kopiju duše, u dva primerka." },
    { ko: ["kripto", "baba"], tekst: "Kripto entuzijasta je hteo da plati peršun novčićem sa psom. Baba sa pijace prima samo ono što zvecka." },
    { ko: ["lajfkouc", "svekrva"], tekst: "Lajf kouč je svekrvi predložio da otpusti negativnu energiju. Svekrva nije ništa zamerila, samo je rekla." },
    { ko: ["kontrolor", "student"], tekst: "Kontrolor je večitom studentu zatražio kartu. Student je obećao da će je pokazati u sledećem roku." },
    { ko: ["konobar", "filozof"], tekst: "Konobar pamti svaki dug, a kafanski filozof nijedan. Račun od prošle zime i dalje stoji „na crtu“." },
    { ko: ["gejmer", "upravnik"], tekst: "Gejmer viče u slušalice u tri ujutru. Predsednik kućnog saveta okačio je obaveštenje sa pet uzvičnika." },
    { ko: ["macka", "golub"], tekst: "Mačka iz ministarstva i golub iz parka sede za istim stolom. Jedno od njih to shvata kao sednicu, drugo kao ručak." },
    { ko: ["teoreticar", "fikus"], tekst: "Teoretičar zavere tvrdi da fikus prisluškuje. Fikus se o tome nije izjasnio, što je teoretičaru dovoljan dokaz." },
    { ko: ["redditposetilac", "redditmoderator"], tekst: "Posetilac Reddita je na sednici postavio pitanje. Moderator ga je uklonio kao duplikat i zaključao sednicu." },
    { ko: ["tetka", "baba"], tekst: "Tetka iz Nemačke je rekla da je paradajz „kod nas“ lepši. Baba sa pijace joj od tada meri bez „za sreću“." },
    { ko: ["upravnik", "filozof"], tekst: "Predsednik kućnog saveta traži tišinu od tri do pet. Kafanski filozof tada tek počinje da izlaže strategiju." }
  ],

  /* Karikature: opis glave za svaki lik (delovi su nacrtani u crtezi.js). */
  crtezi: {
    komsija: { kosa: "bokovi", bojaKose: "seda", brkovi: "obicni", dodaci: ["potkosulja"], usta: "mrgud" },
    tetka: { kosa: "pundja", bojaKose: "plava", naocare: "suncane", dodaci: ["ogrlica","rumenilo"], odeca: "#c0407a", usta: "osmeh" },
    student: { kosa: "rascupana", bojaKose: "smedja", oci: "umorne", brada: "neobrijan", odeca: "#6b7a3a", usta: "ravna" },
    taksista: { kapa: "kacket", bojaKape: "#3a3a3a", bojaKose: "crna", brkovi: "obicni", odeca: "#5b6470", usta: "otvorena" },
    baba: { kapa: "marama", bojaKape: "#b5443a", naocare: "obicne", usta: "osmeh", odeca: "#4a5a8a", dodaci: ["rumenilo"] },
    salter: { kosa: "pundja", bojaKose: "ridja", naocare: "obicne", usta: "ravna", odeca: "#6a5a8a" },
    kum: { kosa: "zalizana", bojaKose: "crna", brkovi: "obicni", usta: "zubi", dodaci: ["lanac"], odeca: "#1f1f24" },
    filozof: { kosa: "bokovi", bojaKose: "smedja", brada: "neobrijan", dodaci: ["nos"], oci: "srecne", usta: "osmeh", odeca: "#7a5a3a" },
    upravnik: { kosa: "kratka", bojaKose: "seda", naocare: "obicne", usta: "mrgud", dodaci: ["kravata"], odeca: "#5a6a5a" },
    majstor: { kapa: "kacket", bojaKape: "#2f6fb5", bojaKose: "smedja", brada: "neobrijan", dodaci: ["olovka"], odeca: "#2f6fb5", usta: "smesak" },
    selektor: { kosa: "celav", brada: "neobrijan", dodaci: ["trenerka"], odeca: "#2a8a5a", usta: "otvorena", oci: "ljute" },
    svekrva: { kosa: "kovrdzava", bojaKose: "seda", naocare: "obicne", usta: "skupljena", dodaci: ["ogrlica"], odeca: "#7a4a6a" },
    sahista: { kapa: "beretka", bojaKape: "#4a4a4a", bojaKose: "bela", brada: "puna", usta: "ravna", odeca: "#5a6a4a" },
    konobar: { kosa: "razdeljak", bojaKose: "crna", brkovi: "tanki", dodaci: ["leptir"], odeca: "#1f1f24", usta: "smesak" },
    kontrolor: { kapa: "sapka", bojaKose: "smedja", brkovi: "obicni", oci: "ljute", usta: "mrgud", odeca: "#2a3550" },
    influenserka: { kosa: "duga", bojaKose: "plava", oci: "sminka", usta: "zubi", dodaci: ["rumenilo"], odeca: "#e0559a" },
    strucnjak: { kosa: "kratka", bojaKose: "smedja", naocare: "obicne", usta: "otvorena", oci: "ljute", odeca: "#7a7a7a" },
    redditposetilac: { kapa: "kapuljaca", odeca: "#e2622b", naocare: "obicne", kosa: "kratka", bojaKose: "smedja", usta: "smesak" },
    redditmoderator: { kapa: "slusalice", kosa: "kratka", bojaKose: "crna", brada: "vratna", naocare: "obicne", usta: "ravna", odeca: "#3a3f55" },
    kripto: { kapa: "kapuljaca", odeca: "#3a3a3a", naocare: "suncane", usta: "zubi" },
    teoreticar: { kapa: "folija", bojaKose: "smedja", oci: "umorne", brada: "neobrijan", usta: "otvorena", odeca: "#5a6a3a" },
    podkaster: { kapa: "slusalice", kosa: "kratka", bojaKose: "smedja", brada: "puna", usta: "otvorena", odeca: "#2a2a2a" },
    gejmer: { kapa: "slusalice", kosa: "rascupana", bojaKose: "crna", oci: "umorne", usta: "ravna", odeca: "#5a2a8a", koza: "bleda" },
    lajfkouc: { kosa: "zalizana", bojaKose: "plava", usta: "zubi", oci: "srecne", odeca: "#f1eee6", koza: "tamnija" },
    cetbot: { tip: "robot" },
    golub: { tip: "golub" },
    fikus: { tip: "fikus" },
    praktikant: { kosa: "kratka", bojaKose: "smedja", oci: "umorne", usta: "osmeh", dodaci: ["kravata"], odeca: "#8a9ab0" },
    krivac: { kosa: "kratka", bojaKose: "smedja", oci: "umorne", usta: "mrgud", odeca: "#8a8a8a", dodaci: ["rumenilo"] },
    pecat: { tip: "pecat" },
    automat: { tip: "automat" },
    macka: { tip: "macka" },
    portir: { kapa: "sapka", bojaKose: "seda", brkovi: "veliki", usta: "ravna", odeca: "#3a4a5a" },
    djavo: { koza: "crvena", kapa: "rogovi", kosa: "zalizana", bojaKose: "crna", brada: "kozja", brkovi: "tanki", oci: "ljute", usta: "smesak", dodaci: ["kravata"], odeca: "#15161a" },
    zmaj: { tip: "zmaj" },
    zelenas: { kapa: "cilindar", bojaKose: "seda", brkovi: "tanki", naocare: "cviker", usta: "smesak", dodaci: ["leptir"], odeca: "#1f3a2a", koza: "bleda" },
    lobista: { kosa: "zalizana", bojaKose: "crna", naocare: "suncane", usta: "zubi", dodaci: ["kravata"], odeca: "#2a2f3f" },
    carobnjak: { kapa: "carobnjak", bojaKape: "#5a1fa8", kosa: "duga", bojaKose: "bela", brada: "duga", oci: "ljute", usta: "mrgud", odeca: "#5a1fa8" },
    vampir: { koza: "samrtna", kosa: "zalizana", bojaKose: "crna", oci: "sminka", usta: "ocnjaci", dodaci: ["kragna"], odeca: "#15161a" },
    vestica: { koza: "zelena", kapa: "carobnjak", bojaKape: "#15161a", kosa: "duga", bojaKose: "seda", oci: "ljute", usta: "zubi", dodaci: ["nos"], odeca: "#2a1f3a" },
    ktulu: { tip: "ktulu" },
    kim: { kosa: "kratka", bojaKose: "crna", usta: "osmeh", odeca: "#23262d", dodaci: ["rumenilo"] },
    neron: { kosa: "kovrdzava", bojaKose: "ridja", kapa: "lovor", usta: "zubi", odeca: "#7a1fa8" },
    kaligula: { kosa: "kratka", bojaKose: "smedja", kapa: "lovor", oci: "ljute", usta: "smesak", odeca: "#f1eee6" },
    rasputin: { kosa: "duga", bojaKose: "crna", brada: "duga", oci: "ljute", usta: "ravna", odeca: "#15161a", koza: "bleda" }
  },

  /*
    Tekstovi ishoda. "tehnicka" ide kad je popunjeno najviše pola mesta; ključ jednak oznaci
    grupe ide kad ta grupa drži bar 60% popunjenih mesta; inače "mesovita".
  */
  ishodi: {
    tehnicka: {
      naslov: "Tehnička vlada",
      tekst: "Tehnički gledano, vlada postoji. Praktično gledano, pola resora ne vodi niko, i tamo je za sada najmirnije."
    },
    zli: {
      naslov: "Vlada iz senke",
      tekst: "Kasa je puna i niko ne pita odakle. Sednice se održavaju posle ponoći, uz sveće i sitna slova."
    },
    komsiluk: {
      naslov: "Vlada iz ulaza",
      tekst: "Ministre ste našli između pijace, kafane i oglasne table. Narod kaže da ih bar poznaje."
    },
    internet: {
      naslov: "Vlada sa mreža",
      tekst: "Kabinet zaseda u komentarima. Sednice se prenose uživo, a kvorum se meri brojem pregleda."
    },
    sitnis: {
      naslov: "Vlada štednje",
      tekst: "Najjeftiniji kabinet u istoriji. Platu niko ne traži, a pola članova se zaliva jednom nedeljno."
    },
    mesovita: {
      naslov: "Vlada široke koalicije",
      tekst: "Za istim stolom sede komšiluk, internet i inventar. Zajedničkog programa nema, ali ima kafe."
    }
  },

  /* Trajanje mandata prema broju punih pogodaka umanjenom za nesuglasice (prvi red čiji je "najmanje" dostignut). */
  trajanje: [
    { najmanje: 8, godina: 99, tekst: "Vlada traje večno. Istoričari su zbunjeni, opozicija još više." },
    { najmanje: 5, godina: 4, tekst: "Pun mandat, na opšte iznenađenje." },
    { najmanje: 2, godina: 1, tekst: "Do prvog rebalansa budžeta." },
    { najmanje: 0, godina: 0, tekst: "Do prve sednice, ako bude kvoruma." }
  ],

  /* Komentar na ostatak budžeta. {x} se menja iznosom. */
  kasa: {
    prazna: "Budžet je potrošen do poslednje pare. Zvanično, tako je i planirano.",
    srednja: "U kasi je ostalo {x}. Taman za svečani prijem.",
    puna: "U kasi je ostalo {x}. Niko ne zna šta s tim, pa je osnovana komisija."
  },

  /*
    Hronika mandata: šta biva posle 1, 2, 4 i 10 godina. Dok vlada traje (prema "godina" u
    "trajanje") uzima se red iz "vlast", posle pada iz "posle". U zagradama su imena iz sastava:
    {pred} {prem} {neko} {jeftin} {zli} {svA} {svB} {kasa}; {a|b} znači "a, a ako ga nema, b".
  */
  hronika: {
    "godine": [
      1,
      2,
      4,
      10
    ],
    "vlast": {
      "g1_svadja": [
        "{svA} i {svB} ne govore, pa poruke među njima prenosi {neko}. Poruke stižu izmenjene.",
        "Sednice traju duplo duže: {svA} i {svB} iz principa glasaju suprotno."
      ],
      "g1_slozno": [
        "Vlada radi složno. {prem} to pripisuje sebi, {pred} sebi, a {neko} je jedini koji stvarno radi.",
        "Prva godina je prošla bez afere. Niko ne zna kako, pa je osnovana komisija da to utvrdi."
      ],
      "g2_zli": [
        "{zli} je došao po svoje. Budžet se sada usvaja kod njega, a vlada dobija džeparac.",
        "Otkriveno je šta piše sitnim slovima. {zli} kaže da je sve bilo javno, samo sitno."
      ],
      "g2_prazna": [
        "Kasa je prazna od druge nedelje. Plate se isplaćuju u bonovima za menzu.",
        "Para nema, ali ima planova. {prem} ih čita naglas, da bar nešto zvecka."
      ],
      "g2_ima": [
        "U kasi je i dalje {kasa}. Niko ne sme da ih potroši, da se ne bi pitalo odakle su.",
        "Rebalans budžeta je prošao: {neko} je dobio novu stolicu, a ostali obećanje."
      ],
      "g4": [
        "Pun mandat je odrađen. {pred} najavljuje još jedan, jer je taman naučio gde je kancelarija.",
        "Četiri godine kasnije svi su i dalje tu. Građani su se navikli, kao na rupu u ulici."
      ],
      "g10": [
        "Vlada je ista već deset godina. Izbori se raspisuju redovno, ali se niko drugi ne javlja.",
        "{pred} slavi deceniju na vlasti. Tortu je isekao {prem}, a parče je dobio samo {zli|neko}."
      ]
    },
    "posle": {
      "g1": [
        "Vlada je pala još prve nedelje, ali {neko} i dalje dolazi na posao. Niko mu nije javio.",
        "Od vlade je ostao samo pečat na vratima i {pred}, koji tvrdi da je sve išlo po planu."
      ],
      "g2": [
        "Vlade više nema. {prem} piše memoare od osamsto strana; prvih sedamsto je o tome ko je kriv.",
        "{svA|neko} i {svB|pred} su osnovali svako svoju stranku. Program im je isti, osim imena onog drugog."
      ],
      "g4": [
        "Ovu vladu više niko ne pamti po imenu. U udžbenicima je „ona posle one prethodne“.",
        "{zli|neko} je sada u opoziciji i odatle kritikuje sve što je sam uveo."
      ],
      "g10": [
        "{pred} gostuje u jutarnjem programu kao „bivši“. Temu bira voditelj: vremenska prognoza.",
        "Zgrada vlade je sada muzej. Najposećeniji eksponat: {jeftin}."
      ],
      "g10_zli": [
        "{zli} i dalje naplaćuje kamatu. Otplaćuju je unuci onih koji su potpisali."
      ]
    }
  },

  napomena: "Ovo je šala. Većina likova su izmišljeni tipovi; mračne sile su likovi iz priča, istorije i svetske politike, prikazani kroz ono po čemu su opštepoznati, a situacije su izmišljene."
};
