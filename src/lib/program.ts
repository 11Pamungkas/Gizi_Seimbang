import { AKTIVITAS, type Form } from '@/lib/gizi';

// Perkiraan umum. 1 kg lemak tubuh kira-kira setara 7.700 kkal.
const KKAL_PER_KG = 7700;
const DEFISIT_SASARAN = 500; // sekitar 0,5 kg per minggu

export function validasiProgram(f: Form, turun: string): string | undefined {
  if (!turun) return 'Isi target';
  const k = Number(turun);
  if (k < 1) return 'Minimal 1 kg';
  if (k > 30) return 'Maksimal 30 kg';
  const t = Number(f.tinggi);
  const b = Number(f.berat);
  if (t && b) {
    const minSehat = 18.5 * (t / 100) ** 2;
    if (b - k < minSehat) return `Terlalu rendah. Berat sehat minimal sekitar ${Math.ceil(minSehat)} kg`;
  }
  return undefined;
}

export function hitungProgram(f: Form, turun: number) {
  const b = Number(f.berat);
  const t = Number(f.tinggi);
  const u = Number(f.usia);
  const akt = AKTIVITAS.find((a) => a.id === f.aktivitas) ?? AKTIVITAS[2];

  const bmr = 10 * b + 6.25 * t - 5 * u + (f.gender === 'L' ? 5 : -161);
  const tdee = bmr * akt.faktor;

  // Kalori tidak boleh di bawah BMR maupun batas minimal umum.
  const lantai = Math.max(bmr, f.gender === 'L' ? 1500 : 1200);
  const kaloriIdeal = tdee - DEFISIT_SASARAN;
  const kalori = Math.max(kaloriIdeal, lantai);
  const defisit = Math.max(0, tdee - kalori);
  const kgPerMinggu = (defisit * 7) / KKAL_PER_KG;
  const bisa = kgPerMinggu >= 0.1;

  return {
    tdee,
    kalori,
    defisit,
    dibatasi: kaloriIdeal < lantai,
    kgPerMinggu,
    bisa,
    minggu: bisa ? Math.ceil(turun / kgPerMinggu) : 0,
    targetBerat: b - turun,
    proteinG: Math.min(b * 1.2, (kalori * 0.3) / 4),
    karboG: (kalori * 0.55) / 4,
  };
}

// Pembakaran kalori = MET x berat (kg) x durasi (jam). Nilai MET adalah perkiraan umum.
export interface Olahraga {
  nama: string;
  kali: number;
  menit: number;
  met: number;
  tips: string;
}

export const OLAHRAGA: Olahraga[] = [
  { nama: 'Jalan cepat', kali: 5, menit: 40, met: 4.3, tips: 'Mudah dimulai tanpa alat. Langkah cukup cepat sampai napas lebih berat tapi masih bisa bicara.' },
  { nama: 'Jogging ringan atau bersepeda', kali: 2, menit: 30, met: 7, tips: 'Mulai dengan selang-seling jalan dan lari kecil jika belum terbiasa.' },
  { nama: 'Latihan kekuatan di rumah', kali: 3, menit: 25, met: 3.5, tips: 'Squat, push up, dan plank. Menjaga otot agar yang turun adalah lemak, bukan otot.' },
  { nama: 'Peregangan atau yoga ringan', kali: 3, menit: 15, met: 2.5, tips: 'Membantu pemulihan dan mengurangi pegal setelah olahraga.' },
];

export const kkalSesi = (o: Olahraga, berat: number) => Math.round((o.met * berat * o.menit) / 60);

export const PROGRAM_MAKAN = {
  utamakan: [
    'Nasi merah, ubi, atau jagung rebus dengan porsi terukur',
    'Lauk yang dikukus, dipepes, atau dipanggang: ikan, ayam tanpa kulit, tempe, tahu',
    'Sayur sekitar separuh piring, misalnya bayam, kangkung, dan buncis',
    'Buah segar sebagai camilan: pepaya, jeruk, pisang',
    'Air putih yang cukup sepanjang hari',
  ],
  batasi: [
    'Gorengan dan masakan bersantan kental',
    'Minuman manis: teh manis, es kopi susu, sirup',
    'Camilan kemasan dan kue manis',
    'Nasi porsi besar di malam hari',
    'Menambah nasi dan lauk berkali-kali tanpa menakar',
  ],
};
