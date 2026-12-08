# Osobní web MarTiny Střechové — kontext pro Claude

Interaktivní inkluzivní životopis. Majitelka webu je designérka, ne programátorka: komunikuj česky, srozumitelně, bez zbytečného žargonu, a po každé změně řekni, co přesně se změnilo a kde to uvidí.

## Kde web žije

* Repozitář: GitHub `tinastrechova/CV`
* Živý web: https://martinastrechova.cz (dříve GitHub Pages `tinastrechova.github.io/CV`)
* Jediná větev je `claude/setup-personal-website-MUcyh`, ze které se nasazují GitHub Pages (doména přes soubor `CNAME`). Změny pushuj na ni.
* Po pushi se změny projeví za pár minut. Když „nic se nezměnilo“, je to skoro vždy cache: tvrdý refresh Ctrl+Shift+R nebo anonymní okno.

## Technologie a soubory

Čisté HTML + CSS + vanilla JavaScript, žádné frameworky ani build.

* `index.html` — hlavní stránka s časovou osou milníků
* `cv.html` — CV (rozbalovací sekce)
* `contacts.html` — kontakty
* `css/style.css` — všechny styly
* `js/main.js` — veškerá logika (jazyk, menu, osa, audio, renderování CV)
* `data/milniky.js` — 19 milníků, objekt `milniky = { cz: [...], en: [...] }`
* `data/cv.js` — data CV, objekt `cvData = { cz: {...}, en: {...} }`
* `assets/` — podpis.jpg, osa.jpg, hlava_1.png, hlava_2.png, stars.png, Sound.svg, Home.svg, Logo.png (favicon), portret.jpg, `grafiky/` (grafiky milníků), `audio/cz/` a `audio/aj/` (nahrávky .m4a)

## Design

* Černobílý minimalismus, bílé pozadí, černý text (kontrast 21:1), žádná šedá.
* Všude písmo Open Sans (Google Fonts).
* Záhlaví: hamburger vlevo, podpis uprostřed, přepínač CZ/EN vpravo (na mobilu jedno tlačítko).
* Menu je malý bílý obdélník vlevo nahoře pod záhlavím; při otevření se hamburger změní na křížek; přepnutí jazyka menu nezavře.
* Dekorativní hvězdy (`stars.png`): vpravo nahoře (fixní, před záhlavím) a vlevo dole; na CV a Kontaktech je spodní hvězda jen na desktopu.
* Patička: „© MarTina Střechová 2026“ (jméno se píše s velkým T: MarTina).
* Titulky karet: „MarTina Střechová“, „CV — MarTina Střechová“, „Kontakty / Contacts — MarTina Střechová“ (podle jazyka).

## Hlavní stránka

* Při načtení se zobrazí náhodný milník.
* Grafika → časová osa (`osa.jpg`) s hlavou, kterou lze táhnout myší/prstem, klikat na osu nebo ovládat šipkami → rok → (ikona zvuku) nadpis → text.
* Hlavy `hlava_1`/`hlava_2` se střídají podle milníku.
* Pozice hlavy: `left = 8% + (index / 18) * 76%` (vyladěno na hvězdičku a šipku osy).
* Instrukce „Posuň mou hlavu po ose / a objevuj můj příběh.“ je na desktopu předsazená vlevo od grafiky, na tabletu a mobilu mezi grafikou a osou.
* Audio se přehrává skrytým `<audio>` bez otevírání nového okna.
* Texty milníků obsahují HTML odkazy (`target="_blank" rel="noopener"`), vkládají se přes `innerHTML`. Texty zároveň slouží jako přepis audia.

## CV

* Kategorie 1: Vzdělání / Zkušenosti / Komunitní činnost. Sekce i položky jsou rozbalovací, ve výchozím stavu sbalené, šipka „›“ se při rozbalení otočí.
* Pořadí: v `data/cv.js` jsou položky seřazené od nejstarší po nejnovější a `renderCV()` je obrací (`.slice().reverse()`). Nové položky proto patří na konec pole, aby se na webu zobrazily nahoře.
* Kategorie 2: Jazyky, Nástroje, Kompetence (statické), Reference a Publikace (rozbalovací). Reference mají krátký popisek kurzívou a e-mail zarovnaný vpravo.
* Velký nadpis „CV“ je mimo `<main id="cv">`, protože `renderCV()` obsah `#cv` přepisuje.

## Responzivita

* Mobil: `max-width: 480px`, tablet: `481px–1024px`, desktop: `min-width: 1025px`.
* Desktopové pozice jsou pracně vyladěné. Úpravy pro mobil/tablet dávej jen do příslušných media queries a desktop neměň, pokud o to výslovně nežádá.
* Responzivitu pro zoom lupou jsme vědomě vzdali.

## Přístupnost (hotovo, neporušit)

Ovládání klávesnicí, viditelné focus styly, skip link (jen při Tab), skrytý `<h1>` na hlavní stránce, `html lang` se přepíná cs/en, osa má `role="slider"` s aria hodnotami, audio tlačítko má dynamický `aria-label`, alt texty (dekorace `alt=""`).

## Poučení z dřívější práce

* Názvy souborů bez diakritiky a speciálních znaků (`7. Kralik.svg`, ne `Králík`). Cesty se kódují `encodeURIComponent`.
* V textech v JS nepoužívej rovné uvozovky `"` uvnitř řetězců — rozbily `cv.js`. Používej typografické „ “ nebo je escapuj. Po úpravě dat ověř syntaxi (`node --check`).
* Velké změny dělej po menších krocích; dlouhé úlohy dřív padaly na timeout.
* Před úpravou si přečti aktuální CSS/HTML; selektory v CSS musí odpovídat skutečným třídám a ID (několikrát se netrefily: `.cv-spec`, `.cv2-email`, `#contacts-*`).
* Když se něco pokazí, vrať se ke konkrétnímu commitu (`git log`, `git checkout <hash> -- soubor`).

## Rozpracované / plánované

* Zvážit `<figure>` a `<figcaption>` u grafik milníků.
* Nové: aktualizace obsahu a sekce Portfolio (zatím nenavržená).
