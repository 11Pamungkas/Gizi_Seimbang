import { usePathname, useRouter } from "expo-router";
import { useEffect, useRef, useState } from "react";
import {
  Animated,
  AppState,
  BackHandler,
  Easing,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { IkonTab, type NamaIkon } from "@/components/ikon-tab";
import { bukaPanduan } from "@/components/splash-awal";
import { Tekan } from "@/components/tekan";
import { useTema, type ModeTema } from "@/lib/tema";
import { ambilCheckins, hariIni } from "@/lib/checkin";
import { baca, KEY } from "@/lib/storage";
import type { Profil, Program } from "@/lib/types";
import { K } from "@/lib/warna";

const MENU: {
  href: "/" | "/kalkulator" | "/program" | "/checkin" | "/berat";
  label: string;
  ket: string;
  ikon: NamaIkon;
}[] = [
  {
    href: "/",
    label: "Kebutuhan",
    ket: "Kalori, karbohidrat, dan protein harian",
    ikon: "api",
  },
  {
    href: "/kalkulator",
    label: "Catat makanan",
    ket: "Catat yang Anda makan hari ini",
    ikon: "sendok",
  },
  {
    href: "/program",
    label: "Program diet",
    ket: "Target kalori, saran makan, olahraga",
    ikon: "target",
  },
  {
    href: "/checkin",
    label: "Check-in harian",
    ket: "Centang kegiatan dan pantau streak",
    ikon: "kalender",
  },
  {
    href: "/berat",
    label: "Berat badan",
    ket: "Catat dan pantau perkembangan",
    ikon: "meteran",
  },
];

const TOMBOL = 46;

// Semua menu ada di tombol hamburger. Tombolnya berubah menjadi X saat menu terbuka.
export default function MenuHamburger() {
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const router = useRouter();
  const pathname = usePathname();

  const [tampil, setTampil] = useState(false); // panel terpasang (termasuk saat animasi menutup)
  const [terbuka, setTerbuka] = useState(false);
  const [perluCheckin, setPerluCheckin] = useState(false);
  const [nama, setNama] = useState("");
  const buka = useRef(new Animated.Value(0)).current;

  const ubah = (ke: boolean) => {
    setTerbuka(ke);
    if (ke) setTampil(true);
    Animated.timing(buka, {
      toValue: ke ? 1 : 0,
      duration: 300,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start(({ finished }) => {
      if (finished && !ke) setTampil(false);
    });
  };

  // Tombol kembali Android menutup menu lebih dulu.
  useEffect(() => {
    if (Platform.OS !== "android" || !terbuka) return;
    const langganan = BackHandler.addEventListener("hardwareBackPress", () => {
      ubah(false);
      return true;
    });
    return () => langganan.remove();
  }, [terbuka]);

  // Titik kecil jika program sudah ada tetapi check-in hari ini belum selesai.
  useEffect(() => {
    let batal = false;
    const cek = async () => {
      const profil = await baca<Profil | null>(KEY.profil, null);
      if (!batal) setNama(profil?.nama ?? "");
      const program = await baca<Program | null>(KEY.program, null);
      if (!program) {
        if (!batal) setPerluCheckin(false);
        return;
      }
      const data = (await ambilCheckins()).find((c) => c.tanggal === hariIni());
      if (!batal) setPerluCheckin(!data || data.status === "sebagian");
    };
    cek();
    const langganan = AppState.addEventListener("change", (st) => {
      if (st === "active") cek();
    });
    return () => {
      batal = true;
      langganan.remove();
    };
  }, [pathname, terbuka]);

  const lebarPanel = Math.min(width * 0.86, 360);
  const atas = insets.top + 12;
  const kanan = width >= 900 ? 24 : 16;

  const pilih = (href: (typeof MENU)[number]["href"]) => {
    ubah(false);
    router.navigate(href);
  };

  // Tiga garis hamburger menjadi X.
  const garis = (arah: -1 | 0 | 1) => {
    if (arah === 0) {
      return {
        opacity: buka.interpolate({
          inputRange: [0, 0.6],
          outputRange: [1, 0],
          extrapolate: "clamp" as const,
        }),
        transform: [
          {
            scaleX: buka.interpolate({
              inputRange: [0, 1],
              outputRange: [1, 0.2],
            }),
          },
        ],
      };
    }
    return {
      transform: [
        {
          translateY: buka.interpolate({
            inputRange: [0, 1],
            outputRange: [0, arah * 6.75],
          }),
        },
        {
          rotate: buka.interpolate({
            inputRange: [0, 1],
            outputRange: ["0deg", `${arah * -45}deg`],
          }),
        },
      ],
    };
  };

  return (
    <>
      {tampil && (
        <View style={[StyleSheet.absoluteFill, { pointerEvents: "box-none" }]}>
          <Animated.View
            style={[StyleSheet.absoluteFill, s.tirai, { opacity: buka }]}
          >
            <Pressable
              style={StyleSheet.absoluteFill}
              onPress={() => ubah(false)}
              accessibilityLabel="Tutup menu"
            />
          </Animated.View>

          <Animated.View
            style={[
              s.panel,
              {
                width: lebarPanel,
                transform: [
                  {
                    translateX: buka.interpolate({
                      inputRange: [0, 1],
                      outputRange: [lebarPanel, 0],
                    }),
                  },
                ],
              },
            ]}
          >
            <ScrollView
              style={{ flex: 1 }}
              contentContainerStyle={{
                flexGrow: 1,
                paddingTop: atas,
                paddingBottom: insets.bottom + 20,
              }}
              keyboardShouldPersistTaps="handled"
            >
            <Text style={s.merek}>GIZI SEIMBANG</Text>
            <Text style={s.sapa} numberOfLines={2}>
              {nama ? `Halo, ${nama}` : "Menu"}
            </Text>

            <View style={{ marginTop: 18, gap: 6 }}>
              {MENU.map((m, i) => {
                const aktif = pathname === m.href;
                const awal = 0.25 + i * 0.09;
                return (
                  <Animated.View
                    key={m.href}
                    style={{
                      opacity: buka.interpolate({
                        inputRange: [awal, awal + 0.35],
                        outputRange: [0, 1],
                        extrapolate: "clamp",
                      }),
                      transform: [
                        {
                          translateX: buka.interpolate({
                            inputRange: [awal, awal + 0.35],
                            outputRange: [28, 0],
                            extrapolate: "clamp",
                          }),
                        },
                      ],
                    }}
                  >
                    <Tekan
                      onPress={() => pilih(m.href)}
                      skala={0.97}
                      style={[s.item, aktif && s.itemOn]}
                    >
                      <View style={[s.ikonKotak, aktif && s.ikonKotakOn]}>
                        <IkonTab
                          nama={m.ikon}
                          warna={aktif ? K.putih : K.hijau}
                          aktif={aktif}
                        />
                      </View>
                      <View style={{ flex: 1 }}>
                        <Text style={[s.itemJudul, aktif && s.teksOn]}>
                          {m.label}
                        </Text>
                        <Text
                          style={[s.itemKet, aktif && s.ketOn]}
                          numberOfLines={2}
                        >
                          {m.ket}
                        </Text>
                      </View>
                      {m.href === "/checkin" && perluCheckin ? (
                        <View style={s.titikItem} />
                      ) : null}
                    </Tekan>
                  </Animated.View>
                );
              })}
            </View>
            <Tekan
              onPress={() => {
                ubah(false);
                bukaPanduan();
              }}
              skala={0.97}
              style={s.panduan}
            >
              <Text style={s.panduanTeks}>Cara menggunakan aplikasi</Text>
            </Tekan>
            <PilihTema />
            <Text style={s.catatan}>
              Bukan pengganti saran dokter atau ahli gizi.
            </Text>
            </ScrollView>
          </Animated.View>
        </View>
      )}

      <Pressable
        accessibilityRole="button"
        accessibilityLabel={terbuka ? "Tutup menu" : "Buka menu"}
        onPress={() => ubah(!terbuka)}
        style={[s.tombol, { top: atas, right: kanan, cursor: "pointer" }]}
      >
        <View style={s.garisWadah}>
          <Animated.View style={[s.garis, garis(1)]} />
          <Animated.View style={[s.garis, garis(0)]} />
          <Animated.View style={[s.garis, garis(-1)]} />
        </View>
        {perluCheckin && !terbuka ? <View style={s.titikTombol} /> : null}
      </Pressable>
    </>
  );
}

const OPSI_TEMA: { id: ModeTema; label: string }[] = [
  { id: "terang", label: "Terang" },
  { id: "gelap", label: "Gelap" },
  { id: "otomatis", label: "Otomatis" },
];

// Pilihan tampilan: terang, gelap, atau mengikuti pengaturan perangkat.
function PilihTema() {
  const { mode, setMode } = useTema();
  return (
    <View style={{ marginTop: 18 }}>
      <Text style={s.temaJudul}>TAMPILAN</Text>
      <View style={s.temaBaris}>
        {OPSI_TEMA.map((o) => (
          <View key={o.id} style={{ flex: 1 }}>
            <Tekan
              onPress={() => setMode(o.id)}
              skala={0.95}
              style={[s.temaItem, mode === o.id && s.temaItemOn]}
            >
              <Text style={[s.temaTeks, mode === o.id && s.temaTeksOn]}>
                {o.label}
              </Text>
            </Tekan>
          </View>
        ))}
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  temaJudul: {
    fontSize: 11,
    fontWeight: "800",
    letterSpacing: 1.5,
    color: K.abu,
    marginBottom: 8,
  },
  temaBaris: { flexDirection: "row", gap: 6 },
  temaItem: {
    paddingVertical: 11,
    alignItems: "center",
    borderRadius: 4,
    borderWidth: 1.5,
    borderColor: K.garis,
  },
  temaItemOn: { backgroundColor: K.hijau, borderColor: K.hijau },
  temaTeks: { fontSize: 13, fontWeight: "700", color: K.tinta },
  temaTeksOn: { color: K.putih },
  panduan: {
    marginTop: 14,
    paddingVertical: 12,
    alignItems: "center",
    borderWidth: 1.5,
    borderColor: K.hijau,
    borderRadius: 4,
  },
  panduanTeks: { fontSize: 14, fontWeight: "800", color: K.hijau },
  tombol: {
    position: "absolute",
    width: TOMBOL,
    height: TOMBOL,
    borderRadius: 6,
    backgroundColor: K.hijau,
    alignItems: "center",
    justifyContent: "center",
    zIndex: 50,
    boxShadow: "0 6px 18px rgba(30, 158, 87, 0.35)",
  },
  garisWadah: { width: 20, height: 16, justifyContent: "space-between" },
  garis: { height: 2.5, borderRadius: 2, backgroundColor: K.putih },
  titikTombol: {
    position: "absolute",
    top: 6,
    right: 6,
    width: 11,
    height: 11,
    borderRadius: 6,
    backgroundColor: K.merah,
    borderWidth: 2,
    borderColor: K.hijau,
  },

  tirai: { backgroundColor: "rgba(16, 41, 26, 0.45)" },
  panel: {
    position: "absolute",
    top: 0,
    right: 0,
    bottom: 0,
    backgroundColor: K.putih,
    paddingHorizontal: 18,
    borderLeftWidth: 4,
    borderLeftColor: K.hijau,
    boxShadow: "-12px 0 40px rgba(16, 41, 26, 0.18)",
  },
  merek: {
    fontSize: 12,
    fontWeight: "800",
    letterSpacing: 2,
    color: K.hijau,
    marginTop: 10,
  },
  sapa: {
    fontSize: 32,
    fontWeight: "800",
    letterSpacing: -0.8,
    color: K.tinta,
    marginTop: 4,
  },

  item: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    padding: 12,
    borderRadius: 4,
    borderWidth: 1.5,
    borderColor: K.garis,
  },
  itemOn: { backgroundColor: K.hijau, borderColor: K.hijau },
  ikonKotak: {
    width: 44,
    height: 44,
    borderRadius: 4,
    backgroundColor: K.hijauMuda,
    alignItems: "center",
    justifyContent: "center",
  },
  ikonKotakOn: { backgroundColor: "rgba(255, 255, 255, 0.22)" },
  itemJudul: { fontSize: 16, fontWeight: "800", color: K.tinta },
  teksOn: { color: K.putih },
  ketOn: { color: "rgba(255, 255, 255, 0.85)" },
  itemKet: { fontSize: 12, lineHeight: 17, color: K.abu, marginTop: 2 },
  titikItem: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: K.merah,
  },
  catatan: {
    marginTop: "auto",
    paddingTop: 20,
    fontSize: 12,
    lineHeight: 18,
    color: K.abu,
  },
});
