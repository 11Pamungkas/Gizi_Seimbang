import { Image } from "expo-image";
import { useEffect, useRef, useState } from "react";
import {
  Animated,
  Easing,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { IkonTab, type NamaIkon } from "@/components/ikon-tab";
import { Slide } from "@/components/slide";
import { Tekan, TombolUtama } from "@/components/tekan";
import { baca, KEY, tulis } from "@/lib/storage";
import { buatGayaTerang } from "@/lib/tema-patch";
import { K } from "@/lib/warna";

const LOGO = require("../../assets/logo-gizi-seimbang.svg");
const DURASI_LOGO = 5200; // lama logo tampil sebelum berpindah ke halaman berikutnya (milidetik)

const LANGKAH: { judul: string; isi: string; ikon: NamaIkon | "menu" }[] = [
  {
    judul: "Hitung kebutuhan",
    isi: "Isi usia, tinggi, berat, aktivitas, dan tujuan di halaman Kebutuhan. Aplikasi menghitung target kalori, karbohidrat, dan protein harian Anda.",
    ikon: "api",
  },
  {
    judul: "Catat makanan",
    isi: "Di halaman Catat makanan, pilih makanan yang Anda makan hari ini. Totalnya langsung terlihat.",
    ikon: "sendok",
  },
  {
    judul: "Buat program diet",
    isi: "Di halaman Program diet, isi target berat dan lama program. Anda mendapat target kalori, saran makan, dan olahraga.",
    ikon: "target",
  },
  {
    judul: "Pantau setiap hari",
    isi: "Centang kegiatan di Check-in harian, dan catat berat badan seminggu sekali di halaman Berat badan.",
    ikon: "kalender",
  },
  {
    judul: "Pindah halaman",
    isi: "Tekan tombol menu di pojok kanan atas untuk berpindah antar halaman kapan saja.",
    ikon: "menu",
  },
];

type Fase = "logo" | "panduan" | "selesai";

// Halaman lain (misalnya menu hamburger) bisa membuka panduan lagi lewat fungsi ini.
const pendengar = new Set<() => void>();
export const bukaPanduan = () => pendengar.forEach((f) => f());

function Ilustrasi({ ikon }: { ikon: NamaIkon | "menu" }) {
  return (
    <View style={s.ilustrasi}>
      {ikon === "menu" ? (
        <View style={{ width: 40, gap: 8 }}>
          {[0, 1, 2].map((i) => (
            <View
              key={i}
              style={{ height: 5, backgroundColor: K.putih, borderRadius: 1 }}
            />
          ))}
        </View>
      ) : (
        <View style={{ transform: [{ scale: 2.6 }] }}>
          <IkonTab nama={ikon} warna={K.putih} aktif={false} />
        </View>
      )}
    </View>
  );
}

// Layar pembuka: hanya logo dan tulisan GIZI SEIMBANG, lalu lima langkah cara menggunakan, satu halaman per langkah.
export default function SplashAwal() {
  const insets = useSafeAreaInsets();
  const [fase, setFase] = useState<Fase>("logo");
  const [langkah, setLangkah] = useState(0);
  const [arah, setArah] = useState<1 | -1>(1);
  const logo = useRef(new Animated.Value(0)).current; // animasi masuk logo
  const panduan = useRef(new Animated.Value(0)).current; // 0 = logo, 1 = panduan
  const keluar = useRef(new Animated.Value(1)).current; // opasitas seluruh layar
  const napas = useRef(new Animated.Value(0)).current; // denyut halus logo selama menunggu
  const kemajuan = useRef(new Animated.Value(0)).current; // bilah kemajuan di bawah logo

  const tutup = () => {
    Animated.timing(keluar, {
      toValue: 0,
      duration: 600,
      useNativeDriver: true,
    }).start(() => setFase("selesai"));
  };
  const tampilPanduan = () => {
    setLangkah(0);
    setArah(1);
    setFase("panduan");
    Animated.timing(panduan, {
      toValue: 1,
      duration: 1100,
      easing: Easing.inOut(Easing.cubic),
      useNativeDriver: true,
    }).start();
  };

  useEffect(() => {
    let batal = false;
    Animated.timing(logo, {
      toValue: 1,
      duration: 1400,
      easing: Easing.out(Easing.back(1.4)),
      useNativeDriver: true,
    }).start();
    const denyut = Animated.loop(
      Animated.sequence([
        Animated.timing(napas, {
          toValue: 1,
          duration: 1500,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(napas, {
          toValue: 0,
          duration: 1500,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
      ]),
    );
    denyut.start();
    Animated.timing(kemajuan, {
      toValue: 1,
      duration: DURASI_LOGO - 500,
      easing: Easing.inOut(Easing.quad),
      useNativeDriver: false,
    }).start();
    (async () => {
      const sembunyi = await baca<boolean>(KEY.panduan, false);
      await new Promise((r) => setTimeout(r, DURASI_LOGO));
      if (batal) return;
      if (sembunyi) tutup();
      else tampilPanduan();
    })();
    return () => {
      batal = true;
      denyut.stop();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Buka ulang dari menu.
  useEffect(() => {
    const buka = () => {
      keluar.setValue(1);
      panduan.setValue(0);
      tampilPanduan();
    };
    pendengar.add(buka);
    return () => {
      pendengar.delete(buka);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const jangan = async () => {
    await tulis(KEY.panduan, true);
    tutup();
  };
  const maju = () => {
    if (langkah >= LANGKAH.length - 1) return tutup();
    setArah(1);
    setLangkah(langkah + 1);
  };
  const mundur = () => {
    if (langkah === 0) return;
    setArah(-1);
    setLangkah(langkah - 1);
  };

  if (fase === "selesai") return null;

  const terakhir = langkah === LANGKAH.length - 1;
  const l = LANGKAH[langkah];

  return (
    <Animated.View
      style={[StyleSheet.absoluteFill, s.latar, { opacity: keluar }]}
    >
      {/* Tampilan paling awal: hanya logo dan tulisan GIZI SEIMBANG. */}
      <Animated.View
        pointerEvents="none"
        style={[
          StyleSheet.absoluteFill,
          s.tengah,
          {
            opacity: panduan.interpolate({
              inputRange: [0, 0.6],
              outputRange: [1, 0],
              extrapolate: "clamp",
            }),
          },
        ]}
      >
        <Animated.View
          style={{
            width: "100%",
            alignItems: "center",
            opacity: logo,
            transform: [
              {
                scale: logo.interpolate({
                  inputRange: [0, 1],
                  outputRange: [0.6, 1],
                }),
              },
              {
                scale: panduan.interpolate({
                  inputRange: [0, 1],
                  outputRange: [1, 1.18],
                }),
              },
            ],
          }}
        >
          <Animated.View
            style={{
              width: "100%",
              alignItems: "center",
              transform: [
                {
                  scale: napas.interpolate({
                    inputRange: [0, 1],
                    outputRange: [1, 1.04],
                  }),
                },
              ],
            }}
          >
            <Image source={LOGO} style={s.logoBesar} contentFit="contain" />
          </Animated.View>
          <View style={s.jalur}>
            <Animated.View
              style={[
                s.jalurIsi,
                {
                  width: kemajuan.interpolate({
                    inputRange: [0, 1],
                    outputRange: ["0%", "100%"],
                  }),
                },
              ]}
            />
          </View>
        </Animated.View>
      </Animated.View>

      {/* Lima langkah, satu halaman per langkah. */}
      <Animated.View
        pointerEvents={fase === "panduan" ? "auto" : "none"}
        style={[
          StyleSheet.absoluteFill,
          {
            opacity: panduan,
          },
        ]}
      >
        <ScrollView
          contentContainerStyle={{
            flexGrow: 1,
            alignItems: "center",
            justifyContent: "center",
            paddingTop: insets.top + 24,
            paddingBottom: insets.bottom + 24,
            paddingLeft: insets.left + 24,
            paddingRight: insets.right + 24,
          }}
        >
          <View style={s.wadah}>
            <Text style={s.penghitung}>
              Langkah {langkah + 1} dari {LANGKAH.length}
            </Text>

            <Slide kunci={langkah} dari={arah}>
              <View style={s.halaman}>
                <Ilustrasi ikon={l.ikon} />
                <Text style={s.judul}>{l.judul}</Text>
                <Text style={s.isi}>{l.isi}</Text>
              </View>
            </Slide>

            <View style={s.titikBaris}>
              {LANGKAH.map((x, i) => (
                <View
                  key={x.judul}
                  style={[s.titik, i === langkah && s.titikOn]}
                />
              ))}
            </View>

            <TombolUtama teks={terakhir ? "Mulai" : "Lanjut"} onPress={maju} />

            <View style={s.bawah}>
              {langkah > 0 ? (
                <Tekan onPress={mundur} skala={0.95} style={s.tautan}>
                  <Text style={s.tautanTeks}>Kembali</Text>
                </Tekan>
              ) : (
                <View style={s.tautan} />
              )}
              {terakhir ? (
                <Tekan onPress={jangan} skala={0.95} style={s.tautan}>
                  <Text style={s.tautanTeks}>Jangan tampilkan lagi</Text>
                </Tekan>
              ) : (
                <Tekan onPress={tutup} skala={0.95} style={s.tautan}>
                  <Text style={s.tautanTeks}>Lewati</Text>
                </Tekan>
              )}
            </View>

            <Text style={s.disclaimer}>
              Bukan pengganti saran dokter atau ahli gizi.
            </Text>
          </View>
        </ScrollView>
      </Animated.View>
    </Animated.View>
  );
}

const s = buatGayaTerang({
  latar: { backgroundColor: K.putih, zIndex: 100 },
  tengah: { alignItems: "center", justifyContent: "center" },
  logoBesar: { width: "86%", maxWidth: 380, aspectRatio: 300 / 120 },
  jalur: {
    width: 120,
    height: 4,
    borderRadius: 2,
    backgroundColor: K.garis,
    overflow: "hidden",
    marginTop: 28,
  },
  jalurIsi: { height: "100%", borderRadius: 2, backgroundColor: K.hijau },
  nama: {
    fontSize: 22,
    fontWeight: "800",
    letterSpacing: 4,
    color: K.tinta,
    marginTop: 26,
  },

  wadah: { width: "100%", maxWidth: 420 },
  penghitung: {
    fontSize: 12,
    fontWeight: "800",
    letterSpacing: 1.5,
    color: K.hijau,
    textTransform: "uppercase",
    textAlign: "center",
  },
  halaman: { alignItems: "center", paddingVertical: 28 },
  ilustrasi: {
    width: 120,
    height: 120,
    borderRadius: 28,
    backgroundColor: K.hijau,
    alignItems: "center",
    justifyContent: "center",
    boxShadow: "0 14px 30px rgba(30, 158, 87, 0.30)",
  },
  judul: {
    fontSize: 28,
    lineHeight: 34,
    fontWeight: "800",
    letterSpacing: -0.6,
    color: K.tinta,
    textAlign: "center",
    marginTop: 30,
  },
  isi: {
    fontSize: 16,
    lineHeight: 24,
    color: K.abu,
    textAlign: "center",
    marginTop: 12,
  },

  titikBaris: {
    flexDirection: "row",
    justifyContent: "center",
    gap: 8,
    marginBottom: 22,
  },
  titik: { width: 8, height: 8, borderRadius: 4, backgroundColor: K.garis },
  titikOn: { width: 26, backgroundColor: K.hijau },

  bawah: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 8,
  },
  tautan: { minWidth: 80, paddingVertical: 12 },
  tautanTeks: { fontSize: 14, fontWeight: "700", color: K.abu },
  disclaimer: {
    fontSize: 12,
    lineHeight: 18,
    color: K.abu,
    textAlign: "center",
    marginTop: 8,
  },
});
