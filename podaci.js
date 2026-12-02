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
    { id: "kancelarija", naziv: "Državna služba", kratko: "Služba", boja: "#2f8fff" },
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
    {
      id: "gastarbajter",
      ime: "Gastarbajter sa mercedesom",
      grupa: "komsiluk",
      opis: "Dolazi u avgustu, parkira preko celog trotoara. „Kod nas u Štutgartu toga nema.“",
      cena: 17,
      potez: "Sednicu je zakazao za avgust, kad je on tu. Ostatak godine vlada radi preko vajbera.",
      posebno: {
        spoljni: "Sa Nemačkom ima lične odnose: tamo radi, ovde zida.",
        finansije: "Budžet se puni doznakama, a troši na fasadu i ogradu sa lavovima."
      },
      osobine: { govornistvo: 7, snalazljivost: 8, strpljenje: 6 },
      tabor: "dijaspora"
    },
    {
      id: "deda",
      ime: "Deda sa kazanom",
      grupa: "komsiluk",
      opis: "Peče rakiju i njome leči sve, od prehlade do tuge.",
      cena: 12,
      potez: "Na sednicu je doneo „samo da probate“. Zapisnik od tog dana nije čitljiv.",
      posebno: {
        zdravlje: "Jedan lek za sve: spolja se maže, iznutra se pije. Apoteke traže zaštitu od konkurencije.",
        finansije: "Akciza je uvedena na sve, osim na kazan. Kazan je, kaže, za kućne potrebe."
      },
      osobine: { govornistvo: 7, snalazljivost: 8, strpljenje: 9 },
      tabor: "domaće"
    },
    {
      id: "bakaajvar",
      ime: "Baka sa ajvarom",
      grupa: "komsiluk",
      opis: "Tri dana meša, četvrti deli tegle i savete.",
      cena: 13,
      potez: "Svima je podelila po teglu. Ko nije pohvalio, sledeće godine dobija manju.",
      posebno: {
        finansije: "Zimnica je uknjižena kao robna rezerva. Podrum je zvanično trezor.",
        premijer: "Vladu drži kao šerpu: meša bez prestanka, da ne zagori."
      },
      osobine: { govornistvo: 7, snalazljivost: 9, strpljenje: 10 },
      tabor: "domaće"
    },
    {
      id: "burek",
      ime: "Burek-majstor",
      grupa: "komsiluk",
      opis: "Burek je samo sa mesom. Sve ostalo su pite, i o tome se ne raspravlja.",
      cena: 11,
      potez: "Sednica počinje u pet ujutru, dok je vruće. Ko zakasni, dobija jogurt bez bureka.",
      posebno: {
        pravda: "Presuđeno je konačno: burek je samo sa mesom. Žalba se ne prima.",
        kultura: "Burek je zaštićen kao kulturno dobro. Jogurt se podrazumeva."
      },
      osobine: { govornistvo: 6, snalazljivost: 8, strpljenje: 7 },
      tabor: "domaće"
    },
    {
      id: "slavski",
      ime: "Slavski gost",
      grupa: "komsiluk",
      opis: "Došao je u podne, i dalje je tu. „Ajde, još samo jednu, pa idem.“",
      cena: 9,
      potez: "Na sednicu je došao u podne. Trenutno je kod trećeg jela i ne pokazuje nameru da ode.",
      posebno: {
        spoljni: "U posetu je otišao na dva sata. Domaćin i dalje iznosi kafu.",
        predsednik: "Mandat mu je istekao, ali on „još samo malo, pa ide“."
      },
      dovodi: { kad: ["predsednik","premijer"], koga: ["trubac","deda","bakaajvar"] },
      osobine: { govornistvo: 8, snalazljivost: 7, strpljenje: 10 },
      tabor: "domaće"
    },
    {
      id: "trubac",
      ime: "Trubač sa sabora",
      grupa: "komsiluk",
      opis: "Svira ti na uvo dok mu ne zalepiš novčanicu na čelo.",
      cena: 10,
      potez: "Svaku odluku je ispratio tušem. Ministri sada plaćaju da prestane.",
      posebno: {
        kultura: "Truba je uvedena kao obavezan instrument. Komšije su obaveštene, prozori zatvoreni.",
        finansije: "Prihodi rastu sa svakom pesmom. Naplata je na čelo, bez računa."
      },
      osobine: { govornistvo: 9, snalazljivost: 7, strpljenje: 6 },
      tabor: "kafana"
    },
    {
      id: "kladionicar",
      ime: "Kladioničar",
      grupa: "komsiluk",
      opis: "Tiket mu je pao na jednom paru. Kao i prošle nedelje.",
      cena: 9,
      potez: "Sve je uložio na siguran par. Pao je na tom jednom, ali je „bilo blizu“.",
      posebno: {
        finansije: "Budžet je uplaćen na tiket od dvanaest parova. Jedanaest je prošlo."
      },
      povlaci: [{ ko: "izvrsitelj", mesto: "pravda" }],
      osobine: { govornistvo: 6, snalazljivost: 6, strpljenje: 3 },
      tabor: "sledeći rok"
    },
    {
      id: "nasradin",
      ime: "Nasradin-hodža",
      grupa: "komsiluk",
      opis: "Na svako pitanje ima priču. Priča nema veze sa pitanjem, ali je bolja.",
      cena: 14,
      potez: "Na poslaničko pitanje odgovorio je pričom o magarcu. Svi su se složili, niko ne zna sa čim.",
      posebno: {
        pravda: "Obema stranama u sporu je rekao: „I ti si u pravu.“ Spor je rešen, zbunjenost ostaje.",
        prosveta: "Nastava je zamenjena pričama sa poukom. Pouku svako nalazi sam."
      },
      osobine: { govornistvo: 10, snalazljivost: 10, strpljenje: 9 },
      tabor: "pitanja"
    },
    {
      id: "cico",
      ime: "Ćićo",
      grupa: "komsiluk",
      opis: "Sreten „Ćićo“ Srećković iz Dnevnjaka: večiti student državnog fakulteta, deseta godina.",
      cena: 10,
      potez: "Posle deset godina konačno je položio ispit. Za autobus.",
      posebno: {
        prosveta: "Reforma je gotova: apsolventski staž traje deset godina, uz mogućnost produženja.",
        infrastruktura: "Jedino što je položio jeste autobus, pa je preuzeo saobraćaj."
      },
      osobine: { govornistvo: 7, snalazljivost: 8, strpljenje: 10 },
      tabor: "sledeći rok"
    },
    {
      id: "stevo",
      ime: "Stevo Đubre",
      grupa: "komsiluk",
      opis: "Prava alfa srbenda iz Dnevnjaka. O svemu ima stav, i to glasan.",
      cena: 13,
      potez: "Na sednici je objasnio kako se to nekad radilo. Niko nije pitao.",
      posebno: {
        odbrana: "Odbranu zemlje vodi iz dvorišta, u majici na bretele. Strategija: „nek probaju“.",
        spoljni: "Stranim delegacijama je objasnio ko je ovde glavni. Delegacije su klimale glavom i otišle ranije."
      },
      osobine: { govornistvo: 8, snalazljivost: 5, strpljenje: 2 },
      tabor: "znam ja kako je"
    },
    {
      id: "naduvani",
      ime: "Naduvani lik",
      grupa: "komsiluk",
      opis: "Lik iz Dnevnjaka. Sreće se na fakultetu, u samoposluzi, u autobusu i u liftu. Sve mu je smešno.",
      cena: 8,
      potez: "Sednicu je proveo gledajući u plafon. Kaže da je bila „baš duboka“.",
      posebno: {
        kultura: "Državni program sada traje šest sati i nema radnju. Kritika kaže da je hipnotišući.",
        zdravlje: "Jedina mera: više grickalica u čekaonicama. Podrška javnosti je neočekivano visoka."
      },
      osobine: { govornistvo: 4, snalazljivost: 5, strpljenje: 10 },
      tabor: "sutra"
    },
    /* ---------- Državna služba ---------- */
    {
      id: "portparol",
      ime: "Portparol koji demantuje",
      grupa: "kancelarija",
      opis: "Demantuje i ono što još nije objavljeno.",
      cena: 13,
      potez: "Odlučno je demantovao zaključke sednice. Sednica je zakazana za sutra.",
      posebno: {
        kultura: "Sva saopštenja počinju sa „nije tačno da“. Šta jeste tačno, nije predmet saopštenja."
      },
      osobine: { govornistvo: 9, snalazljivost: 8, strpljenje: 7 },
      tabor: "saopštenja"
    },
    {
      id: "analiticar",
      ime: "Dežurni analitičar",
      grupa: "kancelarija",
      opis: "U svakoj emisiji, o svakoj temi, sa istom kravatom.",
      cena: 12,
      potez: "Analizirao je sednicu pre nego što je počela. Zaključak: „videćemo“.",
      posebno: {
        spoljni: "Geopolitičku situaciju je ocenio kao „složenu“. To je rekao i prošle godine.",
        odbrana: "Strategiju objašnjava na mapi koju drži naopako."
      },
      povlaci: [{ ko: "drekavac", mesto: "kultura" }],
      osobine: { govornistvo: 9, snalazljivost: 5, strpljenje: 6 },
      tabor: "znam ja kako je"
    },
    {
      id: "savetnik",
      ime: "Savetnik za savetovanje",
      grupa: "kancelarija",
      opis: "Ne zna se koga savetuje, ali ima službeni auto.",
      cena: 16,
      potez: "Savetovao je da se osnuje savet. Savet je savetovao da se uzme još jedan savetnik.",
      posebno: {
        premijer: "Vladom upravlja tim savetnika. Vlada ih je, na njihov savet, sama imenovala."
      },
      povlaci: [{ ko: "investitor", mesto: "infrastruktura" }],
      osobine: { govornistvo: 8, snalazljivost: 7, strpljenje: 8 },
      tabor: "preko veze"
    },
    {
      id: "burazer",
      ime: "Burazer iz ministarstva",
      grupa: "kancelarija",
      opis: "Zaposlio se na konkursu na kome je bio jedini kandidat.",
      cena: 15,
      potez: "Konkurs je raspisan, uslov je bio da se zove kao on. Javio se samo on.",
      posebno: {
        finansije: "Tender je dobila firma osnovana prošlog utorka. Vlasnik je, sasvim slučajno, burazer.",
        infrastruktura: "Put je asfaltiran do njegove kuće. Dalje je, kaže, u drugoj fazi."
      },
      dovodi: { kad: ["predsednik","premijer"], grupa: "kancelarija", koliko: 3 },
      osobine: { govornistvo: 7, snalazljivost: 9, strpljenje: 6 },
      tabor: "preko veze"
    },
    {
      id: "kafekuvarica",
      ime: "Kafe-kuvarica",
      grupa: "kancelarija",
      opis: "Jedina zna gde je šta i ko je s kim. Kafu kuva usput.",
      cena: 10,
      potez: "Ministri dolaze i odlaze, ona ostaje. Svaku odluku je čula pre onih koji su je doneli.",
      posebno: {
        premijer: "Vladu ionako vodi već trideset godina. Sada je to samo upisano u rešenje.",
        pravda: "Zna sve o svakome, pa su svi vrlo učtivi."
      },
      osobine: { govornistvo: 6, snalazljivost: 10, strpljenje: 10 },
      tabor: "kafana"
    },
    {
      id: "bolovanje",
      ime: "Kolega na bolovanju",
      grupa: "kancelarija",
      opis: "Viđen na moru, zvanično u krevetu.",
      cena: 9,
      potez: "Na sednicu se javio porukom, sa slikom zalaska sunca. Doznaka stiže naknadno.",
      posebno: {
        zdravlje: "Bolovanje je produženo svima, do kraja sezone.",
        spoljni: "Odnose sa primorskim zemljama održava lično, sa ležaljke."
      },
      osobine: { govornistvo: 6, snalazljivost: 9, strpljenje: 9 },
      tabor: "sutra"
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
    {
      id: "jugo",
      ime: "Jugo 45",
      grupa: "sitnis",
      opis: "Pali iz trećeg puta, ali pali. Rezervni delovi su u gepeku.",
      cena: 8,
      potez: "Na sednicu je stigao poslednji, ali je stigao. Uzbrdo su ga gurali ostali ministri.",
      posebno: {
        infrastruktura: "Putevi se više ne krpe: jugo ionako prolazi svuda, samo polako.",
        odbrana: "Vozni park je obnovljen. Pali se na guranje, što jača i vojsku."
      },
      osobine: { govornistvo: 2, snalazljivost: 8, strpljenje: 9 },
      tabor: "sutra"
    },
    {
      id: "milje",
      ime: "Heklani milje",
      grupa: "sitnis",
      opis: "Stoji na televizoru i ne dira se.",
      cena: 5,
      potez: "Prekrio je sve probleme. Ispod se ništa ne vidi, a odozgo je lepo.",
      posebno: {
        kultura: "Proglašen je narodnom umetnošću. Stoji na državnoj televiziji, doslovno."
      },
      osobine: { govornistvo: 1, snalazljivost: 2, strpljenje: 10 },
      tabor: "domaće"
    },
    {
      id: "regal",
      ime: "Regal",
      grupa: "sitnis",
      opis: "Čuva kristal koji se ne koristi i servis za goste koji ne dolaze.",
      cena: 7,
      potez: "U njemu je sve što je važno, i ništa od toga se ne koristi.",
      posebno: {
        finansije: "Državne rezerve su u regalu, iza kristala. Otvara se samo kad dođu gosti."
      },
      osobine: { govornistvo: 1, snalazljivost: 1, strpljenje: 10 },
      tabor: "domaće"
    },
    {
      id: "smederevac",
      ime: "Šporet smederevac",
      grupa: "sitnis",
      opis: "Greje, kuva i peče. Zimi je i sedište vlade.",
      cena: 8,
      potez: "Sednice se održavaju oko njega. Ko sedi najbliže, ima najviše uticaja.",
      posebno: {
        infrastruktura: "Energetska strategija je gotova: ložimo. Drva su u šupi.",
        premijer: "Vlada se okuplja oko njega, kao i svaka kuća. Raspravlja se samo ko će da naloži."
      },
      osobine: { govornistvo: 1, snalazljivost: 6, strpljenje: 10 },
      tabor: "domaće"
    },
    {
      id: "bojler",
      ime: "Bojler",
      grupa: "sitnis",
      opis: "Uključuje se sat ranije i isključuje pre kupanja, za svaki slučaj.",
      cena: 6,
      potez: "Ceo dan se greje za jednu odluku. Pre odluke ga isključe, za svaki slučaj.",
      posebno: {
        zdravlje: "Preporuka nadležnih: pre kupanja ga isključite. Zašto, niko ne zna, ali tako se radi."
      },
      osobine: { govornistvo: 1, snalazljivost: 3, strpljenje: 8 },
      tabor: "sutra"
    },
    {
      id: "fjaka",
      ime: "Fjaka",
      grupa: "sitnis",
      opis: "Nije lenjost, to je stanje. Sednica se odlaže dok ne prođe.",
      cena: 5,
      potez: "Ništa nije urađeno, i to bez imalo žurbe. Sutra je, kažu, isto dan.",
      posebno: {
        premijer: "Sednice se održavaju posle ručka, u hladu, ako se ikome bude dalo."
      },
      osobine: { govornistvo: 1, snalazljivost: 1, strpljenje: 10 },
      tabor: "sutra"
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
    },
    {
      id: "bascelik",
      ime: "Baš Čelik",
      grupa: "zli",
      opis: "Okovan u podrumu. Traži samo čašu vode, pa još jednu.",
      cena: -26,
      potez: "Zamolio je za čašu vode. Posle treće je raskinuo lance i preuzeo sednicu.",
      posebno: {
        odbrana: "Vojsku vodi sam, i to čim popije treću čašu vode."
      },
      posledica: "Baš Čelik je dobio treću čašu vode: lanci su popucali, a sa njim je otišlo i pola države.",
      osobine: { govornistvo: 6, snalazljivost: 9, strpljenje: 9 },
      tabor: "lanci"
    },
    {
      id: "dahija",
      ime: "Dahija",
      grupa: "zli",
      opis: "Harač ubira unapred, za tri godine. Žalbe ne prima.",
      cena: -25,
      potez: "Poreska reforma je kratka: sve je njegovo, a narodu ostaje što pretekne.",
      posebno: {
        finansije: "Harač je naplaćen za tri godine unapred. Budžet je pun, narod nije."
      },
      posledica: "Dahija je ubrao harač: kasa je puna, ali se u narodu već priča o buni.",
      osobine: { govornistvo: 6, snalazljivost: 7, strpljenje: 3 },
      tabor: "harač"
    },
    {
      id: "investitor",
      ime: "Investitor",
      grupa: "zli",
      opis: "Zida gde ne sme, pa legalizuje. Zgrada je za četiri sprata viša od plana.",
      cena: -23,
      potez: "Zgradu vlade je nadzidao za četiri sprata. Dozvola je, kaže, u proceduri.",
      posebno: {
        infrastruktura: "Na mestu parka niče kula. Park će biti na krovu, za stanare."
      },
      posledica: "Investitor je legalizovao sve: zgrada vlade je sada stambeno-poslovni kompleks, sa garažom umesto sale.",
      osobine: { govornistvo: 7, snalazljivost: 10, strpljenje: 5 },
      tabor: "preko veze"
    },
    {
      id: "jerina",
      ime: "Prokleta Jerina",
      grupa: "zli",
      opis: "Zida grad kulukom. Rok je bio juče.",
      cena: -19,
      potez: "Svima je podelila po kamen i rok. Rok je bio juče.",
      posebno: {
        infrastruktura: "Tvrđava se zida kulukom, danju i noću. Nadnice nisu predviđene projektom."
      },
      posledica: "Prokleta Jerina je uvela kuluk: svi zidaju, niko ne zna šta, a rok je i dalje juče.",
      osobine: { govornistvo: 7, snalazljivost: 8, strpljenje: 1 },
      tabor: "dvor"
    },
    {
      id: "izvrsitelj",
      ime: "Izvršitelj",
      grupa: "zli",
      opis: "Dolazi sa spiskom i nalepnicama. Televizor je već popisan.",
      cena: -18,
      potez: "Popisao je sto, stolice i jednog ministra. Nalepnice se ne skidaju.",
      posebno: {
        pravda: "Naplata je efikasna: prvo se popiše, a posle se pita čije je."
      },
      posledica: "Izvršitelj je došao po svoje: nameštaj vlade je na licitaciji, a sednice se drže stojeći.",
      osobine: { govornistvo: 5, snalazljivost: 8, strpljenje: 9 },
      tabor: "sitna slova"
    },
    {
      id: "musa",
      ime: "Musa Kesedžija",
      grupa: "zli",
      opis: "Tri srca, nijedno za saradnju. Drži drumove i naplaćuje prolaz.",
      cena: -17,
      potez: "Na ulazu u salu je postavio rampu. Prolaz se plaća u dukatima.",
      posebno: {
        infrastruktura: "Svi drumovi su pod njegovom kontrolom. Putarina se plaća odmah, i to dvaput."
      },
      posledica: "Musa Kesedžija je zatvorio drumove: do posla se stiže samo uz putarinu i malo sreće.",
      osobine: { govornistvo: 6, snalazljivost: 7, strpljenje: 3 },
      tabor: "drumovi"
    },
    {
      id: "sava",
      ime: "Sava Savanović",
      grupa: "zli",
      opis: "Vampir iz vodenice u Zarožju. Melje noću, mušterije bira sam.",
      cena: -16,
      potez: "Kancelariju je preselio u vodenicu. Stranke prima isključivo posle ponoći.",
      posebno: {
        infrastruktura: "Vodenica radi punom parom. Brašno je odlično, vodeničari se često menjaju."
      },
      posledica: "Sava Savanović je preuzeo noćnu smenu: vodenica melje, a spisak zaposlenih je svakog jutra kraći.",
      osobine: { govornistvo: 5, snalazljivost: 7, strpljenje: 9 },
      tabor: "noćna smena"
    },
    {
      id: "cuma",
      ime: "Čuma",
      grupa: "zli",
      opis: "Dolazi nepozvana, sa spiskom. Ne voli čistu kuću.",
      cena: -15,
      potez: "Došla je nepozvana i sela u prvi red. Ostali su se pomerili tri reda unazad.",
      posebno: {
        zdravlje: "Zdravstvo je preuzela lično. Čekaonice su prazne, iz pogrešnog razloga."
      },
      posledica: "Čuma je obišla kancelarije: polovina kabineta je na bolovanju, druga se pravi da nije kod kuće.",
      osobine: { govornistvo: 3, snalazljivost: 8, strpljenje: 10 },
      tabor: "noćna smena"
    },
    {
      id: "karakondzula",
      ime: "Karakondžula",
      grupa: "zli",
      opis: "Zajaše te noću i tera do zore. Radi samo u nekrštene dane.",
      cena: -11,
      potez: "Zajahala je zapisničara i terala ga do zore. Zapisnik je, začudo, uredan.",
      posebno: {
        prosveta: "Đaci noću ne izlaze. Disciplina nikad bolja, uspeh isti."
      },
      posledica: "Karakondžula je jahala celu noć: ministri su iscrpljeni, a niko se ne seća šta je izglasano.",
      osobine: { govornistvo: 4, snalazljivost: 8, strpljenje: 4 },
      tabor: "noćna smena"
    },
    {
      id: "drekavac",
      ime: "Drekavac",
      grupa: "zli",
      opis: "Dere se noću po ataru. Niko ga nije video, svi su ga čuli.",
      cena: -9,
      potez: "Na sednici nije progovorio. Dere se tek kad svi legnu.",
      posebno: {
        kultura: "Vesti se više ne čitaju, nego se deru. Gledanost raste, san opada."
      },
      posledica: "Drekavac se drao celu noć: niko nije spavao, pa je sve izglasano bez čitanja.",
      osobine: { govornistvo: 10, snalazljivost: 3, strpljenje: 2 },
      tabor: "noćna smena"
    },
    {
      id: "promaja",
      ime: "Promaja",
      grupa: "zli",
      opis: "Ubija tiho, kroz odškrinut prozor. Svaka baka vas je upozorila.",
      cena: -8,
      potez: "Neko je otvorio prozor i vrata u isto vreme. Trojica ministara su ukočena do daljeg.",
      posebno: {
        zdravlje: "Zvanično je priznata kao uzrok svih bolesti. Prozori se otvaraju samo jedan po jedan."
      },
      posledica: "Promaja je prošla kroz salu: pola vlade ne može da okrene vrat, pa se glasa samo udesno.",
      osobine: { govornistvo: 1, snalazljivost: 9, strpljenje: 10 },
      tabor: "domaće"
    },
    {
      id: "vecitivd",
      ime: "Večiti v. d.",
      grupa: "zli",
      opis: "Vršilac dužnosti od 2009. Konkurs je u pripremi.",
      cena: -6,
      potez: "Postavljen je privremeno, na šest meseci. To je bilo pre petnaest godina.",
      posebno: {
        premijer: "Vladu vodi u svojstvu vršioca dužnosti. Privremeno, već četvrti mandat."
      },
      posledica: "Večiti v. d. se ne može razrešiti: mandat mu je istekao odavno, ali niko nije raspisao konkurs.",
      neRazresiv: true,
      osobine: { govornistvo: 5, snalazljivost: 9, strpljenje: 10 },
      tabor: "sutra"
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
    { ko: ["naduvani", "kontrolor"], tekst: "Kontrolor je naduvanom liku tražio kartu. Ovaj mu je dao račun iz pekare i dugo se smejao." },
    { ko: ["stevo", "lajfkouc"], tekst: "Lajf kouč je Stevi Đubretu predložio da „otpusti kontrolu“. Stevo mu je predložio da otpusti dvorište." },
    { ko: ["burek", "lajfkouc"], tekst: "Lajf kouč je predložio burek bez testa. Burek-majstor ga je ispratio oklagijom." },
    { ko: ["sava", "bakaajvar"], tekst: "Baka sa ajvarom je u ajvar stavila beli luk. Sava Savanović od tada doručkuje u vodenici." },
    { ko: ["vecitivd", "praktikant"], tekst: "Praktikant radi posao večitog v. d. Večiti v. d. prima platu praktikanta, i svoju." },
    { ko: ["dahija", "kontrolor"], tekst: "Dahija je ubrao harač. Kontrolor mu je ipak tražio kartu, i dobio je." },
    { ko: ["portparol", "podkaster"], tekst: "Podkaster je tri sata pričao o vladi. Portparol je sve demantovao u jednoj rečenici." },
    { ko: ["analiticar", "strucnjak"], tekst: "Dežurni analitičar i stručnjak iz komentara tvrde suprotno, sa istom sigurnošću. Obojica su pogrešili." },
    { ko: ["cuma", "strucnjak"], tekst: "Stručnjak iz komentara je Čumi objasnio da ne postoji. Čuma ga je upisala na vrh spiska." },
    { ko: ["bascelik", "automat"], tekst: "Baš Čelik je tražio čašu vode. Automat mu je dao mlaku kafu i nije vratio kusur." },
    { ko: ["drekavac", "gejmer"], tekst: "Drekavac i gejmer se deru u isto vreme, od tri ujutru. Komšiluk ne zna na koga da se žali." },
    { ko: ["musa", "taksista"], tekst: "Musa Kesedžija naplaćuje prolaz drumom. Taksista geopolitičar zna prečicu, ali je i ona njegova." },
    { ko: ["investitor", "upravnik"], tekst: "Investitor je nadzidao sprat bez pitanja. Predsednik kućnog saveta je okačio obaveštenje na sprat koji ne postoji u planu." },
    { ko: ["izvrsitelj", "regal"], tekst: "Izvršitelj je popisao regal. Kristal je ostao na podu, servis za goste takođe." },
    { ko: ["promaja", "svekrva"], tekst: "Svekrva je zatvorila sve prozore. Promaja je ušla kroz ključaonicu, iz inata." },
    { ko: ["jerina", "majstor"], tekst: "Prokleta Jerina traži da bude gotovo juče. Majstor dolazi sutra. Tvrđava čeka." },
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

  /* Savezi: kad su oba lika iz para u vladi, to je jedan pun pogodak više (i poeni za ocenu). */
  savezi: [
    { ko: ["naduvani", "burek"], tekst: "Naduvani lik i burek-majstor: jedan je stalno gladan, drugi stalno peče. Idealna saradnja." },
    { ko: ["cico", "student"], tekst: "Ćićo i večiti student: zajedno imaju dvadeset dve godine studija i nijednu diplomu. Razumeju se bez reči." },
    { ko: ["baba", "konobar"], tekst: "Baba sa pijace i konobar starog kova: on naručuje, ona meri. Računi se slažu bez kalkulatora." },
    { ko: ["bakaajvar", "smederevac"], tekst: "Baka sa ajvarom i šporet smederevac: paprike se peku, vlada miriše, niko ne žuri kući." },
    { ko: ["trubac", "slavski"], tekst: "Trubač i slavski gost: jedan svira, drugi ne odlazi. Raspoloženje u vladi je na vrhuncu." },
    { ko: ["jugo", "majstor"], tekst: "Jugo 45 i majstor koji dolazi sutra: fali samo jedan deo, i jedini je koga majstor ima." },
    { ko: ["deda", "filozof"], tekst: "Deda sa kazanom i kafanski filozof: jedan toči, drugi tumači. Strategija je gotova do ponoći." },
    { ko: ["golub", "portir"], tekst: "Golub iz parka i portir: jedan gleda odozgo, drugi sa ulaza. Ništa ne promakne." },
    { ko: ["kafekuvarica", "salter"], tekst: "Kafe-kuvarica i šalterska službenica: pauza traje koliko treba, a posle nje se sve reši." },
    { ko: ["gastarbajter", "tetka"], tekst: "Gastarbajter i tetka iz Nemačke: porede sve sa „kod nas gore“. Vlada je dobila nove standarde, i lavove na ogradi." },
    { ko: ["burek", "burazer"], tekst: "Burek-majstor i burazer iz ministarstva: tender za doručak je dodeljen pre nego što je burek ohlađen." },
    { ko: ["nasradin", "student"], tekst: "Nasradin-hodža i večiti student: jedan ima priču za svaki rok, drugi rok za svaku priču." },
    { ko: ["fikus", "milje"], tekst: "Fikus i heklani milje: stoje gde su stavljeni i ne prave probleme. Najstabilniji deo vlade." },
    { ko: ["kum", "burazer"], tekst: "Kum i burazer: svaki ima čoveka, a sada imaju i jedan drugog." }
  ],

  /* Titule prema oceni (0-100): prva čiji je "najmanje" dostignut. "posebne" imaju prednost kad im je uslov ispunjen. */
  titule: {
    "poOceni": [
      {
        "najmanje": 85,
        "naziv": "Državnik",
        "tekst": "Udžbenici će pisati o vama, ovog puta lepo."
      },
      {
        "najmanje": 65,
        "naziv": "Majstor koalicije",
        "tekst": "Sastavili ste nespojivo, i to još radi."
      },
      {
        "najmanje": 45,
        "naziv": "Solidan mandatar",
        "tekst": "Struje ima, plate kasne samo malo. Kod nas je to uspeh."
      },
      {
        "najmanje": 25,
        "naziv": "Majstor privremenih rešenja",
        "tekst": "Ništa nije trajno kao vaše privremeno rešenje."
      },
      {
        "najmanje": 0,
        "naziv": "Rekorder u brzini",
        "tekst": "Najkraći mandat u istoriji. Rekord je rekord."
      }
    ],
    "posebne": {
      "dusa": {
        "naziv": "Prodao dušu",
        "tekst": "Kasa je puna, potpis je vaš, a sitna slova tek slede."
      },
      "bezVlade": {
        "naziv": "Minimalista",
        "tekst": "Pola vlade, upola manje svađe. Neki bi rekli vizionar."
      },
      "cist": {
        "naziv": "Čist kao suza",
        "tekst": "Puna vlada bez ijedne mračne sile. Niko ne zna kako ste platili."
      }
    }
  },

  /*
    Vlada dana: po jedan izazov na dan, redom po datumu. Polja: naziv, opis, i pravila:
    budzet (drugi budžet), bezGrupe (grupa koje nema), mora (lik koji mora biti u vladi),
    najviseZlih (najviše mračnih sila), mesto+grupa (na tom mestu mora biti neko iz te grupe).
  */
  izazovi: [
    {
      "naziv": "Stezanje kaiša",
      "opis": "Budžet je samo 35. Snađite se.",
      "budzet": 35
    },
    {
      "naziv": "Bez interneta",
      "opis": "Pao je server: niko sa interneta ne može u vladu.",
      "bezGrupe": "internet"
    },
    {
      "naziv": "Čiste ruke",
      "opis": "Nijedna mračna sila. Koliko mesta možete da popunite pošteno?",
      "najviseZlih": 0
    },
    {
      "naziv": "Fikus mora da ostane",
      "opis": "Fikus iz kancelarije mora biti u vladi.",
      "mora": "fikus"
    },
    {
      "naziv": "Vlada nameštaja",
      "opis": "Premijer mora biti neko za sitne pare.",
      "mesto": "premijer",
      "grupa": "sitnis"
    },
    {
      "naziv": "Kadrovi iz komšiluka",
      "opis": "Državna služba je na kolektivnom godišnjem: niko odatle ne može u vladu.",
      "bezGrupe": "kancelarija"
    },
    {
      "naziv": "Puna kasa",
      "opis": "Budžet je 70, ali najviše jedna mračna sila.",
      "budzet": 70,
      "najviseZlih": 1
    },
    {
      "naziv": "Kafe-kuvarica zna sve",
      "opis": "Kafe-kuvarica mora biti u vladi.",
      "mora": "kafekuvarica"
    },
    {
      "naziv": "Predsednik iz ulaza",
      "opis": "Predsednik mora biti iz komšiluka.",
      "mesto": "predsednik",
      "grupa": "komsiluk"
    },
    {
      "naziv": "Rebalans",
      "opis": "Budžet je 42 i nema nikoga za sitne pare.",
      "budzet": 42,
      "bezGrupe": "sitnis"
    },
    {
      "naziv": "Jugo pali iz trećeg",
      "opis": "Jugo 45 mora biti u vladi.",
      "mora": "jugo"
    },
    {
      "naziv": "Bez komšiluka",
      "opis": "Komšiluk je na slavi: niko odatle ne može u vladu.",
      "bezGrupe": "komsiluk"
    },
    {
      "naziv": "Stručna vlada",
      "opis": "Ministar zdravlja mora biti iz državne službe.",
      "mesto": "zdravlje",
      "grupa": "kancelarija"
    },
    {
      "naziv": "Dve duše",
      "opis": "Budžet je 30, a najviše dve mračne sile.",
      "budzet": 30,
      "najviseZlih": 2
    }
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
    gastarbajter: { kosa: "zalizana", bojaKose: "crna", naocare: "suncane", usta: "zubi", dodaci: ["lanac"], odeca: "#f1eee6" },
    deda: { kapa: "subara", bojaKose: "seda", brkovi: "veliki", usta: "osmeh", dodaci: ["nos"], odeca: "#5a4a3a" },
    bakaajvar: { kapa: "marama", bojaKape: "#2f6f4f", naocare: "obicne", usta: "osmeh", dodaci: ["rumenilo"], odeca: "#b5443a" },
    burek: { kapa: "kapa", bojaKape: "#fbfbf8", bojaKose: "crna", brkovi: "obicni", usta: "osmeh", odeca: "#fbfbf8" },
    slavski: { kosa: "kratka", bojaKose: "smedja", oci: "srecne", usta: "zubi", dodaci: ["nos","kravata"], odeca: "#3a4a6a" },
    trubac: { kapa: "kapa", bojaKape: "#5a6a3a", bojaKose: "crna", brkovi: "obicni", usta: "skupljena", dodaci: ["rumenilo"], odeca: "#fbfbf8" },
    kladionicar: { kapa: "kacket", bojaKape: "#2a2a2a", bojaKose: "smedja", brada: "neobrijan", oci: "umorne", usta: "mrgud", odeca: "#6a6a6a" },
    nasradin: { kapa: "turban", bojaKose: "bela", brada: "duga", oci: "srecne", usta: "osmeh", odeca: "#2f7a8a" },
    cico: { kosa: "rascupana", bojaKose: "crna", oci: "umorne", brada: "neobrijan", usta: "osmeh", odeca: "#3a6a8a" },
    stevo: { kosa: "kratka", bojaKose: "crna", brkovi: "veliki", oci: "ljute", usta: "mrgud", dodaci: ["potkosulja","lanac"] },
    naduvani: { kosa: "rascupana", bojaKose: "smedja", oci: "srecne", usta: "zubi", kapa: "kapuljaca", odeca: "#5a8a4a" },
    portparol: { kosa: "zalizana", bojaKose: "smedja", usta: "ravna", dodaci: ["kravata"], odeca: "#2a3550" },
    analiticar: { kosa: "kratka", bojaKose: "seda", naocare: "obicne", usta: "otvorena", dodaci: ["kravata"], odeca: "#4a4a5a" },
    savetnik: { kosa: "kratka", bojaKose: "crna", naocare: "suncane", usta: "smesak", dodaci: ["kravata"], odeca: "#1f1f24" },
    burazer: { kosa: "kratka", bojaKose: "crna", usta: "zubi", dodaci: ["lanac"], odeca: "#2f5d8a" },
    kafekuvarica: { kosa: "pundja", bojaKose: "ridja", usta: "osmeh", dodaci: ["rumenilo"], odeca: "#8a5a9a" },
    bolovanje: { kosa: "rascupana", bojaKose: "plava", naocare: "suncane", usta: "zubi", odeca: "#ff7a00", koza: "tamnija" },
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
    jugo: { tip: "jugo" },
    milje: { tip: "milje" },
    regal: { tip: "regal" },
    smederevac: { tip: "smederevac" },
    bojler: { tip: "bojler" },
    fjaka: { kosa: "rascupana", bojaKose: "smedja", oci: "srecne", usta: "ravna", odeca: "#8fb4e0" },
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
    rasputin: { kosa: "duga", bojaKose: "crna", brada: "duga", oci: "ljute", usta: "ravna", odeca: "#15161a", koza: "bleda" },
    bascelik: { kapa: "slem", bojaKose: "crna", brada: "puna", oci: "ljute", usta: "mrgud", dodaci: ["lanac"], odeca: "#5a5f66" },
    dahija: { kapa: "turban", bojaKose: "crna", brada: "puna", brkovi: "veliki", oci: "ljute", usta: "smesak", odeca: "#7a1f1f" },
    investitor: { kapa: "kacket", bojaKape: "#ffe500", bojaKose: "crna", naocare: "suncane", usta: "zubi", dodaci: ["kravata"], odeca: "#23262d" },
    jerina: { kosa: "duga", bojaKose: "crna", kapa: "tijara", oci: "sminka", usta: "mrgud", dodaci: ["ogrlica"], odeca: "#5a1f4a", koza: "bleda" },
    izvrsitelj: { kosa: "zalizana", bojaKose: "smedja", naocare: "obicne", usta: "ravna", dodaci: ["kravata"], odeca: "#3a3a3a" },
    musa: { kapa: "fes", bojaKose: "crna", brkovi: "dugi", oci: "ljute", usta: "mrgud", odeca: "#3a2e28", koza: "srednja" },
    sava: { koza: "samrtna", kapa: "subara", bojaKose: "seda", brkovi: "veliki", oci: "ljute", usta: "ocnjaci", odeca: "#3a2e28" },
    cuma: { koza: "samrtna", kapa: "marama", bojaKape: "#15161a", oci: "sminka", usta: "ravna", odeca: "#15161a" },
    karakondzula: { koza: "zelena", kapa: "rogovi", kosa: "rascupana", bojaKose: "crna", oci: "ljute", usta: "ocnjaci", odeca: "#2a1f1a" },
    drekavac: { koza: "samrtna", kosa: "rascupana", bojaKose: "seda", oci: "ljute", usta: "otvorena", odeca: "#4a4a4a" },
    promaja: { tip: "promaja" },
    vecitivd: { kosa: "kratka", bojaKose: "seda", oci: "umorne", usta: "ravna", dodaci: ["kravata"], odeca: "#6a6a7a" }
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
    },
    kancelarija: {
      naslov: "Vlada sa šaltera",
      tekst: "Kabinet radi od devet do jedanaest, osim tokom pauze. Za sve ostalo fali vam jedan papir."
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

  /* Hronika mandata: redovi za 1, 2, 4 i 10 godina; {pred} {prem} {neko} {jeftin} {zli} {svA} {svB} {kasa}, {a|b} = a ili b. */
  hronika: {
    "godine": [
      1,
      2,
      4,
      10
    ],
    "vlast": {
      "g1_svadja": [
        "Otkako su u istoj vladi, {svA} i {svB} sede na suprotnim krajevima stola. {pogIme|neko} ({pogMesto|vlada}) radi za oboje.",
        "{svA} i {svB} ne govore, pa poruke među njima prenosi {neko}. Poruke stižu izmenjene.",
        "Sednice traju duplo duže: {svA} i {svB} iz principa glasaju suprotno."
      ],
      "g1_slozno": [
        "Prva godina je prošla mirno, najviše zato što {losIme|neko} ({losMesto|vlada}) još nije stigao ništa da pokvari.",
        "Vladu drži {pogIme|neko} ({pogMesto|vlada}): jedini izbor koji je odmah legao na svoje mesto.",
        "Vlada radi složno. {prem} to pripisuje sebi, {pred} sebi, a {neko} je jedini koji stvarno radi.",
        "Prva godina je prošla bez afere. Niko ne zna kako, pa je osnovana komisija da to utvrdi."
      ],
      "g2_zli": [
        "Zato što je {zli} dobio mesto ({zliMesto|vlada}), svaka odluka sada ima i sitna slova.",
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
        "Mandat je izguran, najviše zahvaljujući izboru: {pogIme|neko} ({pogMesto|vlada}). Ostali su se trudili da ne smetaju.",
        "Pun mandat je odrađen. {pred} najavljuje još jedan, jer je taman naučio gde je kancelarija.",
        "Četiri godine kasnije svi su i dalje tu. Građani su se navikli, kao na rupu u ulici."
      ],
      "g10": [
        "Deset godina kasnije {pogIme|pred} ({pogMesto|vlada}) i dalje radi isti posao. Niko ne sme da ga pomeri, jer jedino to funkcioniše.",
        "Vlada je ista već deset godina. Izbori se raspisuju redovno, ali se niko drugi ne javlja.",
        "{pred} slavi deceniju na vlasti. Tortu je isekao {prem}, a parče je dobio samo {zli|neko}."
      ]
    },
    "posle": {
      "g1": [
        "Uzrok pada je zvanično utvrđen: {zli|losIme} ({zliMesto|losMesto}). Nezvanično, znalo se od prvog dana.",
        "Vlada je pala čim se videlo šta radi {losIme|neko} ({losMesto|vlada}). Niko nije bio iznenađen.",
        "Vlada je pala još prve nedelje, ali {neko} i dalje dolazi na posao. Niko mu nije javio.",
        "Od vlade je ostao samo pečat na vratima i {pred}, koji tvrdi da je sve išlo po planu."
      ],
      "g2": [
        "Istražna komisija je utvrdila uzrok pada: {losIme|neko} ({losMesto|vlada}). Komisija je zatim i sama pala.",
        "Vlade više nema. {prem} piše memoare od osamsto strana; prvih sedamsto je o tome ko je kriv.",
        "{svA|neko} i {svB|pred} su osnovali svako svoju stranku. Program im je isti, osim imena onog drugog."
      ],
      "g4": [
        "Od cele vlade pamti se samo {pogIme|neko} ({pogMesto|vlada}). Ostale više niko ne ume da nabroji.",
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

  napomena: "Ovo je šala. Većina likova su izmišljeni tipovi; mračne sile su likovi iz priča, istorije i svetske politike, prikazani kroz ono po čemu su opštepoznati, a situacije su izmišljene. Ćićo, Stevo Đubre i Naduvani lik su likovi iz Dnevnjaka (Tarzanija) i ovde su kao omaž; nismo povezani sa autorima."
};
