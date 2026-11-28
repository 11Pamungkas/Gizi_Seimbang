export type JenisKelamin = 'pria' | 'wanita';
export type Aktivitas = 'jarang' | 'ringan' | 'sedang' | 'berat';
export type Tujuan = 'turun' | 'naik' | 'jaga';
export type Status = 'selesai' | 'sebagian' | 'terlewat' | 'jeda';

export type Profil = {
  nama: string;
  jenisKelamin: JenisKelamin;
  usia: number;
  tinggi: number; // cm
  berat: number; // kg
  aktivitas: Aktivitas;
  hamilMenyusui?: boolean;
  penyakit?: string[]; // contoh: ['Diabetes', 'Hipertensi']
};

export type Program = {
  tujuan: Tujuan;
  targetBerat: number;
  beratAwal: number; // berat saat program dibuat
  tanggalMulai: string; // YYYY-MM-DD, waktu lokal
  durasiMinggu: number;
  targetKalori: number;
  makro: { karbohidrat: number; protein: number; lemak: number }; // gram/hari
};

export type ItemCheckin = {
  sarapan: boolean;
  makanSiang: boolean;
  makanMalam: boolean;
  air: boolean;
  olahraga: boolean;
};

export type Checkin = {
  tanggal: string;
  status: Status;
  persen: number; // 0-100
  item?: ItemCheckin;
  catatan?: string;
};

export type BeratLog = { tanggal: string; berat: number };
