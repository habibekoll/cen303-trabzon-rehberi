/**
 * Trabzon Rehberi - Kesfet Sayfasi Scripti
 * data/mekanlar.json dosyasindan fetch + async/await ile veri ceker,
 * yukleniyor/hata durumlarini gosterir ve createElement + textContent ile
 * dinamik mekan/lezzet kartlari olusturur.
 */

const VERI_YOLU = 'data/mekanlar.json';

/**
 * Durum mesajini ve durum sinifini guvenli sekilde gunceller.
 * @param {HTMLElement} durumElemani
 * @param {string} metin
 * @param {'yukleniyor' | 'hata' | 'hazir'} tip
 */
function durumMesajiAyarla(durumElemani, metin, tip) {
  if (!durumElemani) {
    return;
  }

  durumElemani.classList.remove('yukleniyor', 'hata', 'hazir');
  durumElemani.classList.add(tip);
  durumElemani.textContent = metin;
}

/**
 * Tek bir mekan/lezzet verisinden anlamsal article karti olusturur.
 * Tum metinler guvenli kodlama geregi textContent ile yazilir.
 * @param {object} mekan
 * @returns {HTMLElement}
 */
function mekanKartiOlustur(mekan) {
  const kart = document.createElement('article');
  kart.className = 'mekan-karti';
  kart.setAttribute('data-id', mekan.id);

  // Gorsel alani
  const gorselKapsayici = document.createElement('div');
  gorselKapsayici.className = 'mekan-gorsel-kapsayici';

  const gorsel = document.createElement('img');
  gorsel.src = mekan.gorsel;
  gorsel.alt = mekan.alt;
  gorsel.className = 'mekan-gorsel';
  gorsel.loading = 'lazy';
  gorselKapsayici.appendChild(gorsel);

  // Kart icerigi
  const icerik = document.createElement('div');
  icerik.className = 'mekan-icerik';

  const ustSatir = document.createElement('div');
  ustSatir.className = 'mekan-ust';

  const kategoriEtiketi = document.createElement('span');
  kategoriEtiketi.className = `mekan-etiket etiket-${mekan.kategori}`;
  kategoriEtiketi.textContent = mekan.kategoriEtiketi;

  const ilceEtiketi = document.createElement('span');
  ilceEtiketi.className = 'mekan-ilce';
  ilceEtiketi.textContent = mekan.ilce;

  ustSatir.appendChild(kategoriEtiketi);
  ustSatir.appendChild(ilceEtiketi);

  const baslik = document.createElement('h3');
  baslik.textContent = mekan.ad;

  const ozet = document.createElement('p');
  ozet.className = 'mekan-ozet';
  ozet.textContent = mekan.ozet;

  const ipucu = document.createElement('p');
  ipucu.className = 'mekan-ipucu';
  const ipucuBaslik = document.createElement('strong');
  ipucuBaslik.textContent = 'İpucu: ';
  ipucu.appendChild(ipucuBaslik);
  ipucu.appendChild(document.createTextNode(mekan.ipucu));

  const altSatir = document.createElement('div');
  altSatir.className = 'mekan-alt';

  const sure = document.createElement('span');
  sure.className = 'mekan-sure';
  sure.textContent = `Süre: ${mekan.ziyaretSuresi}`;

  altSatir.appendChild(sure);

  icerik.appendChild(ustSatir);
  icerik.appendChild(baslik);
  icerik.appendChild(ozet);
  icerik.appendChild(ipucu);
  icerik.appendChild(altSatir);

  kart.appendChild(gorselKapsayici);
  kart.appendChild(icerik);

  return kart;
}

/**
 * Verilen mekan dizisini CSS Grid kapsayicina render eder.
 * @param {HTMLElement} listeElemani
 * @param {Array<object>} mekanlar
 */
function kartlariListele(listeElemani, mekanlar) {
  listeElemani.replaceChildren();

  const parca = document.createDocumentFragment();
  mekanlar.forEach((mekan) => {
    parca.appendChild(mekanKartiOlustur(mekan));
  });

  listeElemani.appendChild(parca);
}

/**
 * Hata durumunda ekranda yeniden deneme butonu olusturur.
 * @param {HTMLElement} listeElemani
 * @param {Function} yenidenDeneCallback
 */
function hataKartiGoster(listeElemani, yenidenDeneCallback) {
  listeElemani.replaceChildren();

  const kutu = document.createElement('div');
  kutu.className = 'hata-kutusu';

  const mesaj = document.createElement('p');
  mesaj.textContent = 'Veriler yüklenemedi. Dosyayı doğrudan açtıysanız VS Code Live Server veya yerel sunucu üzerinden çalıştırın.';

  const tekrarBtn = document.createElement('button');
  tekrarBtn.type = 'button';
  tekrarBtn.className = 'tekrar-btn';
  tekrarBtn.textContent = 'Tekrar Dene';
  tekrarBtn.addEventListener('click', yenidenDeneCallback);

  kutu.appendChild(mesaj);
  kutu.appendChild(tekrarBtn);
  listeElemani.appendChild(kutu);
}

/**
 * JSON veri setini fetch ve async/await ile ceker.
 */
async function mekanlariYukle() {
  const durumElemani = document.getElementById('durum-mesaji');
  const listeElemani = document.getElementById('mekan-listesi');

  if (!durumElemani || !listeElemani) {
    return;
  }

  durumMesajiAyarla(durumElemani, 'Trabzon mekanları ve lezzetleri yükleniyor...', 'yukleniyor');

  try {
    const yanit = await fetch(VERI_YOLU);

    if (!yanit.ok) {
      throw new Error(`HTTP hata kodu: ${yanit.status}`);
    }

    const veriler = await yanit.json();

    if (!Array.isArray(veriler) || veriler.length === 0) {
      durumMesajiAyarla(durumElemani, 'Gösterilecek mekan bulunamadı.', 'hazir');
      listeElemani.replaceChildren();
      return;
    }

    kartlariListele(listeElemani, veriler);
    durumMesajiAyarla(
      durumElemani,
      `Toplam ${veriler.length} mekan ve yöresel lezzet listeleniyor.`,
      'hazir'
    );
  } catch (hata) {
    console.error('Mekan verileri alınırken hata oluştu:', hata);
    durumMesajiAyarla(
      durumElemani,
      'Mekan verileri yüklenirken bir hata oluştu.',
      'hata'
    );
    hataKartiGoster(listeElemani, mekanlariYukle);
  }
}

document.addEventListener('DOMContentLoaded', () => {
  mekanlariYukle();
});
