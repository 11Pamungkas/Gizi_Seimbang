// Status tema yang dipakai bersama oleh palet warna dan penerjemah gaya.
// Diubah oleh TemaProvider sebelum layar dirender, jadi gaya selalu mengikuti tema aktif.
let gelap = false;

export const sedangGelap = () => gelap;
export const aturGelap = (nilai: boolean) => {
  gelap = nilai;
};
