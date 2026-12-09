import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

import { baca, tulis, KEY } from './storage';

// Pengingat hanya untuk Android dan iOS. Di web semua fungsi di bawah tidak melakukan apa-apa.
export const notifDidukung = Platform.OS !== 'web';
const SALURAN = 'pengingat-diet';

if (notifDidukung) {
  try {
    Notifications.setNotificationHandler({
      handleNotification: async () => ({
        shouldPlaySound: false,
        shouldSetBadge: false,
        shouldShowBanner: true,
        shouldShowList: true,
      }),
    });
  } catch {
    // Abaikan jika modul notifikasi tidak tersedia di lingkungan saat ini.
  }
}

// Error diberi nama tahap agar mudah dilacak (izin atau penjadwalan).
const galat = (tahap: string, e: unknown) =>
  new Error(`Gagal ${tahap}: ${e instanceof Error ? e.message : String(e)}`);

export async function mintaIzin() {
  if (!notifDidukung) return false;
  if (Platform.OS === 'android') {
    // Saluran dibuat sebelum meminta izin agar dialog izin Android 13 muncul.
    await Notifications.setNotificationChannelAsync(SALURAN, {
      name: 'Pengingat Diet',
      importance: Notifications.AndroidImportance.DEFAULT,
    });
  }
  const { status } = await Notifications.requestPermissionsAsync();
  return status === 'granted';
}

function jadwalkanHarian(judul: string, isi: string, hour: number, minute: number) {
  return Notifications.scheduleNotificationAsync({
    content: { title: judul, body: isi },
    trigger: { type: Notifications.SchedulableTriggerInputTypes.DAILY, hour, minute, channelId: SALURAN },
  });
}

export async function matikanPengingat() {
  if (!notifDidukung) return;
  const ids = await baca<string[]>(KEY.notifId, []);
  await Promise.all(ids.map((id) => Notifications.cancelScheduledNotificationAsync(id)));
  await tulis(KEY.notifId, []);
}

// Jadwal: menu pagi 07:00, check-in sore 19:00, peringatan terakhir 21:00.
export async function aktifkanPengingat() {
  if (!notifDidukung) return false;

  let izin = false;
  try {
    izin = await mintaIzin();
  } catch (e) {
    throw galat('meminta izin', e);
  }
  if (!izin) return false;

  try {
    await matikanPengingat();
    const ids = [
      await jadwalkanHarian('Selamat pagi', 'Menu diet hari ini sudah siap. Yuk mulai.', 7, 0),
      await jadwalkanHarian('Sudah check-in hari ini?', 'Catat apa yang sudah Anda jalankan hari ini.', 19, 0),
      await jadwalkanHarian('Pengingat terakhir', 'Sempatkan check-in sebelum hari berganti.', 21, 0),
    ];
    await tulis(KEY.notifId, ids);
  } catch (e) {
    throw galat('menjadwalkan pengingat', e);
  }
  return true;
}

export async function pengingatAktif() {
  if (!notifDidukung) return false;
  return (await baca<string[]>(KEY.notifId, [])).length > 0;
}
