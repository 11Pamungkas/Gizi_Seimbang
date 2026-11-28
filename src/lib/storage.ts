import AsyncStorage from "@react-native-async-storage/async-storage";

import type { BeratLog, Checkin } from "./types";

export async function baca<T>(key: string, fallback: T): Promise<T> {
  try {
    const raw = await AsyncStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback; // data rusak atau kosong: jangan crash
  }
}

export async function tulis<T>(key: string, value: T): Promise<void> {
  try {
    await AsyncStorage.setItem(key, JSON.stringify(value));
  } catch (e) {
    // Penyimpanan penuh atau tidak tersedia: aplikasi tetap jalan, tapi catat di konsol.
    console.warn(`Gagal menyimpan "${key}"`, e);
  }
}

export const KEY = {
  profil: "profil",
  program: "program",
  checkins: "checkins",
  berat: "berat",
  notifId: "notif_ids",
  panduan: "panduan_sembunyi",
  tema: "tema",
};

// Daftar yang bukan array dianggap kosong, dan entri yang bentuknya salah dibuang,
// supaya data rusak tidak membuat layar crash.
async function bacaDaftar<T>(
  key: string,
  sah: (x: unknown) => boolean,
): Promise<T[]> {
  const data = await baca<unknown>(key, []);
  return Array.isArray(data) ? (data.filter(sah) as T[]) : [];
}

const TANGGAL = /^\d{4}-\d{2}-\d{2}$/;
const STATUS = ["selesai", "sebagian", "terlewat", "jeda"];

export const bacaCheckins = () =>
  bacaDaftar<Checkin>(KEY.checkins, (x) => {
    const c = x as Partial<Checkin> | null;
    return (
      !!c &&
      typeof c.tanggal === "string" &&
      TANGGAL.test(c.tanggal) &&
      typeof c.status === "string" &&
      STATUS.includes(c.status) &&
      typeof c.persen === "number"
    );
  });

export const bacaBerat = () =>
  bacaDaftar<BeratLog>(KEY.berat, (x) => {
    const b = x as Partial<BeratLog> | null;
    return (
      !!b &&
      typeof b.tanggal === "string" &&
      TANGGAL.test(b.tanggal) &&
      typeof b.berat === "number" &&
      b.berat > 0
    );
  });

// Untuk pengembangan: hapus semua data aplikasi.
export async function resetSemuaData() {
  await AsyncStorage.multiRemove(Object.values(KEY));
}
