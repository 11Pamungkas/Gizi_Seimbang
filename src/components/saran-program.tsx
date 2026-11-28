import { StyleSheet, Text, View } from 'react-native';

import { Bagian, Kartu } from '@/components/layar';
import { OLAHRAGA, PROGRAM_MAKAN, kkalSesi } from '@/lib/program';
import { MENU } from '@/lib/saran';
import { K, R } from '@/lib/warna';

const fmt = (n: number) => Math.round(n).toLocaleString('id-ID');

function Daftar({ judul, item, tanda, warna, bg }: { judul: string; item: string[]; tanda: string; warna: string; bg: string }) {
  return (
    <View style={[s.daftar, { backgroundColor: bg }]}>
      <Text style={[s.daftarJudul, { color: warna }]}>{judul}</Text>
      {item.map((t) => (
        <View key={t} style={s.daftarBaris}>
          <Text style={[s.tanda, { color: warna }]}>{tanda}</Text>
          <Text style={s.daftarTeks}>{t}</Text>
        </View>
      ))}
    </View>
  );
}

// Saran makan dan olahraga yang menunjang program, disesuaikan dengan tujuan dan berat badan.
export default function SaranProgram({ tujuan, berat }: { tujuan: string; berat: number }) {
  const menu = MENU[tujuan] ?? MENU.jaga;
  const mingguan = OLAHRAGA.reduce((n, o) => n + o.kali * kkalSesi(o, berat), 0);

  return (
    <View>
      <Bagian>Saran makan</Bagian>
      {tujuan === 'turun' && (
        <View style={{ marginTop: 12 }}>
          <Daftar judul="Utamakan" item={PROGRAM_MAKAN.utamakan} tanda="+" warna={K.hijauTua} bg={K.hijauMuda} />
          <View style={{ height: 12 }} />
          <Daftar judul="Batasi" item={PROGRAM_MAKAN.batasi} tanda="-" warna={K.merah} bg={K.merahMuda} />
        </View>
      )}
      <Kartu>
        <Text style={s.kartuJudul}>Contoh menu sehari</Text>
        <Text style={s.catatan}>{menu.tips}</Text>
        {menu.baris.map((b, i) => (
          <View key={b.waktu} style={[s.menuBaris, i > 0 && s.pisah]}>
            <View style={s.waktuPil}>
              <Text style={s.waktu}>{b.waktu}</Text>
            </View>
            <Text style={s.menuIsi}>{b.isi}</Text>
          </View>
        ))}
      </Kartu>

      <Bagian>Olahraga pendukung</Bagian>
      <Text style={[s.catatan, { marginTop: 6 }]}>
        Olahraga menambah pembakaran kalori di luar target makan Anda.
        {tujuan === 'naik' ? ' Latihan kekuatan membantu tambahan berat berupa otot.' : ''} Mulai bertahap sesuai kondisi, dan berhenti jika pusing atau nyeri dada.
      </Text>
      {OLAHRAGA.map((o) => (
        <Kartu key={o.nama}>
          <View style={s.olahragaKepala}>
            <Text style={s.olahragaNama}>{o.nama}</Text>
            <View style={s.waktuPil}>
              <Text style={s.waktu}>{o.kali}x seminggu</Text>
            </View>
          </View>
          <Text style={s.olahragaMeta}>
            {o.menit} menit per sesi · sekitar {fmt(kkalSesi(o, berat))} kkal terbakar
          </Text>
          <Text style={s.catatan}>{o.tips}</Text>
        </Kartu>
      ))}
      <View style={s.total}>
        <Text style={s.totalTeks}>Perkiraan tambahan pembakaran per minggu</Text>
        <Text style={s.totalAngka}>{fmt(mingguan)} kkal</Text>
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  catatan: { fontSize: 13, lineHeight: 19, color: K.abu, marginTop: 4 },
  kartuJudul: { fontSize: 16, fontWeight: '800', color: K.tinta },
  daftar: { borderRadius: R.kartu, padding: 16 },
  daftarJudul: { fontSize: 13, fontWeight: '800', letterSpacing: 0.5, textTransform: 'uppercase', marginBottom: 8 },
  daftarBaris: { flexDirection: 'row', gap: 10, paddingVertical: 4 },
  tanda: { width: 14, fontSize: 16, fontWeight: '900' },
  daftarTeks: { flex: 1, fontSize: 14, lineHeight: 20, color: K.tinta },
  menuBaris: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12 },
  pisah: { borderTopWidth: 1, borderTopColor: K.garis },
  waktuPil: { paddingVertical: 5, paddingHorizontal: 10, borderRadius: R.pil, backgroundColor: K.hijauMuda },
  waktu: { fontSize: 12, fontWeight: '700', color: K.hijauTua },
  menuIsi: { flex: 1, fontSize: 14, lineHeight: 20, color: K.tinta },
  olahragaKepala: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 10 },
  olahragaNama: { flex: 1, fontSize: 16, fontWeight: '800', color: K.tinta },
  olahragaMeta: { fontSize: 13, fontWeight: '600', color: K.hijauTua, marginTop: 6 },
  total: { backgroundColor: K.hijauMuda, borderRadius: R.kartu, padding: 16, marginTop: 12 },
  totalTeks: { fontSize: 13, fontWeight: '700', color: K.hijauTua },
  totalAngka: { fontSize: 26, fontWeight: '900', color: K.hijauTua, marginTop: 2 },
});
