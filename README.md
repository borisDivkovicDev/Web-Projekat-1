# Web-Projekat-1
Prvi projekat iz novog kurikuluma (2026/2027) iz predmeta "Web programiranje". 

# WP_PROJEKAT_1 — IPI Akademija i Student Fun Zone

Projekat iz predmeta **Web programiranje** (2026/2027): nadograđena stranica
IPI Akademija sa sekcijom **Student Fun Zone** koja sadrži 6 interaktivnih
stranica — Bingo, Kviz, Whiteboard, Visual Board, Kanban i Akvarijum.

Tehnologije: čisti HTML, CSS i JavaScript (bez frameworka).

## Pokretanje

1. Otvoriti folder u VS Code.
2. Kliknuti desnim tastom na `index.html` → **Open with Live Server**
   (ili bilo koji lokalni HTTP server).
3. Otvoriti u browseru `http://127.0.0.1:5500/index.html`.
4. U lijevom meniju kliknuti **Student Fun Zone ▾** i odabrati stranicu.

> Preporuka: koristiti HTTP server (Live Server) umjesto `file://`,
> jer iframe i izvoz (PNG/PDF) rade pouzdanije preko HTTP-a.

## Funkcionalnosti

### Shell (IPI Akademija)
- Lijevi meni sa padajućim menijem **Student Fun Zone** (6 stavki).
- Stranice se učitavaju unutar shell-a (iframe u `.srednji`), čime se
  čuvaju zaglavlje, meni i podnožje.
- Vlastiti CSS (`css/custom.css`): plavi IPI identitet, centriran logo,
  trodijelni kontakt bar, foto pozadina, plava dugmad.

### Student Fun Zone stranice
- **Bingo** — 5×5 tabela, izvoz u PDF.
- **Kviz** — 5 pitanja (radio + checkbox), provjera odgovora sa bodovanjem
  i označavanjem tačnih/netočnih, izvoz u PDF.
- **Whiteboard** — crtanje na canvas (pointer events), boja, debljina,
  gumica, brisanje, izvoz u PDF.
- **Visual Board** — ljepljive bilješke: dodavanje, prevlačenje (drag),
  uređivanje teksta, promjena boje, brisanje, izvoz u PDF.
- **Kanban** — 3 kolone (Za uraditi / U toku / Završeno), dodavanje
  zadataka, drag & drop između kolona, uređivanje teksta, brisanje,
  brojači po koloni, izvoz u PDF (landscape).
- **Akvarijum** — dodavanje riba i dekoracija (emoji), prevlačenje i
  brisanje, promjena boje vode, izvoz u PNG i PDF.

### Bonus (Akvarijum)
- **Zone staništa** — svaka riba pripada zoni (površina / sredina / dno);
  prevlačenje je ograničeno na njenu zonu.
- **Animacija plivanja** — CSS keyframes njihanje, nasumično trajanje i
  faza po ribi; pauza dok se riba prevlači.
- **Mjehurići** — JS-om generisani mjehurići koji se penju CSS animacijom
  i sami se uklanjaju.

## Struktura projekta

index.html — shell (Početna)
srce.html — O IPI-ju
tecajevi.html — Kursevi
raspored.html — Raspored
prijava.html — Prijava
css/
tekst.css, oblikovanje.css, pozicioniranje.css — postojeći stilovi
funzone.css — dropdown, iframe, funzone-mode
custom.css — vlastiti stil (plavi identitet, pozadina)
javascript/
funzone.js — inject dropdowna + iframe loader
funzone/
bingo.html, kviz.html, whiteboard.html,
visualboard.html, kanban.html, akvarijum.html
css/ (bingo.css, kviz.css, whiteboard.css, visualboard.css,
kanban.css, akvarijum.css)
js/ (bingo.js, kviz.js, whiteboard.js, visualboard.js,
kanban.js, akvarijum.js)
slike/ — postojeći resursi (logo, ikone)
fontovi/ — postojeći fontovi


## Biblioteke i izvori resursa

- **html2canvas 1.4.1** — https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js
- **jsPDF 2.5.1 (UMD)** — https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js
- **Google Fonts — Raleway** — https://fonts.googleapis.com (u `css/custom.css`)
- **Foto pozadina** — Unsplash, https://images.unsplash.com/photo-1522202176988-66273c2fd55f (u `css/custom.css`)
- **Emoji** — standardni Unicode emoji (🐟 🐠 🐡 🦈 🐙 🦀 🌿 🪸 🪨 🐚); nisu korištene eksterne slike za ribu/dekoracije.
- Logo, ikone i ostale slike su postojeći materijali iz projekta/vježbi.

## Poznata ograničenja

- `mailto:` / Gmail compose ne mogu automatski priložiti PDF — otvaraju
  klijent sa popunjenim poljima, a fajl se prilaže ručno.
- Izvoz PNG/PDF zavisi od `html2canvas` renderovanja (emoji i CSS
  animacije se "zamrznu" u trenutku snimanja).