// ============================================================
// LV3 - JavaScript
// Zadatak 1: Dohvat i prikaz podataka iz movies.csv
// Zadatak 2: Filtriranje i pretraživanje
// Zadatak 3: Košarica za posudbu
// ============================================================

let sviFilmovi = [];
let kosarica = [];

// ZADATAK 1 - Dohvat i parsiranje CSV-a

fetch('movies.csv')
  .then(res => res.text())
  .then(csv => {
    const rezultat = Papa.parse(csv, {
      header: true,
      skipEmptyLines: true
    });

    sviFilmovi = rezultat.data.map(film => ({
      naslov: film['Naslov']?.trim() || '',
      zanr: film['Zanr']?.trim() || '',
      godina: Number(film['Godina']),
      trajanje: Number(film['Trajanje_min']),
      ocjena: parseFloat(film['Ocjena']),
      reziser: film['Rezisery']?.trim() || '',
      zemlja: film['Zemlja_porijekla']?.trim() || ''
    }));

    prikaziTablicu(sviFilmovi.slice(0, 30));

    populirajZanrove(sviFilmovi);
  })
  .catch(err => {
    console.error('Greška pri dohvaćanju CSV-a:', err);
  });

// ZADATAK 1 - Prikaz filmova u tablici

function prikaziTablicu(filmovi) {
  const tbody = document.querySelector('#filmovi-csv-tablica tbody');
  tbody.innerHTML = '';

  if (filmovi.length === 0) {
    tbody.innerHTML = `
      <tr>
        <td colspan="6" style="text-align:center; padding: 2rem; color: var(--color-text-muted);">
          Nema filmova koji odgovaraju odabranim filterima.
        </td>
      </tr>`;
    return;
  }

  filmovi.forEach((film, i) => {
    const row = document.createElement('tr');
    row.innerHTML = `
      <td>${i + 1}</td>
      <td><strong>${film.naslov}</strong></td>
      <td>${film.godina}</td>
      <td><span class="genre-badge">${film.zanr}</span></td>
      <td>${film.trajanje} min</td>
      <td><span class="ocjena-badge">${film.ocjena.toFixed(1)}</span></td>
      <td>
        <button class="btn-kosarica" onclick="dodajUKosaricu(${i}, this)" data-idx="${i}">
          + Dodaj
        </button>
      </td>
    `;
    tbody.appendChild(row);
  });

  window.trenutnoFilmovi = filmovi;
}

// ZADATAK 2 - Filtriranje

function populirajZanrove(filmovi) {
  const select = document.getElementById('filter-zanr');
  const sviZanrovi = new Set();

  filmovi.forEach(film => {
    film.zanr.split(',').forEach(z => sviZanrovi.add(z.trim()));
  });

  [...sviZanrovi].sort().forEach(zanr => {
    const opt = document.createElement('option');
    opt.value = zanr;
    opt.textContent = zanr;
    select.appendChild(opt);
  });
}

// Ažuriranje prikaza vrijednosti slidera za ocjenu
const ocjenaSlider = document.getElementById('filter-ocjena');
const ocjenaDisplay = document.getElementById('ocjena-vrijednost');
if (ocjenaSlider) {
  ocjenaSlider.addEventListener('input', () => {
    ocjenaDisplay.textContent = parseFloat(ocjenaSlider.value).toFixed(1);
  });
}

// Ažuriranje prikaza vrijednosti slidera za godinu
const godinaSlider = document.getElementById('filter-godina');
const godinaDisplay = document.getElementById('godina-vrijednost');
if (godinaSlider) {
  godinaSlider.addEventListener('input', () => {
    godinaDisplay.textContent = godinaSlider.value;
  });
}

// Glavna funkcija filtriranjaaaaaaaaaaaaaaaaaaaaaaaaaaaa
function filtriraj() {
  const zanr = document.getElementById('filter-zanr').value.trim();
  const naslovSearch = document.getElementById('filter-naslov').value.trim().toLowerCase();
  const minOcjena = parseFloat(document.getElementById('filter-ocjena').value);
  const maxGodina = parseInt(document.getElementById('filter-godina').value);

  const filtrirani = sviFilmovi.filter(film => {
    // Filter 1: Žanr (dropdown)
    const zanrMatch = !zanr || film.zanr.toLowerCase().includes(zanr.toLowerCase());

    // Filter 2: Naslov (text search)
    const naslovMatch = !naslovSearch || film.naslov.toLowerCase().includes(naslovSearch);

    // Filter 3: Minimalna ocjena (range slider)
    const ocjenaMatch = film.ocjena >= minOcjena;

    // Filter 4: Maksimalna godina (range slider)
    const godinaMatch = film.godina <= maxGodina;

    return zanrMatch && naslovMatch && ocjenaMatch && godinaMatch;
  });

  prikaziTablicu(filtrirani);

  // Prikaz broja rezultata
  const info = document.getElementById('rezultati-info');
  if (info) {
    info.textContent = `Prikazano ${filtrirani.length} od ${sviFilmovi.length} filmova`;
  }
}

function resetFiltera() {
  document.getElementById('filter-zanr').value = '';
  document.getElementById('filter-naslov').value = '';
  document.getElementById('filter-ocjena').value = 8.5;
  document.getElementById('filter-godina').value = 2024;
  ocjenaDisplay.textContent = '8.5';
  godinaDisplay.textContent = '2024';
  prikaziTablicu(sviFilmovi.slice(0, 30));
  document.getElementById('rezultati-info').textContent = `Prikazano ${sviFilmovi.length} od ${sviFilmovi.length} filmova`;
}

document.getElementById('btn-filtriraj')?.addEventListener('click', filtriraj);
document.getElementById('btn-reset')?.addEventListener('click', resetFiltera);

document.getElementById('filter-naslov')?.addEventListener('input', filtriraj);

// ZADATAK 3 - Košarica za posudbu

function dodajUKosaricu(idx, btn) {
  const film = window.trenutnoFilmovi?.[idx];
  if (!film) return;

  const postoji = kosarica.find(f => f.naslov === film.naslov);
  if (postoji) {
    prikaziObavijest('Film je već u košarici!', 'warning');
    return;
  }

  kosarica.push(film);
  btn.textContent = '✓ Dodano';
  btn.classList.add('btn-dodano');
  btn.disabled = true;

  osvjeziKosaricu();
  prikaziObavijest(`"${film.naslov}" dodan u košaricu!`, 'success');
}

function ukloniIzKosarice(idx) {
  const uklonjeni = kosarica[idx];
  kosarica.splice(idx, 1);
  osvjeziKosaricu();
  prikaziObavijest(`"${uklonjeni.naslov}" uklonjen iz košarice.`, 'info');

  osvjeziGumbeUTablici();
}

function osvjeziGumbeUTablici() {
  const gumbi = document.querySelectorAll('.btn-kosarica');
  gumbi.forEach(btn => {
    const idx = parseInt(btn.dataset.idx);
    const film = window.trenutnoFilmovi?.[idx];
    if (!film) return;
    const uKosarici = kosarica.find(f => f.naslov === film.naslov);
    if (!uKosarici) {
      btn.textContent = '+ Dodaj';
      btn.classList.remove('btn-dodano');
      btn.disabled = false;
    }
  });
}

function osvjeziKosaricu() {
  const lista = document.getElementById('lista-kosarice');
  const broja = document.getElementById('kosarica-broj');
  const prazna = document.getElementById('kosarica-prazna');

  if (broja) broja.textContent = kosarica.length;

  if (!lista) return;
  lista.innerHTML = '';

  if (kosarica.length === 0) {
    if (prazna) prazna.style.display = 'block';
    return;
  }

  if (prazna) prazna.style.display = 'none';

  kosarica.forEach((film, idx) => {
    const li = document.createElement('li');
    li.className = 'kosarica-item';
    li.innerHTML = `
      <div class="kosarica-film-info">
        <span class="kosarica-naslov">${film.naslov}</span>
        <span class="kosarica-meta">${film.godina} • ${film.zanr}</span>
      </div>
      <button class="btn-ukloni" onclick="ukloniIzKosarice(${idx})" title="Ukloni film">✕</button>
    `;
    lista.appendChild(li);
  });
}

// Potvrda posudbe
document.getElementById('btn-potvrdi')?.addEventListener('click', () => {
  if (kosarica.length === 0) {
    prikaziObavijest('Košarica je prazna! Dodajte filmove prije potvrde.', 'warning');
    return;
  }

  const poruka = `Uspješno ste dodali ${kosarica.length} ${kosarica.length === 1 ? 'film' : 'filma'} u svoju košaricu za vikend maraton!`;
  prikaziObavijest(poruka, 'success');

  // Reset košarice
  kosarica = [];
  osvjeziKosaricu();
  osvjeziGumbeUTablici();
});


document.getElementById('btn-toggle-kosarica')?.addEventListener('click', () => {
  const aside = document.getElementById('kosarica-aside');
  aside?.classList.toggle('kosarica-open');
});

// Toast obavijest

function prikaziObavijest(poruka, tip = 'info') {
  const container = document.getElementById('toast-container');
  if (!container) return;

  const toast = document.createElement('div');
  toast.className = `toast toast-${tip}`;
  toast.textContent = poruka;
  container.appendChild(toast);

  setTimeout(() => {
    toast.classList.add('toast-fade');
    setTimeout(() => toast.remove(), 400);
  }, 3000);
}
