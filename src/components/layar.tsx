import type { ReactNode } from "react";
import {
    ScrollView,
    StyleSheet,
    Text,
    View,
    useWindowDimensions,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { BAYANG, K, R } from "@/lib/warna";

export const LEBAR_DESKTOP = 900;
export const useLebar = () => useWindowDimensions().width >= LEBAR_DESKTOP;

// Kerangka halaman: area aman di semua sisi, lebar dibatasi, dan judul tidak menabrak tombol menu.
export function Layar({
  judul,
  sub,
  children,
}: {
  judul: string;
  sub?: string;
  children: ReactNode;
}) {
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const lebar = width >= LEBAR_DESKTOP;
  const kecil = width < 360;
  const samping = lebar ? 40 : kecil ? 14 : 20;

  return (
    <View style={{ flex: 1, backgroundColor: K.kertas }}>
      <ScrollView
        keyboardShouldPersistTaps="handled"
        style={{ width: "100%" }}
        contentContainerStyle={{
          alignItems: "center",
          paddingTop: insets.top + (lebar ? 36 : 18),
          paddingBottom: insets.bottom + 40,
          paddingLeft: insets.left + samping,
          paddingRight: insets.right + samping,
        }}
      >
        <View style={{ width: "100%", maxWidth: lebar ? 1120 : 560 }}>
          <Text
            style={[
              s.judul,
              lebar && { fontSize: 40, lineHeight: 46 },
              kecil && { fontSize: 26, lineHeight: 32 },
              !lebar && { paddingRight: 56 }, // ruang untuk tombol hamburger
            ]}
          >
            {judul}
          </Text>
          {sub ? <Text style={s.sub}>{sub}</Text> : null}
          {children}
        </View>
      </ScrollView>
    </View>
  );
}

export function Kartu({
  children,
  gelap,
}: {
  children: ReactNode;
  gelap?: boolean;
}) {
  return <View style={[s.kartu, gelap && s.kartuGelap]}>{children}</View>;
}

export function Bagian({ children }: { children: string }) {
  return <Text style={s.bagian}>{children}</Text>;
}

export function Ubin({
  label,
  angka,
  sub,
}: {
  label: string;
  angka: string;
  sub?: string;
}) {
  return (
    <View style={s.ubin}>
      <Text style={s.ubinLabel}>{label}</Text>
      <Text style={s.ubinAngka} numberOfLines={1} adjustsFontSizeToFit>
        {angka}
      </Text>
      {sub ? <Text style={s.ubinSub}>{sub}</Text> : null}
    </View>
  );
}

export function Peringatan({
  children,
  lembut,
}: {
  children: ReactNode;
  lembut?: boolean;
}) {
  return (
    <View style={[s.peringatan, lembut && s.peringatanLembut]}>
      <Text style={[s.peringatanTeks, lembut && { color: K.hijauTua }]}>
        {children}
      </Text>
    </View>
  );
}

export const Disclaimer = () => (
  <Text style={s.disclaimer}>Bukan pengganti saran dokter atau ahli gizi.</Text>
);

const s = StyleSheet.create({
  judul: {
    fontSize: 30,
    lineHeight: 36,
    fontWeight: "800",
    letterSpacing: -0.7,
    color: K.tinta,
  },
  sub: {
    fontSize: 15,
    lineHeight: 22,
    color: K.abu,
    marginTop: 6,
    maxWidth: 560,
  },
  kartu: {
    backgroundColor: K.putih,
    borderRadius: R.kartu,
    borderWidth: 1,
    borderColor: K.garis,
    padding: 16,
    marginTop: 14,
    boxShadow: BAYANG,
  },
  kartuGelap: { backgroundColor: K.hijauTua, borderColor: K.hijauTua },
  bagian: {
    fontSize: 20,
    fontWeight: "800",
    letterSpacing: -0.3,
    color: K.tinta,
    marginTop: 28,
  },
  ubin: {
    flex: 1,
    minWidth: 96,
    backgroundColor: K.putih,
    borderRadius: R.kotak,
    borderWidth: 1,
    borderColor: K.garis,
    padding: 12,
    boxShadow: BAYANG,
  },
  ubinLabel: { fontSize: 11, fontWeight: "700", color: K.abu },
  ubinAngka: {
    fontSize: 22,
    fontWeight: "900",
    color: K.hijauTua,
    marginTop: 4,
  },
  ubinSub: { fontSize: 11, color: K.abu, marginTop: 2 },
  peringatan: {
    backgroundColor: K.merahMuda,
    borderRadius: R.kotak,
    padding: 12,
    marginTop: 12,
  },
  peringatanLembut: { backgroundColor: K.hijauMuda },
  peringatanTeks: { fontSize: 13, lineHeight: 19, color: K.merah },
  disclaimer: { fontSize: 12, lineHeight: 18, color: K.abu, marginTop: 20 },
});
