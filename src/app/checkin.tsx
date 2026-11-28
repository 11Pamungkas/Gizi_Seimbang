import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useState } from 'react';
import { Alert, Linking, StyleSheet, Text, View } from 'react-native';

import { Bagian, Disclaimer, Kartu, Layar, Peringatan, Ubin, useLebar } from '@/components/layar';
import { Tekan } from '@/components/tekan';
import {
  ambilCheckins,
  ambilNHariTerakhir,
  dataProgram,
  evaluasi,
  hapusCheckin,
  hariIni,
  hitungKepatuhan,
  hitungStreak,
  parseTanggal,
  selisihHari,
  setJeda,
  simpanChecklist,
  tambahHari,
  tandaiHariTerlewat,
} from '@/lib/checkin';
import { aktifkanPengingat, matikanPengingat, notifDidukung, pengingatAktif } from '@/lib/notifikasi';
import { baca, bacaBerat, resetSemuaData, tulis, KEY } from '@/lib/storage';
import type { Checkin, ItemCheckin, Profil, Program } from '@/lib/types';
import { K, R } from '@/lib/warna';

const KOSONG: ItemCheckin = { sarapan: false, makanSiang: false, makanMalam: false, air: false, olahraga: false };
const LABEL: Record<keyof ItemCheckin, string> = {
  sarapan: 'Sarapan sesuai menu',
  makanSiang: 'Makan siang sesuai menu',
  makanMalam: 'Makan malam sesuai menu',
  air: 'Minum air cukup (8 gelas)',
  olahraga: 'Olahraga atau aktivitas fisik',
};
const WARNA = {
  selesai: K.hijau,
  sebagian: '#E0A92B',
  terlewat: K.merah,
  jeda: '#9AA6A0',
  kosong: K.garis,
};
const NAMA_STATUS = { selesai: 'Selesai', sebagian: 'Sebagian', terlewat: 'Terlewat', jeda: 'Jeda', kosong: 'Belum' };

// Alat uji, hanya tampil saat mode pengembangan (__DEV__).
function PanelDev({ program, onUbah }: { program: Program; onUbah: () => void }) {
  const [yakin, setYakin] = useState(false);
  const mundur = async () => {
    await tulis(KEY.program, { ...program, tanggalMulai: tambahHari(hariIni(), -3) });
    onUbah();
  };
  const reset = async () => {
    if (!yakin) {
      setYakin(true);
      return;
    }
    await matikanPengingat();
    await resetSemuaData();
    setYakin(false);
    onUbah();
  };
  return (
    <Kartu>
      <Text style={s.kartuJudul}>Alat pengembangan</Text>
      <Text style={s.catatan}>Hanya tampil saat mode pengembangan.</Text>
      <Tekan onPress={mundur} skala={0.97} style={s.devTombol}>
        <Text style={s.devTeks}>Mulai program 3 hari lalu (uji hari terlewat)</Text>
      </Tekan>
      <Tekan onPress={async () => console.log(await ambilCheckins())} skala={0.97} style={s.devTombol}>
        <Text style={s.devTeks}>Catat check-in ke konsol</Text>
      </Tekan>
      <Tekan onPress={reset} skala={0.97} style={s.devTombol}>
        <Text style={[s.devTeks, yakin && { color: K.merah }]}>
          {yakin ? 'Yakin hapus semua data? Tekan lagi' : 'Hapus semua data'}
        </Text>
      </Tekan>
    </Kartu>
  );
}

export default function CheckinScreen() {
  const lebar = useLebar();
  const router = useRouter();
  const [program, setProgram] = useState<Program | null>(null);
  const [nama, setNama] = useState('');
  const [data, setData] = useState<Checkin[]>([]);
  const [item, setItem] = useState<ItemCheckin>(KOSONG);
  const [saran, setSaran] = useState('');
  const [pengingat, setPengingat] = useState(false);
  const [pesanNotif, setPesanNotif] = useState('');

  const muat = useCallback(async () => {
    const p = await baca<Program | null>(KEY.program, null);
    setProgram(p);
    setNama((await baca<Profil | null>(KEY.profil, null))?.nama ?? '');
    if (!p) {
      setData([]);
      return;
    }
    await tandaiHariTerlewat(p); // hari yang terlewat tanpa check-in
    const semua = dataProgram(await ambilCheckins(), p);
    const logs = (await bacaBerat())
      .filter((l) => l.tanggal >= p.tanggalMulai)
      .sort((a, b) => a.tanggal.localeCompare(b.tanggal));
    setData(semua);
    setItem(semua.find((c) => c.tanggal === hariIni())?.item ?? KOSONG);
    setSaran(evaluasi(semua, logs, p));
    setPengingat(await pengingatAktif());
  }, []);

  useFocusEffect(
    useCallback(() => {
      muat();
    }, [muat]),
  );

  const hariIniData = data.find((c) => c.tanggal === hariIni());
  const dijeda = hariIniData?.status === 'jeda';

  const toggle = async (k: keyof ItemCheckin) => {
    if (dijeda) return;
    const baru = { ...item, [k]: !item[k] };
    setItem(baru);
    await simpanChecklist(hariIni(), baru);
    await muat();
  };
  const tandaiSemua = async () => {
    if (dijeda) return;
    const penuh: ItemCheckin = { sarapan: true, makanSiang: true, makanMalam: true, air: true, olahraga: true };
    setItem(penuh);
    await simpanChecklist(hariIni(), penuh);
    await muat();
  };
  const ambilJeda = async () => {
    await setJeda(hariIni());
    await muat();
  };
  const batalJeda = async () => {
    await hapusCheckin(hariIni());
    await muat();
  };
  const ubahPengingat = async () => {
    setPesanNotif('');
    if (pengingat) {
      Alert.alert('Matikan pengingat?', 'Anda tidak akan menerima pengingat harian lagi. Bisa diaktifkan kembali kapan saja.', [
        { text: 'Batal', style: 'cancel' },
        {
          text: 'Matikan',
          style: 'destructive',
          onPress: async () => {
            await matikanPengingat();
            setPengingat(false);
          },
        },
      ]);
      return;
    }
    try {
      const ok = await aktifkanPengingat();
      setPengingat(ok);
      if (ok) {
        Alert.alert(
          'Pengingat harian aktif',
          'Anda akan diingatkan setiap hari:\n\n07.00  menu pagi\n19.00  check-in sore\n21.00  pengingat terakhir',
        );
      } else {
        setPesanNotif('Izin notifikasi belum diberikan.');
        Alert.alert(
          'Izin notifikasi diperlukan',
          'Pengingat belum bisa diaktifkan karena izin notifikasi belum diberikan. Anda bisa mengaktifkannya di pengaturan perangkat.',
          [
            { text: 'Nanti', style: 'cancel' },
            { text: 'Buka pengaturan', onPress: () => Linking.openSettings() },
          ],
        );
      }
    } catch (e) {
      console.warn('Pengingat gagal diaktifkan', e);
      const pesan = e instanceof Error ? e.message : String(e);
      Alert.alert('Pengingat gagal diaktifkan', `${pesan}\n\nKirimkan pesan ini ke pengembang agar bisa diperbaiki.`);
    }
  };

  if (!program) {
    return (
      <Layar judul="Check-in harian" sub="Catat apa yang sudah Anda jalankan hari ini.">
        <Kartu>
          <Text style={s.kartuJudul}>Belum ada program</Text>
          <Text style={s.catatan}>Buat program diet terlebih dahulu agar check-in harian bisa dimulai.</Text>
          <Tekan onPress={() => router.push('/program')} skala={0.96} style={s.tombolPinggir}>
            <Text style={s.tombolPinggirTeks}>Buat program</Text>
          </Tekan>
        </Kartu>
      </Layar>
    );
  }

  const hariKe = Math.min(selisihHari(program.tanggalMulai, hariIni()) + 1, program.durasiMinggu * 7);
  const tanggalTeks = new Date().toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long' });
  const selesai = data.filter((c) => c.status === 'selesai').length;
  const hari14 = ambilNHariTerakhir(data, 14);

  const kiri = (
    <View style={lebar ? s.kolom : undefined}>
      {nama ? <Text style={s.sapa}>Halo, {nama}</Text> : null}
      <Text style={s.tanggal}>{tanggalTeks}</Text>
      <Text style={s.catatan}>Hari ke-{hariKe} dari {program.durasiMinggu * 7}</Text>

      <View style={{ marginTop: 14, gap: 10 }}>
        {(Object.keys(LABEL) as (keyof ItemCheckin)[]).map((k) => (
          <Tekan key={k} onPress={() => toggle(k)} skala={0.97} style={[s.item, item[k] && s.itemOn, dijeda && { opacity: 0.5 }]}>
            <View style={[s.cek, item[k] && s.cekOn]}>{item[k] ? <Text style={s.cekTanda}>✓</Text> : null}</View>
            <Text style={[s.itemTeks, item[k] && { fontWeight: '700' }]}>{LABEL[k]}</Text>
          </Tekan>
        ))}
      </View>

      <Tekan onPress={tandaiSemua} skala={0.97} style={s.jeda}>
        <Text style={s.jedaTeks}>Tandai semua selesai</Text>
      </Tekan>
      {dijeda ? (
        <Peringatan lembut>
          Hari ini dijeda, jadi tidak dihitung ke kepatuhan. Istirahat juga bagian dari program.
        </Peringatan>
      ) : null}
      <Tekan onPress={dijeda ? batalJeda : ambilJeda} skala={0.97} style={s.jeda}>
        <Text style={s.jedaTeks}>{dijeda ? 'Batalkan jeda hari ini' : 'Ambil jeda hari ini (sakit atau bepergian)'}</Text>
      </Tekan>
    </View>
  );

  const kanan = (
    <View style={lebar ? s.kolom : undefined}>
      <View style={s.baris3}>
        <Ubin label="Kepatuhan" angka={`${hitungKepatuhan(data)}%`} sub="semua hari" />
        <Ubin label="Streak" angka={String(hitungStreak(data))} sub="hari berturut" />
        <Ubin label="Selesai" angka={String(selesai)} sub="hari penuh" />
      </View>

      <Bagian>14 hari terakhir</Bagian>
      <View style={s.kalender}>
        {hari14.map((h) => (
          <View key={h.tanggal} style={[s.sel, { backgroundColor: WARNA[h.status] }, h.tanggal === hariIni() && s.selHariIni]}>
            <Text style={[s.selTeks, h.status === 'kosong' && { color: K.abu }]}>{parseTanggal(h.tanggal).getDate()}</Text>
          </View>
        ))}
      </View>
      <View style={s.legenda}>
        {(Object.keys(WARNA) as (keyof typeof WARNA)[]).map((st) => (
          <View key={st} style={s.legendaItem}>
            <View style={[s.legendaTitik, { backgroundColor: WARNA[st] }]} />
            <Text style={s.legendaTeks}>{NAMA_STATUS[st]}</Text>
          </View>
        ))}
      </View>

      <Kartu>
        <Text style={s.kartuJudul}>Evaluasi minggu ini</Text>
        <Text style={s.saran}>{saran}</Text>
      </Kartu>

      <Kartu>
        <Text style={s.kartuJudul}>Pengingat harian</Text>
        {notifDidukung ? (
          <>
            <Text style={s.catatan}>Menu pagi 07.00, check-in sore 19.00, dan pengingat terakhir 21.00.</Text>
            <Tekan onPress={ubahPengingat} skala={0.96} style={pengingat ? s.tombolPinggir : s.tombolIsi}>
              <Text style={pengingat ? s.tombolPinggirTeks : s.tombolIsiTeks}>
                {pengingat ? 'Matikan pengingat' : 'Aktifkan pengingat harian'}
              </Text>
            </Tekan>
            {pesanNotif ? <Text style={s.galat}>{pesanNotif}</Text> : null}
          </>
        ) : (
          <Text style={s.catatan}>Pengingat hanya tersedia di aplikasi mobile.</Text>
        )}
      </Kartu>
    </View>
  );

  return (
    <Layar judul="Check-in harian" sub="Centang apa yang sudah Anda jalankan. Tidak sempurna pun tidak apa-apa.">
      {lebar ? (
        <View style={[s.dua, { marginTop: 20 }]}>
          {kiri}
          {kanan}
        </View>
      ) : (
        <View style={{ marginTop: 20 }}>
          {kiri}
          {kanan}
        </View>
      )}
      {__DEV__ && <PanelDev program={program} onUbah={muat} />}
      <Disclaimer />
    </Layar>
  );
}

const s = StyleSheet.create({
  dua: { flexDirection: 'row', gap: 48, alignItems: 'flex-start' },
  kolom: { flex: 1, minWidth: 0 },
  baris3: { flexDirection: 'row', gap: 10, marginTop: 20 },
  tanggal: { fontSize: 20, fontWeight: '800', color: K.tinta, textTransform: 'capitalize' },
  sapa: { fontSize: 26, fontWeight: '900', letterSpacing: -0.5, color: K.hijauTua, marginBottom: 2 },
  catatan: { fontSize: 13, lineHeight: 19, color: K.abu, marginTop: 4 },
  galat: { fontSize: 12, color: K.merah, marginTop: 8 },
  kartuJudul: { fontSize: 16, fontWeight: '800', color: K.tinta },
  saran: { fontSize: 15, lineHeight: 22, color: K.tinta, marginTop: 8 },

  item: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14, borderRadius: R.kotak, borderWidth: 1.5, borderColor: K.garis, backgroundColor: K.putih },
  itemOn: { borderColor: K.hijau, backgroundColor: K.hijauMuda },
  itemTeks: { flex: 1, fontSize: 15, color: K.tinta },
  cek: { width: 24, height: 24, borderRadius: 12, borderWidth: 2, borderColor: K.abu, alignItems: 'center', justifyContent: 'center' },
  cekOn: { borderColor: K.hijau, backgroundColor: K.hijau },
  cekTanda: { color: K.putih, fontSize: 14, fontWeight: '900' },
  jeda: { paddingVertical: 14, alignItems: 'center', marginTop: 8 },
  jedaTeks: { fontSize: 13, fontWeight: '600', color: K.abu, textDecorationLine: 'underline' },

  kalender: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 12 },
  sel: { width: 38, height: 38, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  selHariIni: { borderWidth: 2.5, borderColor: K.tinta },
  selTeks: { fontSize: 13, fontWeight: '700', color: K.putih },
  legenda: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, marginTop: 10 },
  legendaItem: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  legendaTitik: { width: 10, height: 10, borderRadius: 5 },
  legendaTeks: { fontSize: 12, color: K.abu },

  tombolIsi: { backgroundColor: K.hijau, borderRadius: R.pil, paddingVertical: 14, alignItems: 'center', marginTop: 12 },
  tombolIsiTeks: { color: K.putih, fontSize: 15, fontWeight: '800' },
  tombolPinggir: { borderWidth: 2, borderColor: K.hijau, borderRadius: R.pil, paddingVertical: 12, alignItems: 'center', marginTop: 12 },
  tombolPinggirTeks: { color: K.hijau, fontSize: 15, fontWeight: '800' },
  devTombol: { borderWidth: 1.5, borderColor: K.garis, borderRadius: R.kotak, paddingVertical: 12, alignItems: 'center', marginTop: 10 },
  devTeks: { fontSize: 13, fontWeight: '700', color: K.abu },
});
