/**
 * Trabzon Rehberi - Ortak Uygulama Scripti
 * Mobil hamburger menu kontrolu ve localStorage destekli 3'lu tema gecisi
 * (Aydinlik Mod, Karanlik Mod, Bordo-Mavi Mod)
 */

const TEMA_ANAHTARI = 'trabzon_rehberi_tema';
const TEMALAR = ['aydinlik', 'karanlik', 'bordo-mavi'];

const TEMA_ETIKETLERI = {
  aydinlik: 'Tema: Aydınlık',
  karanlik: 'Tema: Karanlık',
  'bordo-mavi': 'Tema: Bordo-Mavi'
};

/**
 * Secili temayi body sinif listesine uygular ve buton metnini gunceller.
 * @param {string} tema - 'aydinlik', 'karanlik' veya 'bordo-mavi'
 * @param {HTMLButtonElement | null} temaButonu
 */
function temayiUygula(tema, temaButonu) {
  const gecerliTema = TEMALAR.includes(tema) ? tema : 'aydinlik';

  document.body.classList.remove('karanlik-mod', 'bordo-mavi-mod');

  if (gecerliTema === 'karanlik') {
    document.body.classList.add('karanlik-mod');
  } else if (gecerliTema === 'bordo-mavi') {
    document.body.classList.add('bordo-mavi-mod');
  }

  if (temaButonu) {
    temaButonu.textContent = TEMA_ETIKETLERI[gecerliTema];
    temaButonu.setAttribute(
      'aria-label',
      `Aktif ${TEMA_ETIKETLERI[gecerliTema]}. Tema değiştirmek için tıklayın.`
    );
  }
}

/**
 * localStorage'dan kayitli temayi yukler ve tema butonuna tiklama olayi baglar.
 */
function temaSisteminiBaslat() {
  const temaButonu = document.getElementById('tema-degistir');
  let aktifTema = localStorage.getItem(TEMA_ANAHTARI) || 'aydinlik';

  if (!TEMALAR.includes(aktifTema)) {
    aktifTema = 'aydinlik';
  }

  temayiUygula(aktifTema, temaButonu);

  if (!temaButonu) {
    return;
  }

  temaButonu.addEventListener('click', () => {
    const mevcutIndex = TEMALAR.indexOf(aktifTema);
    const sonrakiIndex = (mevcutIndex + 1) % TEMALAR.length;
    aktifTema = TEMALAR[sonrakiIndex];

    temayiUygula(aktifTema, temaButonu);
    localStorage.setItem(TEMA_ANAHTARI, aktifTema);
  });
}

/**
 * Mobilde acilip kapanan hamburger menu etkilesimini yonetir.
 */
function mobilMenuyuBaslat() {
  const menuButonu = document.getElementById('menu-toggle');
  const anaNav = document.getElementById('ana-menu');

  if (!menuButonu || !anaNav) {
    return;
  }

  const menuyuKapat = () => {
    anaNav.classList.remove('acik');
    menuButonu.setAttribute('aria-expanded', 'false');
    menuButonu.textContent = 'Menü';
  };

  menuButonu.addEventListener('click', () => {
    const acikMi = anaNav.classList.toggle('acik');
    menuButonu.setAttribute('aria-expanded', String(acikMi));
    menuButonu.textContent = acikMi ? 'Kapat' : 'Menü';
  });

  const navBaglantilari = anaNav.querySelectorAll('a');
  navBaglantilari.forEach((baglanti) => {
    baglanti.addEventListener('click', menuyuKapat);
  });

  document.addEventListener('keydown', (olay) => {
    if (olay.key === 'Escape' && anaNav.classList.contains('acik')) {
      menuyuKapat();
      menuButonu.focus();
    }
  });
}

document.addEventListener('DOMContentLoaded', () => {
  temaSisteminiBaslat();
  mobilMenuyuBaslat();
});
