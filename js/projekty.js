// ── Projekty: přehled (projekty.html) a detail (projekt.html?id=…) ──
// Data jsou v data/projekty.js. Jazyk a menu řeší js/main.js.

(function () {
  if (typeof projekty === 'undefined') return;

  const PINNED_ID = 'cesta-magistrem'; // dočasná státnicová karta, po státnicích smazat

  const UI = {
    cz: {
      vse: 'Vše',
      pocet: n => n === 1 ? 'Zobrazen 1 projekt' : (n >= 2 && n <= 4 ? `Zobrazeny ${n} projekty` : `Zobrazeno ${n} projektů`),
      titulekPrehled: 'Projekty — MarTina Střechová',
      role: 'Role',
      stitky: 'Štítky',
      galerie: 'Galerie projektu',
      predchozi: 'Předchozí obrázek',
      dalsi: 'Další obrázek',
      snimek: (i, n) => `${i} z ${n}`,
      nenalezeno: 'Projekt nebyl nalezen.',
      dalsiProjekty: 'Další projekty',
      zpet: '‹ Zpět na projekty'
    },
    en: {
      vse: 'All',
      pocet: n => n === 1 ? '1 project shown' : `${n} projects shown`,
      titulekPrehled: 'Projects — MarTina Střechová',
      role: 'Role',
      stitky: 'Tags',
      galerie: 'Project gallery',
      predchozi: 'Previous image',
      dalsi: 'Next image',
      snimek: (i, n) => `${i} of ${n}`,
      nenalezeno: 'Project not found.',
      dalsiProjekty: 'More projects',
      zpet: '‹ Back to projects'
    }
  };

  // Projekt v daném jazyce; když chybí (státnicová karta je jen česky), vrátí českou verzi.
  function najdiProjekt(id, lang) {
    return projekty[lang].find(p => p.id === id) || projekty.cz.find(p => p.id === id) || null;
  }

  function el(tag, cls, text) {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text !== undefined) e.textContent = text;
    return e;
  }

  function nahledovyObrazek(projekt) {
    const wrap = el('div', 'projekt-karta-obrazek');
    if (projekt.obrazky && projekt.obrazky.length) {
      const img = document.createElement('img');
      img.src = projekt.obrazky[0].src;
      img.alt = ''; // název projektu je hned pod obrázkem, náhled je v kartě dekorativní
      img.loading = 'lazy';
      wrap.appendChild(img);
    } else {
      wrap.classList.add('projekt-zastupny');
      wrap.appendChild(zastupnyObsah());
    }
    return wrap;
  }

  function zastupnyObsah() {
    const img = document.createElement('img');
    img.src = 'assets/stars.png';
    img.alt = '';
    img.className = 'projekt-zastupny-hvezdy';
    return img;
  }

  function seznamStitku(stitky, cls) {
    const ul = el('ul', cls);
    stitky.forEach(s => ul.appendChild(el('li', 'projekt-stitek', s)));
    return ul;
  }

  function karta(projekt, pinned, nadpis) {
    const a = el('a', 'projekt-karta' + (pinned ? ' projekt-karta--pinned' : ''));
    a.href = 'projekt.html?id=' + encodeURIComponent(projekt.id);
    a.appendChild(nahledovyObrazek(projekt));
    const txt = el('div', 'projekt-karta-text');
    txt.appendChild(el(nadpis || 'h2', 'projekt-karta-nazev', projekt.nazev));
    txt.appendChild(el('p', 'projekt-karta-spec', projekt.specifikace));
    if (projekt.stitky.length) txt.appendChild(seznamStitku(projekt.stitky, 'projekt-stitky'));
    a.appendChild(txt);
    return a;
  }

  // ══════════ Přehled projektů ══════════
  const mrizka = document.getElementById('projekty-mrizka');
  if (mrizka) {
    const filtryBox = document.getElementById('projekty-filtry');
    const pinnedBox = document.getElementById('projekty-pinned');
    const pocetBox  = document.getElementById('projekty-pocet');
    const prazdne   = document.getElementById('projekty-prazdne');

    // Seznam štítků v pevném pořadí; vybrané se pamatují podle pořadí (nezávisle na jazyce).
    const STITKY = {
      cz: ['Výzkum', 'UX', 'XR', 'EdTech', 'Inkluze', 'Komunita', 'Spekulativní design', 'Tranzitivní design', 'AI', 'Policy', 'Prototyp', 'Umění', 'Sociální inovace'],
      en: ['Research', 'UX', 'XR', 'EdTech', 'Inclusion', 'Community', 'Speculative design', 'Transition design', 'AI', 'Policy', 'Prototype', 'Art', 'Social innovation']
    };
    const vybrane = new Set(); // indexy do STITKY

    function renderFiltry(lang) {
      filtryBox.querySelectorAll('button').forEach(b => b.remove());

      const vse = el('button', 'projekt-filtr projekt-filtr--vse', UI[lang].vse);
      vse.type = 'button';
      vse.setAttribute('aria-pressed', String(vybrane.size === 0));
      vse.addEventListener('click', () => {
        vybrane.clear();
        aktualizuj(lang);
      });
      filtryBox.appendChild(vse);

      STITKY[lang].forEach((nazev, i) => {
        const b = el('button', 'projekt-filtr', nazev);
        b.type = 'button';
        b.dataset.index = i;
        b.setAttribute('aria-pressed', String(vybrane.has(i)));
        b.addEventListener('click', () => {
          vybrane.has(i) ? vybrane.delete(i) : vybrane.add(i);
          aktualizuj(lang);
        });
        filtryBox.appendChild(b);
      });
    }

    function aktualizuj(lang) {
      filtryBox.querySelector('.projekt-filtr--vse').setAttribute('aria-pressed', String(vybrane.size === 0));
      filtryBox.querySelectorAll('.projekt-filtr[data-index]').forEach(b => {
        b.setAttribute('aria-pressed', String(vybrane.has(Number(b.dataset.index))));
      });
      renderMrizka(lang);
    }

    function renderMrizka(lang) {
      mrizka.innerHTML = '';
      const zvolene = [...vybrane].map(i => STITKY[lang][i]);
      // Víc štítků najednou = průnik: projekt musí mít všechny vybrané štítky.
      const seznam = projekty[lang].filter(p => p.id !== PINNED_ID &&
        zvolene.every(s => p.stitky.includes(s)));
      seznam.forEach(p => {
        const li = el('li', 'projekty-mrizka-polozka');
        li.appendChild(karta(p, false));
        mrizka.appendChild(li);
      });
      prazdne.hidden = seznam.length > 0;
      pocetBox.textContent = UI[lang].pocet(seznam.length);
    }

    function renderPinned(lang) {
      pinnedBox.innerHTML = '';
      // Státnicová karta je jen česky, v angličtině se nezobrazuje.
      const p = projekty[lang].find(x => x.id === PINNED_ID);
      if (p) {
        pinnedBox.appendChild(karta(p, true));
        pinnedBox.lang = 'cs';
      }
    }

    function renderPrehled(lang) {
      renderPinned(lang);
      renderFiltry(lang);
      renderMrizka(lang);
      document.title = UI[lang].titulekPrehled;
    }

    renderPrehled(currentLang);
    const origSetLang = setLang;
    setLang = function (lang) {
      origSetLang(lang);
      renderPrehled(lang);
    };
  }

  // ══════════ Detail projektu ══════════
  const obsah = document.getElementById('projekt-obsah');
  if (obsah) {
    const id = new URLSearchParams(window.location.search).get('id');

    function slider(projekt, lang) {
      const t = UI[lang];
      const polozky = [];
      (projekt.obrazky || []).forEach(o => polozky.push({ typ: 'obrazek', src: o.src, alt: o.alt }));
      // Video jde na konec, nebo za N-tý obrázek, když má v datech „zaObrazkem: N“.
      (projekt.videa || []).slice().reverse().forEach(v => {
        const polozka = { typ: 'video', url: v.url, titulek: v.titulek };
        if (v.zaObrazkem) polozky.splice(v.zaObrazkem, 0, polozka);
      });
      (projekt.videa || []).filter(v => !v.zaObrazkem).forEach(v => polozky.push({ typ: 'video', url: v.url, titulek: v.titulek }));
      if (polozky.length === 0) polozky.push({ typ: 'zastupny' });

      const region = el('section', 'projekt-slider');
      region.setAttribute('aria-roledescription', lang === 'cz' ? 'galerie' : 'carousel');
      region.setAttribute('aria-label', t.galerie);

      const okno = el('div', 'projekt-slider-okno');
      const snimky = polozky.map((p, i) => {
        const s = el('div', 'projekt-snimek');
        s.setAttribute('role', 'group');
        s.setAttribute('aria-roledescription', lang === 'cz' ? 'snímek' : 'slide');
        s.setAttribute('aria-label', t.snimek(i + 1, polozky.length));
        if (p.typ === 'obrazek') {
          const img = document.createElement('img');
          img.src = p.src;
          img.alt = p.alt || '';
          s.appendChild(img);
        } else if (p.typ === 'video') {
          const iframe = document.createElement('iframe');
          iframe.dataset.src = p.url; // načte se až při zobrazení
          iframe.title = p.titulek;
          iframe.allow = 'autoplay; fullscreen; encrypted-media; picture-in-picture';
          iframe.setAttribute('allowfullscreen', '');
          s.appendChild(iframe);
          s.classList.add('projekt-snimek--video');
        } else {
          s.classList.add('projekt-zastupny');
          s.appendChild(zastupnyObsah());
        }
        okno.appendChild(s);
        return s;
      });
      region.appendChild(okno);

      if (polozky.length > 1) {
        let aktualni = 0;
        const ovladani = el('div', 'projekt-slider-ovladani');
        const prev = el('button', 'projekt-slider-sipka');
        prev.type = 'button';
        prev.setAttribute('aria-label', t.predchozi);
        prev.classList.add('projekt-slider-sipka--zpet');
        prev.innerHTML = '<span aria-hidden="true">‹</span>';
        const next = el('button', 'projekt-slider-sipka');
        next.type = 'button';
        next.setAttribute('aria-label', t.dalsi);
        next.classList.add('projekt-slider-sipka--vpred');
        next.innerHTML = '<span aria-hidden="true">›</span>';
        // Pozice jako kroužky (prázdný = další snímek, plný = aktuální); kliknutím se přejde na snímek.
        // Tečky jsou v pásu uvnitř okénka; když se nevejdou (mobil), pás se posune tak, aby aktuální byla uprostřed.
        const tecky = el('div', 'projekt-slider-tecky');
        const pas = el('div', 'projekt-slider-tecky-pas');
        tecky.appendChild(pas);
        const tlacitkaTecek = polozky.map((_, j) => {
          const b = el('button', 'projekt-slider-tecka');
          b.type = 'button';
          b.setAttribute('aria-label', t.snimek(j + 1, polozky.length));
          b.addEventListener('click', () => ukaz(j));
          pas.appendChild(b);
          return b;
        });
        // Pro čtečky obrazovky se změna snímku dál oznamuje textem.
        const stav = el('p', 'visually-hidden');
        stav.setAttribute('aria-live', 'polite');
        ovladani.append(prev, tecky, next, stav);
        region.appendChild(ovladani);

        function ukaz(i) {
          aktualni = (i + polozky.length) % polozky.length;
          snimky.forEach((s, j) => {
            s.hidden = j !== aktualni;
            const iframe = s.querySelector('iframe');
            if (!iframe) return;
            // Video se načte až při zobrazení; při odchodu ze snímku se odpojí, takže přestane hrát.
            if (j === aktualni && !iframe.getAttribute('src')) iframe.src = iframe.dataset.src;
            if (j !== aktualni && iframe.getAttribute('src')) iframe.removeAttribute('src');
          });
          posunTecky();
          tlacitkaTecek.forEach((b, j) => {
            if (j === aktualni) b.setAttribute('aria-current', 'true');
            else b.removeAttribute('aria-current');
          });
          stav.textContent = t.snimek(aktualni + 1, polozky.length);
        }
        function posunTecky() {
          const sirka = tecky.clientWidth;
          tecky.classList.remove('dalsi-vlevo', 'dalsi-vpravo');
          if (!sirka || pas.scrollWidth <= sirka) { pas.style.transform = ''; return; }
          const b = tlacitkaTecek[aktualni];
          const stred = b.offsetLeft + b.offsetWidth / 2;
          const maxPosun = pas.scrollWidth - sirka;
          const posun = Math.max(0, Math.min(stred - sirka / 2, maxPosun));
          pas.style.transform = `translateX(${-posun}px)`;
          // Náznak, že tečky pokračují: okraj, za kterým jsou další, se rozplyne.
          if (posun > 0) tecky.classList.add('dalsi-vlevo');
          if (posun < maxPosun) tecky.classList.add('dalsi-vpravo');
        }
        window.addEventListener('resize', posunTecky);

        // Swipe prstem nebo perem na jakékoli dotykové obrazovce (mobil, tablet, dotykový notebook).
        // Pointer události fungují všude stejně; svislé posouvání stránky zůstává prohlížeči (touch-action v CSS).
        let tahX = null, tahY = null, tahId = null;
        okno.addEventListener('pointerdown', e => {
          if (e.pointerType === 'mouse') return;
          tahX = e.clientX; tahY = e.clientY; tahId = e.pointerId;
        });
        const konecTahu = e => {
          if (tahId === null || e.pointerId !== tahId) return;
          const dx = e.clientX - tahX, dy = e.clientY - tahY;
          tahId = null;
          if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) ukaz(aktualni + (dx < 0 ? 1 : -1));
        };
        okno.addEventListener('pointerup', konecTahu);
        okno.addEventListener('pointercancel', () => { tahId = null; });
        okno.querySelectorAll('img').forEach(img => { img.draggable = false; });

        prev.addEventListener('click', () => ukaz(aktualni - 1));
        next.addEventListener('click', () => ukaz(aktualni + 1));
        region.addEventListener('keydown', e => {
          if (e.target.tagName === 'IFRAME') return;
          if (e.key === 'ArrowLeft')  { e.preventDefault(); ukaz(aktualni - 1); }
          if (e.key === 'ArrowRight') { e.preventDefault(); ukaz(aktualni + 1); }
        });
        ukaz(0);
      } else {
        const iframe = okno.querySelector('iframe');
        if (iframe) iframe.src = iframe.dataset.src;
      }
      return region;
    }

    // Rozbalovací sekce (stejné chování jako v CV): tlačítko se šipkou, výchozí stav sbalený.
    function rozbalovaci(polozky) {
      const ul = el('ul', 'projekt-rozbalovaci');
      polozky.forEach((r, i) => {
        const li = el('li', 'projekt-rozbalovaci-polozka');
        const h3 = el('h3', 'projekt-rozbalovaci-nadpis');
        const btn = el('button', 'projekt-rozbalovaci-tlacitko');
        btn.type = 'button';
        btn.setAttribute('aria-expanded', 'false');
        btn.setAttribute('aria-controls', 'reflexe-' + i);
        btn.appendChild(el('span', 'projekt-rozbalovaci-sipka'));
        btn.appendChild(el('span', 'projekt-rozbalovaci-text', r.nazev));
        h3.appendChild(btn);
        const body = el('div', 'projekt-rozbalovaci-telo projekt-text');
        body.id = 'reflexe-' + i;
        body.hidden = true;
        body.innerHTML = r.text;
        btn.addEventListener('click', () => {
          const open = btn.getAttribute('aria-expanded') === 'true';
          btn.setAttribute('aria-expanded', String(!open));
          li.classList.toggle('open', !open);
          body.hidden = open;
        });
        li.append(h3, body);
        ul.appendChild(li);
      });
      return ul;
    }

    // Pod textem: tři další projekty v pořadí z přehledu (po posledním se pokračuje od začátku) a odkaz zpět.
    function dalsiProjekty(projekt, lang) {
      const t = UI[lang];
      const sekce = el('section', 'projekt-dalsi');
      sekce.lang = lang === 'cz' ? 'cs' : 'en';
      const h = el('h2', 'projekt-dalsi-nadpis', t.dalsiProjekty);
      h.id = 'projekt-dalsi-nadpis';
      sekce.setAttribute('aria-labelledby', h.id);
      sekce.appendChild(h);
      const seznam = projekty[lang].filter(p => p.id !== PINNED_ID);
      const start = seznam.findIndex(p => p.id === projekt.id) + 1; // u státnicové karty je -1 + 1 = 0
      const ul = el('ul', 'projekty-mrizka projekt-dalsi-mrizka');
      for (let i = 0; i < Math.min(3, seznam.length - (start > 0 ? 1 : 0)); i++) {
        const li = el('li', 'projekty-mrizka-polozka');
        li.appendChild(karta(seznam[(start + i) % seznam.length], false, 'h3'));
        ul.appendChild(li);
      }
      sekce.appendChild(ul);
      const zpet = el('a', 'projekt-zpet projekt-zpet--dole', t.zpet);
      zpet.href = 'projekty.html';
      sekce.appendChild(zpet);
      return sekce;
    }

    function renderDetail(lang) {
      const t = UI[lang];
      const projekt = id ? najdiProjekt(id, lang) : null;
      obsah.innerHTML = '';
      if (!projekt) {
        obsah.appendChild(el('h1', 'projekt-nazev', t.nenalezeno));
        document.title = t.titulekPrehled;
        return;
      }
      // Projekt bez překladu (státnicová karta) zůstává česky.
      const jeCesky = !projekty[lang].some(p => p.id === projekt.id) || lang === 'cz';
      obsah.lang = jeCesky ? 'cs' : 'en';

      // Hlavička: úvod (název, specifikace, role, štítky) a slider. U běžných projektů je obrázek
      // vizuálně první (CSS order), v kódu zůstává nadpis první kvůli čtečkám obrazovky.
      const hlavicka = el('div', 'projekt-hlavicka' + (projekt.id === PINNED_ID ? '' : ' projekt-hlavicka--obrazek-prvni'));
      const uvod = el('div', 'projekt-uvod');
      uvod.appendChild(el('h1', 'projekt-nazev', projekt.nazev));
      uvod.appendChild(el('p', 'projekt-spec', projekt.specifikace));
      if (projekt.role) {
        const role = el('p', 'projekt-role');
        role.appendChild(el('strong', '', t.role + ': '));
        role.appendChild(document.createTextNode(projekt.role));
        uvod.appendChild(role);
      }
      if (projekt.stitky.length) {
        const s = seznamStitku(projekt.stitky, 'projekt-stitky');
        s.setAttribute('aria-label', t.stitky);
        uvod.appendChild(s);
      }
      hlavicka.append(uvod, slider(projekt, lang));
      obsah.appendChild(hlavicka);

      if (projekt.text) {
        const text = el('div', 'projekt-text');
        text.innerHTML = projekt.text;
        obsah.appendChild(text);
      }
      (projekt.sekce || []).forEach(sekce => {
        obsah.appendChild(el('h2', 'projekt-mezinadpis', sekce.nadpis));
        if (sekce.text) {
          const text = el('div', 'projekt-text');
          text.innerHTML = sekce.text;
          obsah.appendChild(text);
        }
        if (sekce.rozbalovaci && sekce.rozbalovaci.length) obsah.appendChild(rozbalovaci(sekce.rozbalovaci));
      });

      obsah.appendChild(dalsiProjekty(projekt, lang));
      document.title = projekt.nazev + ' — MarTina Střechová';
    }

    renderDetail(currentLang);
    const origSetLang = setLang;
    setLang = function (lang) {
      origSetLang(lang);
      renderDetail(lang);
    };
  }
})();
