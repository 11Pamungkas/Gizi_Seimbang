import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { Isian } from '@/components/bagian-form';
import { Bagian, Disclaimer, Kartu, Layar, Peringatan, Ubin, useLebar } from '@/components/layar';
import { Tekan, TombolUtama } from '@/components/tekan';
import { hariIni, parseTanggal, selisihHari } from '@/lib/checkin';
import { formatAngka, parseAngka } from '@/lib/diet';
import { bacaBerat, baca, tulis, KEY } from '@/lib/storage';
import type { BeratLog, Program } from '@/lib/types';
import { K, R } from '@/lib/warna';

const urut = (a: BeratLog, b: BeratLog) => a.tanggal.localeCompare(b.tanggal);
const tanda = (n: number) => (Math.abs(n) < 0.05 ? '0' : `${n > 0 ? '+' : ''}${formatAngka(n)}`);
const tgl = (t: string) => parseTanggal(t).toLocaleDateString('id-ID', { day: 'numeric', month: 'short' });

export default function BeratScreen() {
  const lebar = useLebar();
  const router = useRouter();
  const [program, setProgram] = useState<Program | null>(null);
  const [logs, setLogs] = useState<BeratLog[]>([]);
  const [input, setInput] = useState('');
  const [coba, setCoba] = useState(false);

  const muat = useCallback(async () => {
    const p = await baca<Program | null>(KEY.program, null);
    setProgram(p);
    const semua = await bacaBerat();
    setLogs(p ? semua.filter((l) => l.tanggal >= p.tanggalMulai).sort(urut) : []);
  }, []);

  useFocusEffect(
    useCallback(() => {
      muat();
    }, [muat]),
  );

  const nilai = parseAngka(input);
  const valid = nilai >= 25 && nilai <= 300;

  const simpan = async () => {
    if (!valid) {
      setCoba(true);
      return;
    }
    const semua = await bacaBerat();
    const lain = semua.filter((l) => l.tanggal !== hariIni()); // satu entri per tanggal
    await tulis(KEY.berat, [...lain, { tanggal: hariIni(), berat: nilai }].sort(urut));
    setInput('');
    setCoba(false);
    await muat();
  };
  const hapus = async (tanggal: string) => {
    const semua = await bacaBerat();
    await tulis(KEY.berat, semua.filter((l) => l.tanggal !== tanggal));
    await muat();
  };

  if (!program) {
    return (
      <Layar judul="Berat badan" sub="Timbang seminggu sekali untuk melihat perkembangan.">
        <Kartu>
          <Text style={s.kartuJudul}>Belum ada program</Text>
          <Text style={s.catatan}>Buat program diet terlebih dahulu agar berat badan awal dan target tercatat.</Text>
          <Tekan onPress={() => router.push('/program')} skala={0.96} style={s.tombolPinggir}>
            <Text style={s.tombolPinggirTeks}>Buat program</Text>
          </Tekan>
        </Kartu>
      </Layar>
    );
  }

  const awal = program.beratAwal;
  const terakhir = logs.length ? logs[logs.length - 1] : null;
  const sekarang = terakhir?.berat ?? awal;
  const selisih = sekarang - awal;
  const totalJarak = Math.abs(awal - program.targetBerat);
  const searah = program.tujuan === 'turun' ? awal - sekarang : sekarang - awal;
  const persen = program.tujuan === 'jaga' || totalJarak === 0 ? 0 : Math.max(0, Math.min(100, (searah / totalJarak) * 100));
  const hariSejak = terakhir ? selisihHari(terakhir.tanggal, hariIni()) : null;
  const riwayat = [...logs].reverse();

  const petunjuk =
    hariSejak === null
      ? 'Belum ada penimbangan. Timbang seminggu sekali, di waktu yang sama, misalnya pagi hari sebelum makan.'
      : hariSejak >= 7
        ? `Sudah ${hariSejak} hari sejak penimbangan terakhir. Waktunya menimbang lagi.`
        : `Penimbangan berikutnya sekitar ${7 - hariSejak} hari lagi.`;

  const kiri = (
    <View style={lebar ? s.kolom : undefined}>
      <View style={s.baris3}>
        <Ubin label="Awal" angka={`${formatAngka(awal)}`} sub="kg" />
        <Ubin label="Terakhir" angka={formatAngka(sekarang)} sub="kg" />
        <Ubin label="Selisih" angka={tanda(selisih)} sub="dari awal" />
      </View>

      {program.tujuan !== 'jaga' && (
        <Kartu>
          <View style={s.progresKepala}>
            <Text style={s.kartuJudul}>Menuju {formatAngka(program.targetBerat)} kg</Text>
            <Text style={s.progresPersen}>{Math.round(persen)}%</Text>
          </View>
          <View style={s.jalur}>
            <View style={[s.isi, { width: `${persen}%` }]} />
          </View>
        </Kartu>
      )}

      <Peringatan lembut>{petunjuk}</Peringatan>

      <Bagian>Catat berat hari ini</Bagian>
      <View style={{ marginTop: 12 }}>
        <Isian
          label="Berat badan"
          unit="kg"
          value={input}
          onChange={setInput}
          maks={5}
          desimal
          error={coba && !valid ? '25-300 kg' : undefined}
        />
      </View>
      <TombolUtama teks="Simpan berat" mati={!valid} onPress={simpan} />
    </View>
  );

  const kanan = (
    <View style={lebar ? s.kolom : undefined}>
      <Bagian>Riwayat</Bagian>
      {riwayat.length === 0 ? (
        <Kartu>
          <Text style={s.catatan}>Belum ada catatan. Berat awal Anda {formatAngka(awal)} kg dari saat program dibuat.</Text>
        </Kartu>
      ) : (
        <Kartu>
          {riwayat.map((l, i) => {
            const sebelum = i < riwayat.length - 1 ? riwayat[i + 1].berat : awal;
            const d = l.berat - sebelum;
            return (
              <View key={l.tanggal} style={[s.baris, i > 0 && s.pisah]}>
                <Text style={s.tanggal}>{tgl(l.tanggal)}</Text>
                <Text style={s.berat}>{formatAngka(l.berat)} kg</Text>
                <Text style={[s.delta, { color: d === 0 ? K.abu : K.hijauTua }]}>{tanda(d)}</Text>
                <Tekan onPress={() => hapus(l.tanggal)} skala={0.9}>
                  <Text style={s.hapus}>Hapus</Text>
                </Tekan>
              </View>
            );
          })}
        </Kartu>
      )}
    </View>
  );

  return (
    <Layar judul="Berat badan" sub="Catat berat seminggu sekali. Angka naik turun kecil itu wajar.">
      {lebar ? (
        <View style={[s.dua, { marginTop: 4 }]}>
          {kiri}
          {kanan}
        </View>
      ) : (
        <View>
          {kiri}
          {kanan}
        </View>
      )}
      <Disclaimer />
    </Layar>
  );
}

const s = StyleSheet.create({
  dua: { flexDirection: 'row', gap: 48, alignItems: 'flex-start' },
  kolom: { flex: 1, minWidth: 0 },
  baris3: { flexDirection: 'row', gap: 10, marginTop: 20, marginBottom: 2 },
  kartuJudul: { fontSize: 16, fontWeight: '800', color: K.tinta },
  catatan: { fontSize: 13, lineHeight: 19, color: K.abu, marginTop: 4 },
  progresKepala: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' },
  progresPersen: { fontSize: 20, fontWeight: '900', color: K.hijauTua },
  jalur: { height: 10, borderRadius: 5, backgroundColor: K.hijauMuda, marginTop: 12, overflow: 'hidden' },
  isi: { height: '100%', borderRadius: 5, backgroundColor: K.hijau },
  baris: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12 },
  pisah: { borderTopWidth: 1, borderTopColor: K.garis },
  tanggal: { width: 64, fontSize: 14, color: K.abu },
  berat: { flex: 1, fontSize: 16, fontWeight: '800', color: K.tinta },
  delta: { fontSize: 14, fontWeight: '700' },
  hapus: { fontSize: 12, color: K.abu, textDecorationLine: 'underline' },
  tombolPinggir: { borderWidth: 2, borderColor: K.hijau, borderRadius: R.pil, paddingVertical: 12, alignItems: 'center', marginTop: 12 },
  tombolPinggirTeks: { color: K.hijau, fontSize: 15, fontWeight: '800' },
});
