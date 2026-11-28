// Database makanan Indonesia beserta nilai gizi per porsi.
// Sumber: TKPI (Tabel Komposisi Pangan Indonesia) & data umum.
// Nilai: kalori (kkal), karbohidrat (g), protein (g), lemak (g).

export type Makanan = {
  id: string;
  nama: string;
  satuan: string; // nama satuan porsi (mis. "centong", "butir", "potong")
  kalori: number;
  karbo: number;
  protein: number;
  lemak: number;
  kategori: string;
};

export const DAFTAR_MAKANAN: Makanan[] = [
  // ── Nasi & Karbohidrat ──────────────────────────────────────────────────
  { id: 'nasi-putih', nama: 'Nasi putih', satuan: 'centong (~100 g)', kalori: 130, karbo: 28.2, protein: 2.4, lemak: 0.3, kategori: 'Karbohidrat' },
  { id: 'nasi-merah', nama: 'Nasi merah', satuan: 'centong (~100 g)', kalori: 111, karbo: 23.5, protein: 2.6, lemak: 0.9, kategori: 'Karbohidrat' },
  { id: 'nasi-uduk', nama: 'Nasi uduk', satuan: 'porsi (~150 g)', kalori: 268, karbo: 36.4, protein: 4.7, lemak: 11.6, kategori: 'Karbohidrat' },
  { id: 'mie-kuning', nama: 'Mie kuning (matang)', satuan: 'porsi (~200 g)', kalori: 282, karbo: 54.8, protein: 8.2, lemak: 3.6, kategori: 'Karbohidrat' },
  { id: 'mie-instan', nama: 'Mie instan (1 bungkus)', satuan: 'bungkus', kalori: 356, karbo: 51.4, protein: 7.9, lemak: 13.5, kategori: 'Karbohidrat' },
  { id: 'roti-tawar', nama: 'Roti tawar', satuan: 'lembar', kalori: 72, karbo: 13.6, protein: 2.3, lemak: 0.9, kategori: 'Karbohidrat' },
  { id: 'kentang-rebus', nama: 'Kentang rebus', satuan: 'buah sedang (~150 g)', kalori: 116, karbo: 26.9, protein: 2.5, lemak: 0.1, kategori: 'Karbohidrat' },
  { id: 'singkong-rebus', nama: 'Singkong rebus', satuan: 'potong (~100 g)', kalori: 154, karbo: 36.8, protein: 1.2, lemak: 0.3, kategori: 'Karbohidrat' },
  { id: 'ubi-rebus', nama: 'Ubi jalar rebus', satuan: 'buah sedang (~100 g)', kalori: 86, karbo: 20.1, protein: 1.6, lemak: 0.1, kategori: 'Karbohidrat' },

  // ── Protein Hewani ─────────────────────────────────────────────────────
  { id: 'ayam-goreng', nama: 'Ayam goreng', satuan: 'potong (~80 g)', kalori: 211, karbo: 1.9, protein: 20.8, lemak: 13.3, kategori: 'Protein Hewani' },
  { id: 'ayam-rebus', nama: 'Ayam rebus / kukus', satuan: 'potong (~80 g)', kalori: 156, karbo: 0, protein: 22.4, lemak: 7.2, kategori: 'Protein Hewani' },
  { id: 'ikan-goreng', nama: 'Ikan goreng', satuan: 'ekor sedang (~100 g)', kalori: 186, karbo: 2.2, protein: 20.3, lemak: 10.3, kategori: 'Protein Hewani' },
  { id: 'ikan-bakar', nama: 'Ikan bakar', satuan: 'ekor sedang (~100 g)', kalori: 141, karbo: 0, protein: 22.1, lemak: 5.9, kategori: 'Protein Hewani' },
  { id: 'telur-rebus', nama: 'Telur rebus', satuan: 'butir', kalori: 77, karbo: 0.6, protein: 6.3, lemak: 5.3, kategori: 'Protein Hewani' },
  { id: 'telur-goreng', nama: 'Telur goreng / ceplok', satuan: 'butir', kalori: 109, karbo: 0.4, protein: 6.0, lemak: 9.2, kategori: 'Protein Hewani' },
  { id: 'daging-sapi', nama: 'Daging sapi (masak)', satuan: 'potong (~100 g)', kalori: 207, karbo: 0, protein: 26.3, lemak: 10.9, kategori: 'Protein Hewani' },
  { id: 'udang-goreng', nama: 'Udang goreng', satuan: 'ekor sedang (5 ekor ~60 g)', kalori: 118, karbo: 1.4, protein: 14.0, lemak: 6.3, kategori: 'Protein Hewani' },

  // ── Protein Nabati ─────────────────────────────────────────────────────
  { id: 'tempe-goreng', nama: 'Tempe goreng', satuan: 'potong (~50 g)', kalori: 108, karbo: 6.6, protein: 8.8, lemak: 5.5, kategori: 'Protein Nabati' },
  { id: 'tahu-goreng', nama: 'Tahu goreng', satuan: 'potong (~100 g)', kalori: 136, karbo: 1.6, protein: 9.7, lemak: 10.2, kategori: 'Protein Nabati' },
  { id: 'tahu-rebus', nama: 'Tahu rebus / kukus', satuan: 'potong (~100 g)', kalori: 76, karbo: 1.6, protein: 8.1, lemak: 4.6, kategori: 'Protein Nabati' },
  { id: 'kacang-tanah', nama: 'Kacang tanah goreng', satuan: 'sendok makan (~15 g)', kalori: 86, karbo: 2.8, protein: 3.8, lemak: 7.2, kategori: 'Protein Nabati' },
  { id: 'kacang-hijau', nama: 'Bubur kacang hijau', satuan: 'mangkuk (~250 g)', kalori: 180, karbo: 32.5, protein: 7.5, lemak: 2.5, kategori: 'Protein Nabati' },

  // ── Sayuran ────────────────────────────────────────────────────────────
  { id: 'bayam-rebus', nama: 'Bayam rebus', satuan: 'mangkuk (~100 g)', kalori: 24, karbo: 3.8, protein: 2.4, lemak: 0.4, kategori: 'Sayuran' },
  { id: 'kangkung', nama: 'Kangkung tumis', satuan: 'porsi (~100 g)', kalori: 44, karbo: 5.2, protein: 2.0, lemak: 1.8, kategori: 'Sayuran' },
  { id: 'wortel', nama: 'Wortel (mentah/rebus)', satuan: 'buah sedang (~80 g)', kalori: 33, karbo: 7.5, protein: 0.7, lemak: 0.2, kategori: 'Sayuran' },
  { id: 'buncis', nama: 'Buncis rebus', satuan: 'porsi (~100 g)', kalori: 35, karbo: 7.8, protein: 1.8, lemak: 0.3, kategori: 'Sayuran' },
  { id: 'kol-kukus', nama: 'Kol / kubis kukus', satuan: 'porsi (~100 g)', kalori: 25, karbo: 5.5, protein: 1.3, lemak: 0.1, kategori: 'Sayuran' },
  { id: 'lalapan', nama: 'Lalapan (mentimun+tomat)', satuan: 'porsi (~80 g)', kalori: 18, karbo: 3.8, protein: 0.8, lemak: 0.2, kategori: 'Sayuran' },

  // ── Buah-buahan ────────────────────────────────────────────────────────
  { id: 'pisang', nama: 'Pisang ambon', satuan: 'buah sedang', kalori: 99, karbo: 25.8, protein: 1.2, lemak: 0.2, kategori: 'Buah' },
  { id: 'apel', nama: 'Apel', satuan: 'buah sedang (~150 g)', kalori: 78, karbo: 20.6, protein: 0.4, lemak: 0.2, kategori: 'Buah' },
  { id: 'jeruk', nama: 'Jeruk manis', satuan: 'buah sedang', kalori: 62, karbo: 15.5, protein: 1.2, lemak: 0.1, kategori: 'Buah' },
  { id: 'semangka', nama: 'Semangka', satuan: 'potong (~200 g)', kalori: 60, karbo: 15.0, protein: 1.0, lemak: 0.2, kategori: 'Buah' },
  { id: 'pepaya', nama: 'Pepaya', satuan: 'potong (~150 g)', kalori: 60, karbo: 15.1, protein: 0.6, lemak: 0.1, kategori: 'Buah' },
  { id: 'mangga', nama: 'Mangga harum manis', satuan: 'buah sedang (~200 g)', kalori: 128, karbo: 33.6, protein: 1.6, lemak: 0.4, kategori: 'Buah' },

  // ── Minuman ───────────────────────────────────────────────────────────
  { id: 'susu-sapi', nama: 'Susu sapi segar', satuan: 'gelas (250 ml)', kalori: 150, karbo: 11.5, protein: 8.1, lemak: 8.0, kategori: 'Minuman' },
  { id: 'susu-kental', nama: 'Susu kental manis', satuan: 'sendok makan (~25 g)', kalori: 81, karbo: 13.8, protein: 2.0, lemak: 2.1, kategori: 'Minuman' },
  { id: 'teh-manis', nama: 'Teh manis', satuan: 'gelas (250 ml)', kalori: 70, karbo: 18.0, protein: 0, lemak: 0, kategori: 'Minuman' },
  { id: 'jus-jeruk', nama: 'Jus jeruk (tanpa gula)', satuan: 'gelas (250 ml)', kalori: 90, karbo: 21.0, protein: 1.3, lemak: 0.4, kategori: 'Minuman' },

  // ── Jajanan & Lainnya ────────────────────────────────────────────────
  { id: 'gorengan-tempe', nama: 'Gorengan tempe mendoan', satuan: 'potong', kalori: 130, karbo: 10.5, protein: 7.2, lemak: 7.0, kategori: 'Jajanan' },
  { id: 'bakso', nama: 'Bakso sapi', satuan: 'butir besar', kalori: 50, karbo: 2.9, protein: 4.3, lemak: 2.5, kategori: 'Jajanan' },
  { id: 'siomay', nama: 'Siomay', satuan: 'porsi (5 pcs ~150 g)', kalori: 185, karbo: 18.5, protein: 11.0, lemak: 7.5, kategori: 'Jajanan' },
  { id: 'gado-gado', nama: 'Gado-gado', satuan: 'porsi (~250 g)', kalori: 285, karbo: 25.0, protein: 10.5, lemak: 16.0, kategori: 'Jajanan' },
];

export const KATEGORI_URUTAN = ['Karbohidrat', 'Protein Hewani', 'Protein Nabati', 'Sayuran', 'Buah', 'Minuman', 'Jajanan'];

export type ItemLog = {
  id: string;
  makananId: string;
  jumlah: number; // jumlah porsi (bisa desimal, mis. 0.5)
};

export function hitungTotal(log: ItemLog[]) {
  return log.reduce(
    (acc, item) => {
      const m = DAFTAR_MAKANAN.find((x) => x.id === item.makananId);
      if (!m) return acc;
      return {
        kalori: acc.kalori + m.kalori * item.jumlah,
        karbo: acc.karbo + m.karbo * item.jumlah,
        protein: acc.protein + m.protein * item.jumlah,
        lemak: acc.lemak + m.lemak * item.jumlah,
      };
    },
    { kalori: 0, karbo: 0, protein: 0, lemak: 0 },
  );
}
