import { sedangGelap } from './tema-state';

// Palet hijau dan putih. `merah` hanya untuk pesan kesalahan dan peringatan.
const DASAR = {
  kertas: '#F4FAF6',
  putih: '#FFFFFF',
  tinta: '#10291A',
  abu: '#5C7364',
  garis: '#DCE8E0',
  hijau: '#1E9E57',
  hijauTua: '#14773F',
  hijauMuda: '#D8F0E0',
  merah: '#C0392B',
  merahMuda: '#FBEAE8',
  emas: '#E0A526',
  lemak: '#9A998F',
};
type Palet = typeof DASAR;

// Mode putih: kontras lebih tegas daripada palet dasar (halaman tidak silau, garis dan teks tidak pudar).
const TERANG: Partial<Palet> = {
  kertas: '#EAF0EB',
  tinta: '#0B1F13',
  abu: '#3E5546',
  garis: '#B8CABD',
  hijauMuda: '#CFE8D8',
  merahMuda: '#F8DAD6',
};

// Mode hitam: latar hampir hitam dengan sedikit rona hijau.
// putih dan hijau sengaja tidak diubah: putih dipakai sebagai teks di atas hijau.
const GELAP: Partial<Palet> = {
  kertas: '#070E0A',
  tinta: '#E8F3EA',
  abu: '#9DB5A5',
  garis: '#22372B',
  hijauTua: '#6FD79B',
  hijauMuda: '#14301F',
  merah: '#FF8A7A',
  merahMuda: '#331A17',
};

// K selalu mengembalikan warna sesuai tema yang aktif saat dibaca.
export const K = new Proxy(DASAR, {
  get(target, prop: string) {
    const kunci = prop as keyof Palet;
    const pilihan = sedangGelap() ? GELAP : TERANG;
    return pilihan[kunci] ?? target[kunci];
  },
}) as Palet;

export const R = { pil: 999, kotak: 14, kartu: 20, kecil: 12 };

export const BAYANG = '0 2px 12px rgba(16, 41, 26, 0.12)';
