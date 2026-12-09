import { StatusBar } from 'expo-status-bar';
import { Image } from 'expo-image';
import { useCallback, useMemo, useState } from 'react';
import {
  FlatList,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  useWindowDimensions,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Tekan, TombolUtama } from '@/components/tekan';
import { sedangGelap } from '@/lib/tema-state';
import {
  DAFTAR_MAKANAN,
  KATEGORI_URUTAN,
  type ItemLog,
  type Makanan,
  hitungTotal,
} from '@/lib/makanan';
import { BAYANG, K, R } from '@/lib/warna';

const LOGO = require('../../assets/logo-gizi-seimbang-ikon.svg');

const fmt = (n: number, dec = 1) => n.toFixed(dec).replace('.', ',');
const fmtBulat = (n: number) => Math.round(n).toLocaleString('id-ID');
const ANGKA = { fontVariant: ['tabular-nums' as const] };
const LEBAR_DESKTOP = 900;

// ── Chip kategori ──────────────────────────────────────────────────────────
function ChipKategori({
  label,
  aktif,
  onPress,
}: {
  label: string;
  aktif: boolean;
  onPress: () => void;
}) {
  return (
    <Tekan onPress={onPress} skala={0.92} style={[c.chip, aktif && c.chipOn]}>
      <Text style={[c.chipTeks, aktif && c.chipTeksOn]}>{label}</Text>
    </Tekan>
  );
}

// ── Baris makanan dalam modal pilih ───────────────────────────────────────
function BarisMakanan({ m, onTambah }: { m: Makanan; onTambah: (m: Makanan) => void }) {
  return (
    <Tekan onPress={() => onTambah(m)} skala={0.98} style={c.barisMakanan}>
      <View style={{ flex: 1, minWidth: 0 }}>
        <Text style={c.namaMakanan} numberOfLines={1}>
          {m.nama}
        </Text>
        <Text style={c.satuanTeks}>per {m.satuan}</Text>
      </View>
      <View style={c.badgeKalori}>
        <Text style={[c.badgeKaloriTeks, ANGKA]}>{fmtBulat(m.kalori)}</Text>
        <Text style={c.badgeSatuan}>kkal</Text>
      </View>
      <View style={c.tombolTambahMini}>
        <Text style={c.tombolTambahMiniTeks}>+ Tambah</Text>
      </View>
    </Tekan>
  );
}

// ── Modal pilih makanan ───────────────────────────────────────────────────
function ModalPilihMakanan({
  visible,
  onTutup,
  onTambah,
}: {
  visible: boolean;
  onTutup: () => void;
  onTambah: (m: Makanan) => void;
}) {
  const [cari, setCari] = useState('');
  const [kategori, setKategori] = useState('Semua');

  const daftarFiltered = useMemo(() => {
    return DAFTAR_MAKANAN.filter((m) => {
      const cocokKategori = kategori === 'Semua' || m.kategori === kategori;
      const cocokCari = m.nama.toLowerCase().includes(cari.toLowerCase());
      return cocokKategori && cocokCari;
    });
  }, [cari, kategori]);

  const semua = ['Semua', ...KATEGORI_URUTAN];

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet" onRequestClose={onTutup}>
      <View style={c.modal}>
        <View style={c.modalHeader}>
          <Text style={c.modalJudul}>Pilih Makanan</Text>
          <Tekan onPress={onTutup} skala={0.9} style={c.tombolTutup}>
            <Text style={c.tombolTutupTeks}>✕</Text>
          </Tekan>
        </View>

        {/* Kolom cari */}
        <View style={c.cariKotak}>
          <Text style={c.cariIkon}>🔍</Text>
          <TextInput
            style={c.cariInput}
            value={cari}
            onChangeText={setCari}
            placeholder="Cari makanan..."
            placeholderTextColor={K.abu}
            clearButtonMode="while-editing"
          />
        </View>

        {/* Chip kategori */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={c.chipRow}
          style={{ flexGrow: 0 }}>
          {semua.map((k) => (
            <ChipKategori key={k} label={k} aktif={kategori === k} onPress={() => setKategori(k)} />
          ))}
        </ScrollView>

        {/* Daftar makanan */}
        <FlatList
          data={daftarFiltered}
          keyExtractor={(m) => m.id}
          renderItem={({ item }) => <BarisMakanan m={item} onTambah={onTambah} />}
          ItemSeparatorComponent={() => <View style={c.pemisah} />}
          ListEmptyComponent={
            <View style={c.kosong}>
              <Text style={c.kosongTeks}>Makanan tidak ditemukan</Text>
            </View>
          }
          keyboardShouldPersistTaps="handled"
        />
      </View>
    </Modal>
  );
}

// ── Kartu ringkasan total ─────────────────────────────────────────────────
function KartuTotal({ total }: { total: ReturnType<typeof hitungTotal> }) {
  const sumMakro = total.karbo + total.protein + total.lemak;
  const pct = (n: number) => (sumMakro > 0 ? (n / sumMakro) * 100 : 0);

  const makro = [
    { nama: 'Karbohidrat', g: total.karbo, pct: pct(total.karbo), warna: K.emas },
    { nama: 'Protein', g: total.protein, pct: pct(total.protein), warna: K.hijau },
    { nama: 'Lemak', g: total.lemak, pct: pct(total.lemak), warna: K.lemak },
  ];

  return (
    <View style={{ gap: 14 }}>
      {/* Hero kalori */}
      <View style={c.hero}>
        <Text style={c.heroLabel}>Total kalori hari ini</Text>
        <View style={c.heroBaris}>
          <Text style={[c.heroAngka, ANGKA]}>{fmtBulat(total.kalori)}</Text>
          <Text style={c.heroSatuan}>kkal</Text>
        </View>
        <Text style={c.heroSub}>
          {total.kalori === 0
            ? 'Belum ada makanan yang dicatat'
            : `Karbo ${fmt(total.karbo)} g · Protein ${fmt(total.protein)} g · Lemak ${fmt(total.lemak)} g`}
        </Text>
      </View>

      {/* Bar dan tile makronutrien */}
      {total.kalori > 0 && (
        <View style={c.kartu}>
          <Text style={c.kartuJudul}>Makronutrien</Text>
          <View style={c.bar}>
            {makro.map((m) => (
              <View key={m.nama} style={{ flex: m.pct, backgroundColor: m.warna }} />
            ))}
          </View>
          <View style={c.tileRow}>
            {makro.map((m) => (
              <View key={m.nama} style={c.tile}>
                <View style={[c.tileTitik, { backgroundColor: m.warna }]} />
                <Text style={c.tileNama} numberOfLines={1}>
                  {m.nama}
                </Text>
                <Text style={[c.tileGram, ANGKA]}>{fmt(m.g)} g</Text>
                <Text style={[c.tilePct, ANGKA]}>{fmt(m.pct, 0)}%</Text>
              </View>
            ))}
          </View>
        </View>
      )}
    </View>
  );
}

// ── Item log (baris makanan yang sudah ditambahkan) ───────────────────────
function ItemLogBaris({
  item,
  onUbahJumlah,
  onHapus,
}: {
  item: ItemLog;
  onUbahJumlah: (id: string, jumlah: number) => void;
  onHapus: (id: string) => void;
}) {
  const makanan = DAFTAR_MAKANAN.find((m) => m.id === item.makananId);
  if (!makanan) return null;

  const kal = makanan.kalori * item.jumlah;
  const karbo = makanan.karbo * item.jumlah;
  const protein = makanan.protein * item.jumlah;

  const kurang = () => {
    const baru = Math.max(0.5, item.jumlah - 0.5);
    onUbahJumlah(item.id, baru);
  };
  const tambah = () => onUbahJumlah(item.id, item.jumlah + 0.5);

  return (
    <View style={c.itemLog}>
      <View style={{ flex: 1, minWidth: 0, gap: 5 }}>
        <Text style={c.itemNama} numberOfLines={1}>
          {makanan.nama}
        </Text>
        <Text style={c.itemSatuan}>
          {item.jumlah === Math.floor(item.jumlah) ? item.jumlah : item.jumlah.toFixed(1)}× {makanan.satuan}
        </Text>

        {/* Badge nutrisi minimalis yang bersih (tanpa emoji berlebihan) */}
        <View style={c.itemGiziBaris}>
          <View style={c.pillGizi}>
            <Text style={[c.pillGiziTeks, ANGKA]}>{fmtBulat(kal)} kkal</Text>
          </View>
          <View style={[c.pillGizi, c.pillGiziKarbo]}>
            <View style={[c.dotGizi, { backgroundColor: K.emas }]} />
            <Text style={[c.pillGiziTeks, { color: '#92400E' }, ANGKA]}>
              Karbo {fmt(karbo)}g
            </Text>
          </View>
          <View style={[c.pillGizi, c.pillGiziProtein]}>
            <View style={[c.dotGizi, { backgroundColor: '#15803D' }]} />
            <Text style={[c.pillGiziTeks, { color: '#166534' }, ANGKA]}>
              Protein {fmt(protein)}g
            </Text>
          </View>
        </View>
      </View>

      {/* Stepper capsule terintegrasi (Desain modern segmented) */}
      <View style={c.stepperArea}>
        <View style={c.stepperContainer}>
          <TouchableOpacity
            onPress={kurang}
            style={c.stepperBtn}
            activeOpacity={0.6}
            hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}>
            <Text style={c.stepperBtnTeks}>−</Text>
          </TouchableOpacity>
          <View style={c.stepperDivider} />
          <Text style={[c.stepperAngka, ANGKA]}>
            {item.jumlah === Math.floor(item.jumlah) ? item.jumlah : item.jumlah.toFixed(1)}
          </Text>
          <View style={c.stepperDivider} />
          <TouchableOpacity
            onPress={tambah}
            style={c.stepperBtn}
            activeOpacity={0.6}
            hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}>
            <Text style={c.stepperBtnTeks}>+</Text>
          </TouchableOpacity>
        </View>

        {/* Tombol hapus minimalis */}
        <TouchableOpacity
          onPress={() => onHapus(item.id)}
          style={c.tombolHapusGhost}
          activeOpacity={0.6}
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
          <Text style={c.tombolHapusGhostTeks}>×</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

// ── Halaman utama Kalkulator ──────────────────────────────────────────────
let idCounter = 0;

export default function Kalkulator() {
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const lebar = width >= LEBAR_DESKTOP;

  const [log, setLog] = useState<ItemLog[]>([]);
  const [modalVisible, setModalVisible] = useState(false);

  const total = useMemo(() => hitungTotal(log), [log]);

  const tambahMakanan = useCallback((m: Makanan) => {
    setLog((prev) => {
      // Jika makanan sudah ada, tambah 1 porsi
      const idx = prev.findIndex((x) => x.makananId === m.id);
      if (idx >= 0) {
        const copy = [...prev];
        copy[idx] = { ...copy[idx], jumlah: copy[idx].jumlah + 1 };
        return copy;
      }
      idCounter += 1;
      return [...prev, { id: String(idCounter), makananId: m.id, jumlah: 1 }];
    });
  }, []);

  const ubahJumlah = useCallback((id: string, jumlah: number) => {
    setLog((prev) => prev.map((x) => (x.id === id ? { ...x, jumlah } : x)));
  }, []);

  const hapus = useCallback((id: string) => {
    setLog((prev) => prev.filter((x) => x.id !== id));
  }, []);

  const reset = () => setLog([]);

  return (
    <View style={c.layar}>
      <StatusBar style={sedangGelap() ? "light" : "dark"} />
      <ScrollView
        contentContainerStyle={{
          paddingTop: insets.top + 24,
          paddingBottom: insets.bottom + 104,
          paddingHorizontal: lebar ? 40 : 20,
          alignItems: 'center',
        }}>
        <View style={{ width: '100%', maxWidth: lebar ? 760 : 560 }}>
          {/* Merek */}
          <View style={c.merek}>
            <Image source={LOGO} style={c.logo} contentFit="contain" />
            <Text style={c.merekTeks}>Gizi Seimbang</Text>
          </View>

          {/* Judul */}
          <Text style={c.judul}>
            {'Kalkulator\n'}
            <Text style={{ color: K.hijau }}>gizi makanan</Text>
          </Text>
          <Text style={c.subjudul}>
            Catat makanan yang kamu makan hari ini dan lihat total karbohidrat, protein, lemak, dan kalorinya.
          </Text>

          {/* Ringkasan total */}
          <KartuTotal total={total} />

          {/* Daftar makanan yang dicatat */}
          {log.length > 0 && (
            <View style={{ marginTop: 24 }}>
              <View style={c.headerDaftar}>
                <Text style={c.headerDaftarTeks}>Makanan dicatat ({log.length})</Text>
                <Tekan onPress={reset} skala={0.9} style={c.tombolReset}>
                  <Text style={c.tombolResetTeks}>Reset</Text>
                </Tekan>
              </View>
              <View style={c.kartu}>
                {log.map((item, idx) => (
                  <View key={item.id}>
                    {idx > 0 && <View style={c.pemisah} />}
                    <ItemLogBaris item={item} onUbahJumlah={ubahJumlah} onHapus={hapus} />
                  </View>
                ))}
              </View>
            </View>
          )}

          {/* Panduan cepat */}
          {log.length === 0 && (
            <View style={[c.kartu, { marginTop: 24 }]}>
              <Text style={c.panduanJudul}>🍽️  Cara pakai</Text>
              <View style={{ gap: 10, marginTop: 8 }}>
                {[
                  ['1', 'Tekan "Tambah Makanan" lalu cari atau pilih dari daftar.'],
                  ['2', 'Sesuaikan jumlah porsi dengan tombol − dan +.'],
                  ['3', 'Lihat total karbohidrat dan protein di atas.'],
                ].map(([no, teks]) => (
                  <View key={no} style={c.panduanBaris}>
                    <View style={c.panduanNo}>
                      <Text style={c.panduanNoTeks}>{no}</Text>
                    </View>
                    <Text style={c.panduanTeks}>{teks}</Text>
                  </View>
                ))}
              </View>
              <Text style={[c.catatan, { marginTop: 14 }]}>
                Contoh: 1 centong nasi putih ≈ 130 kkal, 28 g karbohidrat, 2,4 g protein.
              </Text>
            </View>
          )}

          {/* Tombol tambah */}
          <View style={{ marginTop: 28 }}>
            <TombolUtama teks="Tambah Makanan" onPress={() => setModalVisible(true)} />
          </View>
        </View>
      </ScrollView>

      {/* Modal pilih makanan */}
      <ModalPilihMakanan
        visible={modalVisible}
        onTutup={() => setModalVisible(false)}
        onTambah={(m) => {
          tambahMakanan(m);
          setModalVisible(false);
        }}
      />
    </View>
  );
}

// ── Styles ────────────────────────────────────────────────────────────────
const c = StyleSheet.create({
  layar: { flex: 1, backgroundColor: K.kertas },

  merek: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: K.hijauMuda,
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: R.pil,
    marginBottom: 18,
  },
  logo: { width: 22, height: 22, borderRadius: 6 },
  merekTeks: { fontSize: 12, fontWeight: '700', letterSpacing: 0.4, color: K.hijauTua },

  judul: {
    fontSize: 36,
    lineHeight: 40,
    fontWeight: '800',
    letterSpacing: -0.9,
    color: K.tinta,
    marginBottom: 10,
  },
  subjudul: {
    fontSize: 14,
    lineHeight: 20,
    color: K.abu,
    marginBottom: 24,
  },

  // ── Hero ────────────────────────────────────────────────────────────────
  hero: {
    backgroundColor: K.hijauTua,
    borderRadius: 24,
    padding: 22,
    boxShadow: '0 10px 28px rgba(20, 119, 63, 0.28)',
  },
  heroLabel: { fontSize: 13, fontWeight: '600', color: 'rgba(255,255,255,0.78)' },
  heroBaris: { flexDirection: 'row', alignItems: 'baseline', gap: 8, marginTop: 6 },
  heroAngka: {
    fontSize: 56,
    fontWeight: '900',
    letterSpacing: -1.5,
    color: K.putih,
  },
  heroSatuan: { fontSize: 18, fontWeight: '700', color: 'rgba(255,255,255,0.85)' },
  heroSub: { fontSize: 13, color: 'rgba(255,255,255,0.75)', marginTop: 6, lineHeight: 18 },

  // ── Kartu umum ───────────────────────────────────────────────────────────
  kartu: {
    backgroundColor: K.putih,
    borderRadius: R.kartu,
    padding: 16,
    borderWidth: 1,
    borderColor: K.garis,
    boxShadow: BAYANG,
  },
  kartuJudul: {
    fontSize: 13,
    fontWeight: '700',
    color: K.abu,
    marginBottom: 10,
    letterSpacing: 0.3,
  },

  // ── Bar makronutrien ─────────────────────────────────────────────────────
  bar: {
    flexDirection: 'row',
    height: 10,
    borderRadius: R.pil,
    overflow: 'hidden',
    backgroundColor: K.hijauMuda,
    marginBottom: 14,
  },
  tileRow: { flexDirection: 'row', gap: 10 },
  tile: { flex: 1, minWidth: 0, backgroundColor: K.kertas, borderRadius: 14, padding: 12 },
  tileTitik: { width: 8, height: 8, borderRadius: 4 },
  tileNama: { fontSize: 11, fontWeight: '600', color: K.abu, marginTop: 8 },
  tileGram: { fontSize: 18, fontWeight: '800', color: K.tinta, marginTop: 2 },
  tilePct: { fontSize: 11, color: K.abu, marginTop: 1 },

  pemisah: { height: 1, backgroundColor: K.garis, marginVertical: 4 },

  // ── Daftar log ───────────────────────────────────────────────────────────
  headerDaftar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  headerDaftarTeks: { fontSize: 14, fontWeight: '700', color: K.tinta },
  tombolReset: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  tombolResetTeks: { fontSize: 13, fontWeight: '600', color: '#94A3B8' },

  itemLog: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 12,
  },
  itemNama: { fontSize: 15, fontWeight: '700', color: K.tinta },
  itemSatuan: { fontSize: 12, color: K.abu },
  itemGiziBaris: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 4 },
  pillGizi: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: '#F1F5F9',
    paddingVertical: 2,
    paddingHorizontal: 7,
    borderRadius: 6,
  },
  pillGiziKarbo: {
    backgroundColor: '#FEF3C7',
  },
  pillGiziProtein: {
    backgroundColor: '#DCFCE7',
  },
  dotGizi: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  pillGiziTeks: {
    fontSize: 11,
    fontWeight: '600',
    color: '#475569',
  },

  // Kontrol stepper terintegrasi
  stepperArea: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  stepperContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    overflow: 'hidden',
  },
  stepperBtn: {
    width: 32,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepperBtnTeks: {
    fontSize: 16,
    fontWeight: '700',
    color: '#334155',
    lineHeight: 18,
  },
  stepperDivider: {
    width: 1,
    height: 16,
    backgroundColor: '#E2E8F0',
  },
  stepperAngka: {
    fontSize: 13,
    fontWeight: '700',
    color: '#0F172A',
    minWidth: 32,
    textAlign: 'center',
  },
  tombolHapusGhost: {
    width: 28,
    height: 28,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tombolHapusGhostTeks: {
    fontSize: 16,
    fontWeight: '500',
    color: '#94A3B8',
    lineHeight: 18,
  },

  // ── Panduan ───────────────────────────────────────────────────────────────
  panduanJudul: { fontSize: 15, fontWeight: '700', color: K.tinta },
  panduanBaris: { flexDirection: 'row', gap: 12, alignItems: 'flex-start' },
  panduanNo: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: K.hijauMuda,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 1,
  },
  panduanNoTeks: { fontSize: 12, fontWeight: '800', color: K.hijauTua },
  panduanTeks: { flex: 1, fontSize: 14, color: K.tinta, lineHeight: 20 },
  catatan: { fontSize: 12, lineHeight: 18, color: K.abu },

  // ── Modal ────────────────────────────────────────────────────────────────
  modal: { flex: 1, backgroundColor: K.kertas },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: K.garis,
    backgroundColor: K.putih,
  },
  modalJudul: { fontSize: 18, fontWeight: '800', color: K.tinta },
  tombolTutup: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: K.hijauMuda,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tombolTutupTeks: { fontSize: 14, fontWeight: '700', color: K.hijauTua },

  cariKotak: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: K.putih,
    borderWidth: 1.5,
    borderColor: K.garis,
    borderRadius: R.kotak,
    paddingHorizontal: 14,
    paddingVertical: 10,
    margin: 16,
    marginBottom: 10,
  },
  cariIkon: { fontSize: 16 },
  cariInput: {
    flex: 1,
    fontSize: 16,
    color: K.tinta,
    ...(Platform.OS === 'web' ? ({ outlineStyle: 'none' } as any) : {}),
  },

  chipRow: { paddingHorizontal: 16, paddingBottom: 12, gap: 8 },
  chip: {
    paddingVertical: 7,
    paddingHorizontal: 14,
    borderRadius: R.pil,
    borderWidth: 1.5,
    borderColor: K.garis,
    backgroundColor: K.putih,
  },
  chipOn: { backgroundColor: K.hijau, borderColor: K.hijau },
  chipTeks: { fontSize: 13, fontWeight: '600', color: K.tinta },
  chipTeksOn: { color: K.putih },

  barisMakanan: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 12,
    paddingHorizontal: 16,
    backgroundColor: K.putih,
  },
  namaMakanan: { fontSize: 15, fontWeight: '600', color: K.tinta },
  satuanTeks: { fontSize: 12, color: K.abu, marginTop: 2 },
  badgeKalori: { alignItems: 'flex-end' },
  badgeKaloriTeks: { fontSize: 15, fontWeight: '800', color: K.tinta },
  badgeSatuan: { fontSize: 11, color: K.abu },
  tombolTambahMini: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 8,
    backgroundColor: '#ECFDF5',
    borderWidth: 1,
    borderColor: '#A7F3D0',
    alignItems: 'center',
    justifyContent: 'center',
  },
  tombolTambahMiniTeks: { fontSize: 12, fontWeight: '700', color: '#15803D' },

  kosong: { paddingVertical: 48, alignItems: 'center' },
  kosongTeks: { fontSize: 15, color: K.abu },
});
