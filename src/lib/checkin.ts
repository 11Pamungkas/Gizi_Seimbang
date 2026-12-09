import { bacaCheckins, tulis, KEY } from './storage';
import type { BeratLog, Checkin, ItemCheckin, Program, Status } from './types';

// ---------- Tanggal (waktu lokal, format YYYY-MM-DD). Jangan pakai toISOString (UTC). ----------
export function formatTanggal(d: Date) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const t = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${t}`;
}
export const hariIni = () => formatTanggal(new Date());

export function parseTanggal(s: string) {
  const [y, m, d] = s.split('-').map(Number);
  return new Date(y, m - 1, d);
}
export function tambahHari(s: string, n: number) {
  const d = parseTanggal(s);
  d.setDate(d.getDate() + n);
  return formatTanggal(d);
}
export const selisihHari = (a: string, b: string) =>
  Math.round((parseTanggal(b).getTime() - parseTanggal(a).getTime()) / 86400000);

// ---------- Status dari checklist ----------
export function hitungPersen(item: ItemCheckin) {
  const nilai = Object.values(item);
  return Math.round((nilai.filter(Boolean).length / nilai.length) * 100);
}
export function statusDariPersen(persen: number): Status {
  if (persen === 100) return 'selesai';
  if (persen > 0) return 'sebagian';
  return 'terlewat';
}

// ---------- Penyimpanan ----------
export const ambilCheckins = bacaCheckins;
const urut = (a: Checkin, b: Checkin) => a.tanggal.localeCompare(b.tanggal);

export async function simpanCheckin(c: Checkin) {
  const semua = await ambilCheckins();
  const lain = semua.filter((x) => x.tanggal !== c.tanggal); // satu check-in per hari
  await tulis(KEY.checkins, [...lain, c].sort(urut));
}

export async function hapusCheckin(tanggal: string) {
  const semua = await ambilCheckins();
  await tulis(KEY.checkins, semua.filter((x) => x.tanggal !== tanggal));
}

export async function simpanChecklist(tanggal: string, item: ItemCheckin, catatan?: string) {
  const persen = hitungPersen(item);
  // Hari ini yang dikosongkan lagi belum "terlewat": harinya belum selesai.
  if (persen === 0 && tanggal === hariIni()) return hapusCheckin(tanggal);
  await simpanCheckin({ tanggal, status: statusDariPersen(persen), persen, item, catatan });
}

export const setJeda = (tanggal: string, catatan?: string) =>
  simpanCheckin({ tanggal, status: 'jeda', persen: 0, catatan });

// Hari yang lewat tanpa check-in (dari tanggal mulai sampai kemarin) ditandai "terlewat".
export async function tandaiHariTerlewat(program: Program) {
  if (!program?.tanggalMulai || !/^\d{4}-\d{2}-\d{2}$/.test(program.tanggalMulai)) return;
  const semua = await ambilCheckins();
  const ada = new Set(semua.map((c) => c.tanggal));
  const kemarin = tambahHari(hariIni(), -1);
  const baru: Checkin[] = [];
  for (let t = program.tanggalMulai; t <= kemarin; t = tambahHari(t, 1)) {
    if (!ada.has(t)) baru.push({ tanggal: t, status: 'terlewat', persen: 0 });
  }
  if (baru.length) await tulis(KEY.checkins, [...semua, ...baru].sort(urut));
}

// Hanya data sejak program dimulai yang dihitung.
export const dataProgram = (data: Checkin[], program: Program) => data.filter((c) => c.tanggal >= program.tanggalMulai);

// ---------- Statistik ----------
// Kepatuhan = rata-rata persen semua hari. Hari "jeda" tidak dihitung.
export function hitungKepatuhan(data: Checkin[]) {
  const dihitung = data.filter((c) => c.status !== 'jeda');
  if (!dihitung.length) return 0;
  return Math.round(dihitung.reduce((a, c) => a + c.persen, 0) / dihitung.length);
}

// Streak = hari berturut-turut "selesai"; jeda tidak memutus. Hari ini yang belum selesai tidak memutus streak.
export function hitungStreak(data: Checkin[]) {
  const peta = new Map(data.map((c) => [c.tanggal, c.status]));
  let t = hariIni();
  if (peta.get(t) !== 'selesai' && peta.get(t) !== 'jeda') t = tambahHari(t, -1);
  let streak = 0;
  while (peta.has(t)) {
    const s = peta.get(t);
    if (s === 'selesai') streak++;
    else if (s !== 'jeda') break;
    t = tambahHari(t, -1);
  }
  return streak;
}

export function terlewatBerturut(data: Checkin[]) {
  const peta = new Map(data.map((c) => [c.tanggal, c.status]));
  let t = tambahHari(hariIni(), -1);
  let n = 0;
  while (peta.get(t) === 'terlewat') {
    n++;
    t = tambahHari(t, -1);
  }
  return n;
}

export function ambilNHariTerakhir(data: Checkin[], n: number) {
  const peta = new Map(data.map((c) => [c.tanggal, c]));
  return Array.from({ length: n }, (_, i) => {
    const t = tambahHari(hariIni(), -(n - 1 - i));
    return { tanggal: t, status: (peta.get(t)?.status ?? 'kosong') as Status | 'kosong' };
  });
}

// ---------- Evaluasi ----------
export function evaluasi(data: Checkin[], berat: BeratLog[], program: Program) {
  if (!data.length) return 'Mulai dengan satu check-in hari ini. Langkah kecil sudah berarti.';

  const tujuhHari = data.filter((c) => c.tanggal > tambahHari(hariIni(), -7));
  const kepatuhan = hitungKepatuhan(tujuhHari);
  const berturut = terlewatBerturut(data);

  if (berturut >= 3)
    return 'Sudah 3 hari atau lebih terlewat. Tidak apa-apa, mulai lagi hari ini. Perlu menyesuaikan program atau mengambil jeda?';
  if (kepatuhan < 50)
    return 'Kepatuhan minggu ini masih rendah. Apa kendalanya: menu sulit, tidak sempat, atau bosan? Coba pilih menu yang lebih mudah.';

  if (kepatuhan >= 80) {
    const terakhir = berat.length ? berat[berat.length - 1].berat : null;
    if (terakhir !== null) {
      const awal = program.beratAwal;
      const benar = program.tujuan === 'turun' ? terakhir < awal : program.tujuan === 'naik' ? terakhir > awal : true;
      if (!benar)
        return 'Kepatuhan sudah bagus, tetapi berat badan belum berubah. Pertimbangkan menghitung ulang target kalori di tab Program.';
      return 'Kerja bagus! Kepatuhan tinggi dan progres sesuai arah. Lanjutkan program.';
    }
    return 'Kepatuhan Anda bagus. Timbang berat badan seminggu sekali agar progresnya terlihat.';
  }
  return 'Terus pertahankan. Konsistensi adalah kunci.';
}
