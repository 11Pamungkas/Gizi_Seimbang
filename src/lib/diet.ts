import type { Aktivitas, JenisKelamin, Profil, Tujuan } from './types';

// File ini terpisah dari gizi.ts (kalkulator di halaman Kebutuhan) agar tidak saling menimpa.

export const OPSI_AKTIVITAS: { id: Aktivitas; label: string; faktor: number }[] = [
  { id: 'jarang', label: 'Jarang bergerak', faktor: 1.2 },
  { id: 'ringan', label: 'Ringan', faktor: 1.375 },
  { id: 'sedang', label: 'Sedang', faktor: 1.55 },
  { id: 'berat', label: 'Aktif', faktor: 1.725 },
];

export const OPSI_TUJUAN: { id: Tujuan; label: string }[] = [
  { id: 'turun', label: 'Turunkan' },
  { id: 'jaga', label: 'Jaga' },
  { id: 'naik', label: 'Naikkan' },
];

export const OPSI_PENYAKIT = ['Diabetes', 'Hipertensi', 'Jantung', 'Ginjal', 'Asam urat'];

const faktorAktivitas = (a: Aktivitas) => OPSI_AKTIVITAS.find((o) => o.id === a)?.faktor ?? 1.55;

// Mifflin-St Jeor
export function hitungBMR(p: Pick<Profil, 'jenisKelamin' | 'berat' | 'tinggi' | 'usia'>) {
  const dasar = 10 * p.berat + 6.25 * p.tinggi - 5 * p.usia;
  return Math.round(p.jenisKelamin === 'pria' ? dasar + 5 : dasar - 161);
}

export const hitungTDEE = (p: Profil) => Math.round(hitungBMR(p) * faktorAktivitas(p.aktivitas));

export function hitungBMI(berat: number, tinggiCm: number) {
  const m = tinggiCm / 100;
  return Math.round((berat / (m * m)) * 10) / 10;
}

export function statusBMI(bmi: number) {
  if (bmi < 18.5) return 'Kurus';
  if (bmi < 25) return 'Normal';
  if (bmi < 30) return 'Gemuk';
  return 'Obesitas';
}

const MIN_KALORI: Record<JenisKelamin, number> = { wanita: 1200, pria: 1500 };

export function hitungTargetKalori(p: Profil, tujuan: Tujuan) {
  const tdee = hitungTDEE(p);
  const target = tujuan === 'turun' ? tdee - 400 : tujuan === 'naik' ? tdee + 400 : tdee;
  return Math.max(Math.round(target), tujuan === 'turun' ? MIN_KALORI[p.jenisKelamin] : 0);
}

// Karbo 55%, protein 20%, lemak 25% (karbo dan protein 4 kkal/g, lemak 9 kkal/g)
export function hitungMakro(kalori: number) {
  return {
    karbohidrat: Math.round((kalori * 0.55) / 4),
    protein: Math.round((kalori * 0.2) / 4),
    lemak: Math.round((kalori * 0.25) / 9),
  };
}

export type Skrining = { aman: boolean; peringatan: string[]; blokir?: string };

export function skriningKeamanan(p: Profil, tujuan: Tujuan): Skrining {
  const peringatan: string[] = [];
  const bmi = hitungBMI(p.berat, p.tinggi);

  if (p.usia < 18)
    return { aman: false, peringatan, blokir: 'Program diet untuk usia di bawah 18 tahun sebaiknya dengan pendampingan dokter atau ahli gizi.' };
  if (p.hamilMenyusui)
    return { aman: false, peringatan, blokir: 'Ibu hamil atau menyusui sebaiknya berkonsultasi dengan dokter sebelum diet.' };
  if (tujuan === 'turun' && bmi < 18.5)
    return { aman: false, peringatan, blokir: 'BMI Anda tergolong kurus, sehingga program menurunkan berat badan tidak disarankan.' };

  if (p.penyakit && p.penyakit.length > 0) {
    peringatan.push('Anda memiliki kondisi kesehatan tertentu. Konsultasikan program ini dengan dokter atau ahli gizi.');
  }
  peringatan.push('Bukan pengganti saran dokter atau ahli gizi.');
  return { aman: true, peringatan };
}

// Angka desimal dari isian: menerima koma atau titik.
export const parseAngka = (s: string) => Number(s.replace(',', '.'));
export const formatAngka = (n: number, desimal = 1) => n.toFixed(desimal).replace('.', ',');

// Saran lama program: sekitar 0,5 kg per minggu.
export const saranDurasi = (selisihKg: number) => Math.max(1, Math.ceil(Math.abs(selisihKg) / 0.5));

export type FormProgram = {
  usia: string;
  tinggi: string;
  berat: string;
  tujuan: Tujuan;
  targetBerat: string;
  durasi: string;
};

export function validasiForm(f: FormProgram): Partial<Record<keyof FormProgram, string>> {
  const e: Partial<Record<keyof FormProgram, string>> = {};
  const usia = Number(f.usia);
  const tinggi = Number(f.tinggi);
  const berat = parseAngka(f.berat);
  const target = parseAngka(f.targetBerat);
  const durasi = Number(f.durasi);

  if (!f.usia) e.usia = 'Isi usia';
  else if (usia < 5 || usia > 100) e.usia = '5-100 tahun';
  if (!f.tinggi) e.tinggi = 'Isi tinggi';
  else if (tinggi < 100 || tinggi > 230) e.tinggi = '100-230 cm';
  if (!f.berat) e.berat = 'Isi berat';
  else if (!(berat >= 25 && berat <= 300)) e.berat = '25-300 kg';

  if (f.tujuan !== 'jaga') {
    if (!f.targetBerat) e.targetBerat = 'Isi target berat';
    else if (!(target > 0)) e.targetBerat = 'Angka tidak valid';
    else if (!e.berat && !e.tinggi) {
      if (f.tujuan === 'turun' && target >= berat) e.targetBerat = 'Harus lebih kecil dari berat sekarang';
      else if (f.tujuan === 'naik' && target <= berat) e.targetBerat = 'Harus lebih besar dari berat sekarang';
      else if (f.tujuan === 'turun' && hitungBMI(target, tinggi) < 18.5) e.targetBerat = 'Target terlalu rendah untuk tinggi badan Anda';
    }
  }

  if (!f.durasi) e.durasi = 'Isi lama program';
  else if (durasi < 1 || durasi > 104) e.durasi = '1-104 minggu';
  else if (f.tujuan !== 'jaga' && !e.berat && !e.targetBerat && f.targetBerat) {
    if (Math.abs(berat - target) / durasi > 1) e.durasi = 'Terlalu cepat. Perpanjang agar maksimal 1 kg per minggu';
  }
  return e;
}
