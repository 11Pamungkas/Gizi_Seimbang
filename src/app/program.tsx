import { useFocusEffect } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';

import { Isian, Pil } from '@/components/bagian-form';
import { Bagian, Disclaimer, Kartu, Layar, Peringatan, Ubin, useLebar } from '@/components/layar';
import SaranProgram from '@/components/saran-program';
import { Slide } from '@/components/slide';
import { Tekan, TombolUtama } from '@/components/tekan';
import { hariIni } from '@/lib/checkin';
import {
  OPSI_AKTIVITAS,
  OPSI_PENYAKIT,
  OPSI_TUJUAN,
  formatAngka,
  hitungBMI,
  hitungBMR,
  hitungMakro,
  hitungTDEE,
  hitungTargetKalori,
  parseAngka,
  saranDurasi,
  skriningKeamanan,
  statusBMI,
  validasiForm,
} from '@/lib/diet';
import { baca, tulis, KEY } from '@/lib/storage';
import type { Aktivitas, JenisKelamin, Profil, Program, Tujuan } from '@/lib/types';
import { K, R } from '@/lib/warna';

const fmt = (n: number) => Math.round(n).toLocaleString('id-ID');
const JK = [
  { id: 'pria', label: 'Pria' },
  { id: 'wanita', label: 'Wanita' },
];
const YA_TIDAK = [
  { id: 'tidak', label: 'Tidak' },
  { id: 'ya', label: 'Ya' },
];

function Ringkasan({ profil, program }: { profil: Profil; program: Program }) {
  const sk = skriningKeamanan(profil, program.tujuan);
  const bmi = hitungBMI(profil.berat, profil.tinggi);
  const bmr = hitungBMR(profil);
  const tdee = hitungTDEE(profil);
  const dinaikkan = program.tujuan === 'turun' && tdee - 400 < program.targetKalori;
  const tujuan = OPSI_TUJUAN.find((o) => o.id === program.tujuan)?.label ?? '';
  const makro = [
    { nama: 'Karbohidrat', g: program.makro.karbohidrat, pct: 55 },
    { nama: 'Protein', g: program.makro.protein, pct: 20 },
    { nama: 'Lemak', g: program.makro.lemak, pct: 25 },
  ];

  return (
    <View>
      <View style={s.hero}>
        {profil.nama ? <Text style={s.heroNama}>Halo, {profil.nama}</Text> : null}
        <Text style={s.heroLabel}>Target kalori per hari</Text>
        <Text style={s.heroAngka}>
          {fmt(program.targetKalori)}
          <Text style={s.heroSatuan}> kkal</Text>
        </Text>
        <Text style={s.heroSub}>
          Program {tujuan.toLowerCase()} berat badan, {program.durasiMinggu} minggu, mulai {program.tanggalMulai}.
        </Text>
      </View>

      <View style={s.baris3}>
        <Ubin label="BMR" angka={fmt(bmr)} sub="kkal istirahat" />
        <Ubin label="TDEE" angka={fmt(tdee)} sub="kkal per hari" />
        <Ubin label="BMI" angka={String(bmi)} sub={statusBMI(bmi)} />
      </View>

      {dinaikkan && (
        <Peringatan lembut>Target kalori dinaikkan ke batas minimal yang aman agar asupan tidak terlalu rendah.</Peringatan>
      )}

      <Kartu>
        <Text style={s.kartuJudul}>Target makro per hari</Text>
        {makro.map((m, i) => (
          <View key={m.nama} style={[s.makroBaris, i > 0 && s.pisah]}>
            <Text style={s.makroNama}>{m.nama}</Text>
            <Text style={s.makroGram}>{fmt(m.g)} g</Text>
            <Text style={s.makroPct}>{m.pct}%</Text>
          </View>
        ))}
      </Kartu>

      {program.tujuan !== 'jaga' && (
        <Kartu>
          <Text style={s.kartuJudul}>Target berat badan</Text>
          <Text style={s.targetIsi}>
            {formatAngka(program.beratAwal)} kg menjadi {formatAngka(program.targetBerat)} kg
          </Text>
        </Kartu>
      )}

      {sk.peringatan
        .filter((p) => !p.startsWith('Bukan pengganti'))
        .map((p) => (
          <Peringatan key={p}>{p}</Peringatan>
        ))}
      <SaranProgram tujuan={program.tujuan} berat={profil.berat} />
      <Disclaimer />
    </View>
  );
}

export default function ProgramScreen() {
  const lebar = useLebar();
  const [jk, setJk] = useState<JenisKelamin>('pria');
  const [nama, setNama] = useState('');
  const [usia, setUsia] = useState('');
  const [tinggi, setTinggi] = useState('');
  const [berat, setBerat] = useState('');
  const [aktivitas, setAktivitas] = useState<Aktivitas>('sedang');
  const [tujuan, setTujuan] = useState<Tujuan>('turun');
  const [targetBerat, setTargetBerat] = useState('');
  const [durasi, setDurasi] = useState('');
  const [durasiManual, setDurasiManual] = useState(false);
  const [hamil, setHamil] = useState(false);
  const [penyakit, setPenyakit] = useState<string[]>([]);

  const [coba, setCoba] = useState(false);
  const [blokir, setBlokir] = useState<string | null>(null);
  const [profil, setProfil] = useState<Profil | null>(null);
  const [program, setProgram] = useState<Program | null>(null);
  const [edit, setEdit] = useState(false);
  const [versi, setVersi] = useState(0);

  // Muat program tersimpan setiap layar dibuka.
  useFocusEffect(
    useCallback(() => {
      (async () => {
        const p = await baca<Profil | null>(KEY.profil, null);
        const g = await baca<Program | null>(KEY.program, null);
        setProfil(p);
        setProgram(g);
        if (p && g) {
          setJk(p.jenisKelamin);
          setNama(p.nama);
          setUsia(String(p.usia));
          setTinggi(String(p.tinggi));
          setBerat(formatAngka(p.berat).replace(',0', ''));
          setAktivitas(p.aktivitas);
          setHamil(!!p.hamilMenyusui);
          setPenyakit(p.penyakit ?? []);
          setTujuan(g.tujuan);
          setTargetBerat(g.tujuan === 'jaga' ? '' : formatAngka(g.targetBerat).replace(',0', ''));
          setDurasi(String(g.durasiMinggu));
          setDurasiManual(true);
        }
      })();
    }, []),
  );

  // Lama program disarankan otomatis sampai Anda mengubahnya sendiri.
  useEffect(() => {
    if (durasiManual) return;
    if (tujuan === 'jaga') return setDurasi('12');
    const b = parseAngka(berat);
    const t = parseAngka(targetBerat);
    if (b > 0 && t > 0 && b !== t) setDurasi(String(saranDurasi(b - t)));
  }, [tujuan, berat, targetBerat, durasiManual]);

  const err = validasiForm({ usia, tinggi, berat, tujuan, targetBerat, durasi });
  const siap = Object.keys(err).length === 0;
  const tampilForm = lebar || edit || !program || !profil;

  const simpan = async () => {
    setCoba(true);
    if (!siap) return;
    const beratNum = parseAngka(berat);
    const p: Profil = {
      nama: nama.trim(),
      jenisKelamin: jk,
      usia: Number(usia),
      tinggi: Number(tinggi),
      berat: beratNum,
      aktivitas,
      hamilMenyusui: hamil,
      penyakit,
    };
    const sk = skriningKeamanan(p, tujuan);
    if (!sk.aman) {
      setBlokir(sk.blokir ?? 'Program ini tidak disarankan untuk kondisi Anda.');
      return;
    }
    setBlokir(null);
    const kalori = hitungTargetKalori(p, tujuan);
    const g: Program = {
      tujuan,
      targetBerat: tujuan === 'jaga' ? beratNum : parseAngka(targetBerat),
      beratAwal: beratNum,
      tanggalMulai: hariIni(),
      durasiMinggu: Number(durasi),
      targetKalori: kalori,
      makro: hitungMakro(kalori),
    };
    await tulis(KEY.profil, p);
    await tulis(KEY.program, g);
    setProfil(p);
    setProgram(g);
    setEdit(false);
    setVersi((v) => v + 1);
  };

  const gantiTujuan = (t: Tujuan) => {
    setTujuan(t);
    if (!durasiManual) setDurasi('');
  };
  const togglePenyakit = (n: string) =>
    setPenyakit((l) => (l.includes(n) ? l.filter((x) => x !== n) : [...l, n]));

  const formulir = (
    <View style={lebar ? s.kolom : undefined}>
      <Text style={s.label}>Nama panggilan (boleh kosong)</Text>
      <TextInput style={s.teks} value={nama} onChangeText={setNama} placeholder="Nama Anda" placeholderTextColor={K.garis} maxLength={30} />

      <Text style={s.label}>Jenis kelamin</Text>
      <Pil opsi={JK} nilai={jk} onPilih={(id) => setJk(id as JenisKelamin)} />
      <View style={s.baris3}>
        <Isian label="Usia" unit="th" value={usia} onChange={setUsia} error={coba ? err.usia : undefined} />
        <Isian label="Tinggi" unit="cm" value={tinggi} onChange={setTinggi} error={coba ? err.tinggi : undefined} />
        <Isian label="Berat" unit="kg" value={berat} onChange={setBerat} maks={5} desimal error={coba ? err.berat : undefined} />
      </View>

      <Text style={s.label}>Aktivitas harian</Text>
      <Pil opsi={OPSI_AKTIVITAS} nilai={aktivitas} onPilih={(id) => setAktivitas(id as Aktivitas)} />

      <Text style={s.label}>Tujuan</Text>
      <Pil opsi={OPSI_TUJUAN} nilai={tujuan} onPilih={(id) => gantiTujuan(id as Tujuan)} />

      {tujuan !== 'jaga' && (
        <Isian label="Target berat badan" unit="kg" value={targetBerat} onChange={setTargetBerat} maks={5} desimal error={coba ? err.targetBerat : undefined} />
      )}
      <Isian
        label="Lama program"
        unit="minggu"
        value={durasi}
        onChange={(v) => {
          setDurasi(v);
          setDurasiManual(true);
        }}
        maks={3}
        error={coba ? err.durasi : undefined}
      />
      <Text style={s.catatan}>Laju yang aman sekitar 0,5 kg per minggu. Lama program disarankan otomatis dari target Anda.</Text>

      <Text style={[s.label, { marginTop: 14 }]}>Sedang hamil atau menyusui?</Text>
      <Pil opsi={YA_TIDAK} nilai={hamil ? 'ya' : 'tidak'} onPilih={(id) => setHamil(id === 'ya')} />

      <Text style={s.label}>Kondisi kesehatan (boleh lebih dari satu)</Text>
      <View style={s.chipRow}>
        {OPSI_PENYAKIT.map((n) => {
          const on = penyakit.includes(n);
          return (
            <Tekan key={n} onPress={() => togglePenyakit(n)} skala={0.93} style={[s.chip, on && s.chipOn]}>
              <Text style={[s.chipTeks, on && { color: K.putih }]}>{n}</Text>
            </Tekan>
          );
        })}
      </View>

      {blokir && <Peringatan>{blokir}</Peringatan>}
      <TombolUtama teks={program ? 'Simpan perubahan' : 'Buat program diet'} mati={!siap} onPress={simpan} />
      {coba && !siap && <Text style={s.galat}>Lengkapi isian yang bertanda merah.</Text>}
      <Disclaimer />
    </View>
  );

  const ringkasan =
    program && profil ? (
      <Slide kunci={versi} dari={1}>
        <Ringkasan profil={profil} program={program} />
      </Slide>
    ) : (
      <Kartu>
        <Text style={s.kartuJudul}>Program Anda muncul di sini</Text>
        <Text style={s.catatan}>Isi data di formulir, lalu tekan Buat program diet.</Text>
      </Kartu>
    );

  return (
    <Layar judul="Program diet" sub="Hitung target kalori dan makro, lalu pantau perkembangannya setiap hari di tab Check-in.">
      {lebar ? (
        <View style={[s.dua, { marginTop: 24 }]}>
          {formulir}
          <View style={s.kolom}>{ringkasan}</View>
        </View>
      ) : tampilForm ? (
        <View style={{ marginTop: 24 }}>{formulir}</View>
      ) : (
        <View>
          {ringkasan}
          <Tekan onPress={() => setEdit(true)} skala={0.96} style={s.tombolPinggir}>
            <Text style={s.tombolPinggirTeks}>Ubah program</Text>
          </Tekan>
        </View>
      )}
    </Layar>
  );
}

const s = StyleSheet.create({
  dua: { flexDirection: 'row', gap: 48, alignItems: 'flex-start' },
  kolom: { flex: 1, minWidth: 0 },
  label: { fontSize: 13, fontWeight: '700', color: K.abu, marginBottom: 8 },
  teks: {
    backgroundColor: K.putih,
    borderWidth: 1.5,
    borderColor: K.garis,
    borderRadius: R.kotak,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 16,
    color: K.tinta,
    marginBottom: 20,
  },
  baris3: { flexDirection: 'row', gap: 10, marginBottom: 6 },
  catatan: { fontSize: 13, lineHeight: 19, color: K.abu, marginTop: 4 },
  galat: { fontSize: 12, color: K.merah, marginTop: 8, textAlign: 'center' },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 6 },
  chip: { paddingVertical: 9, paddingHorizontal: 16, borderRadius: R.pil, borderWidth: 1, borderColor: K.garis, backgroundColor: K.putih },
  chipOn: { backgroundColor: K.hijau, borderColor: K.hijau },
  chipTeks: { fontSize: 14, fontWeight: '600', color: K.tinta },

  hero: { backgroundColor: K.hijauTua, borderRadius: 24, padding: 22, boxShadow: '0 12px 28px rgba(20, 119, 63, 0.28)', marginBottom: 14 },
  heroLabel: { color: K.hijauMuda, fontSize: 13, fontWeight: '700' },
  heroNama: { color: K.putih, fontSize: 24, fontWeight: '800', letterSpacing: -0.4, marginBottom: 8 },
  heroAngka: { color: K.putih, fontSize: 54, fontWeight: '900', letterSpacing: -1, marginTop: 4 },
  heroSatuan: { fontSize: 20, fontWeight: '700' },
  heroSub: { color: K.hijauMuda, fontSize: 13, lineHeight: 19, marginTop: 6 },

  kartuJudul: { fontSize: 16, fontWeight: '800', color: K.tinta },
  makroBaris: { flexDirection: 'row', alignItems: 'center', paddingVertical: 12 },
  pisah: { borderTopWidth: 1, borderTopColor: K.garis },
  makroNama: { flex: 1, fontSize: 15, color: K.tinta },
  makroGram: { fontSize: 15, fontWeight: '800', color: K.tinta },
  makroPct: { width: 48, textAlign: 'right', fontSize: 14, color: K.abu },
  targetIsi: { fontSize: 18, fontWeight: '800', color: K.hijauTua, marginTop: 6 },

  tombolPinggir: { borderWidth: 2, borderColor: K.hijau, borderRadius: R.pil, paddingVertical: 14, alignItems: 'center', marginTop: 24 },
  tombolPinggirTeks: { color: K.hijau, fontSize: 15, fontWeight: '800' },
});
