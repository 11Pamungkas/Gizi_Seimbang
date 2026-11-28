import { Image } from 'expo-image';
import { useRef } from 'react';
import { Animated, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { KELOMPOK, MENU, type Makanan } from '@/lib/saran';
import { BAYANG, K, R } from '@/lib/warna';

const HURUF = ['A', 'B', 'C'];

// Kartu foto minimalis. Kursor di atas kartu (web) atau sentuhan (ponsel) membuat foto
// membesar perlahan, kartu terangkat, dan cara masak muncul di atas foto.
function Kartu({ m, lebar }: { m: Makanan; lebar: boolean }) {
  const lebarKartu = lebar ? 200 : 164;
  const a = useRef(new Animated.Value(0)).current;
  const terbuka = useRef(false);
  const ke = (to: 0 | 1) => {
    terbuka.current = to === 1;
    Animated.spring(a, { toValue: to, useNativeDriver: true, speed: 14, bounciness: 4 }).start();
  };

  return (
    <Pressable
      onHoverIn={() => ke(1)}
      onHoverOut={() => ke(0)}
      onPress={() => ke(terbuka.current ? 0 : 1)}
      style={{ width: lebarKartu, cursor: 'pointer' }}>
      <Animated.View
        style={[
          s.kartu,
          { height: Math.round(lebarKartu * 1.2), transform: [{ translateY: a.interpolate({ inputRange: [0, 1], outputRange: [0, -5] }) }] },
        ]}>
        <Animated.View
          style={[StyleSheet.absoluteFill, { transform: [{ scale: a.interpolate({ inputRange: [0, 1], outputRange: [1, 1.1] }) }] }]}>
          {m.foto ? (
            <Image source={m.foto as any} style={StyleSheet.absoluteFill} contentFit="cover" />
          ) : (
            <View style={[StyleSheet.absoluteFill, s.fotoKosong]}>
              <Text style={s.emoji}>{m.emoji}</Text>
            </View>
          )}
        </Animated.View>

        <View style={s.pita}>
          <Text style={s.nama} numberOfLines={2}>
            {m.nama}
          </Text>
        </View>

        <Animated.View
          pointerEvents="none"
          style={[
            StyleSheet.absoluteFill,
            s.tudung,
            { opacity: a, transform: [{ translateY: a.interpolate({ inputRange: [0, 1], outputRange: [10, 0] }) }] },
          ]}>
          <Text style={s.tudungLabel}>Cara masak</Text>
          <Text style={s.tudungIsi}>{m.catatan}</Text>
        </Animated.View>
      </Animated.View>
    </Pressable>
  );
}

export default function SaranMakanan({ tujuan, lebar }: { tujuan: string; lebar: boolean }) {
  const menu = MENU[tujuan] ?? MENU.jaga;

  return (
    <View style={{ marginTop: lebar ? 48 : 36 }}>
      <Text style={s.judul}>Yang bisa dimakan</Text>
      <Text style={s.sub}>
        Bahan yang mudah ditemukan di pasar dan warung. {lebar ? 'Arahkan kursor' : 'Sentuh'} kartu untuk melihat cara masaknya.
      </Text>

      {KELOMPOK.map((k, i) => {
        const kartu = k.item.map((m) => <Kartu key={m.nama} m={m} lebar={lebar} />);
        return (
          <View key={k.id} style={{ marginTop: 28 }}>
            <View style={s.kepalaRow}>
              <View style={s.huruf}>
                <Text style={s.hurufTeks}>{HURUF[i]}</Text>
              </View>
              <Text style={s.kepala}>{k.judul}</Text>
            </View>
            {lebar ? (
              <View style={s.grid}>{kartu}</View>
            ) : (
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                style={{ marginHorizontal: -20 }}
                contentContainerStyle={s.geser}>
                {kartu}
              </ScrollView>
            )}
          </View>
        );
      })}

      <View style={{ marginTop: 36 }}>
        <Text style={s.judulKecil}>Contoh menu sehari</Text>
        <View style={s.menuKartu}>
          <Text style={s.tips}>{menu.tips}</Text>
          {menu.baris.map((b, i) => (
            <View key={b.waktu} style={[s.menuBaris, i > 0 && s.pisah]}>
              <View style={s.waktuPil}>
                <Text style={s.waktu}>{b.waktu}</Text>
              </View>
              <Text style={s.isi}>{b.isi}</Text>
            </View>
          ))}
        </View>
      </View>
      <Text style={s.penutup}>Saran umum, bukan program diet khusus. Sesuaikan dengan selera, anggaran, dan kondisi kesehatan Anda.</Text>
    </View>
  );
}

const s = StyleSheet.create({
  judul: { fontSize: 26, fontWeight: '800', letterSpacing: -0.5, color: K.tinta },
  judulKecil: { fontSize: 20, fontWeight: '800', letterSpacing: -0.3, color: K.tinta, marginBottom: 12 },
  sub: { fontSize: 14, lineHeight: 20, color: K.abu, marginTop: 6 },

  kepalaRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 14 },
  huruf: { width: 26, height: 26, borderRadius: 13, backgroundColor: K.hijau, alignItems: 'center', justifyContent: 'center' },
  hurufTeks: { fontSize: 12, fontWeight: '800', color: K.putih },
  kepala: { fontSize: 16, fontWeight: '800', color: K.tinta },

  geser: { paddingHorizontal: 20, paddingTop: 8, gap: 14, paddingBottom: 16 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 16 },

  kartu: {
    borderRadius: R.kartu,
    overflow: 'hidden',
    backgroundColor: K.hijauMuda,
    boxShadow: '0 6px 18px rgba(16, 41, 26, 0.12)',
  },
  fotoKosong: { backgroundColor: K.hijauMuda, alignItems: 'center', justifyContent: 'center' },
  emoji: { fontSize: 44 },

  pita: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    paddingHorizontal: 14,
    paddingVertical: 12,
    backgroundColor: 'rgba(12, 38, 24, 0.55)',
  },
  nama: { fontSize: 15, fontWeight: '700', color: K.putih },

  tudung: {
    backgroundColor: 'rgba(12, 38, 24, 0.62)',
    justifyContent: 'center',
    padding: 16,
    paddingBottom: 56,
  },
  tudungLabel: { fontSize: 11, fontWeight: '800', letterSpacing: 1, textTransform: 'uppercase', color: K.hijauMuda },
  tudungIsi: { fontSize: 15, lineHeight: 21, fontWeight: '600', color: K.putih, marginTop: 6 },

  menuKartu: { backgroundColor: K.putih, borderRadius: R.kartu, borderWidth: 1, borderColor: K.garis, padding: 16, boxShadow: BAYANG },
  tips: { fontSize: 14, lineHeight: 21, color: K.abu, marginBottom: 8 },
  menuBaris: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12 },
  pisah: { borderTopWidth: 1, borderTopColor: K.garis },
  waktuPil: { width: 84, paddingVertical: 5, borderRadius: R.pil, backgroundColor: K.hijauMuda, alignItems: 'center' },
  waktu: { fontSize: 12, fontWeight: '700', color: K.hijauTua },
  isi: { flex: 1, fontSize: 15, lineHeight: 21, color: K.tinta },
  penutup: { fontSize: 12, lineHeight: 18, color: K.abu, marginTop: 16 },
});
