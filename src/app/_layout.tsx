import { DarkTheme, DefaultTheme, ThemeProvider } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useEffect } from "react";
import { AppState, View } from "react-native";

import AppTabs from "@/components/app-tabs";
import SplashAwal from "@/components/splash-awal";
import { tandaiHariTerlewat } from "@/lib/checkin";
import { baca, KEY } from "@/lib/storage";
import { TemaProvider, useTema } from "@/lib/tema";
import type { Program } from "@/lib/types";

// Tema navigasi: hijau terang, atau hijau-hitam untuk mode gelap.
const TERANG = {
  ...DefaultTheme,
  colors: { ...DefaultTheme.colors, background: "#EAF0EB" },
};
const GELAP = {
  ...DarkTheme,
  colors: { ...DarkTheme.colors, background: "#070E0A", card: "#0F1C15", text: "#E8F3EA", border: "#22372B" },
};

// Hari yang lewat tanpa check-in ditandai "terlewat" setiap aplikasi dibuka atau kembali aktif.
async function tandaiTerlewat() {
  const program = await baca<Program | null>(KEY.program, null);
  if (program) await tandaiHariTerlewat(program);
}

function Isi() {
  const { gelap } = useTema();
  return (
    <ThemeProvider value={gelap ? GELAP : TERANG}>
      <StatusBar style={gelap ? "light" : "dark"} />
      <AppTabs />
    </ThemeProvider>
  );
}

export default function RootLayout() {
  useEffect(() => {
    tandaiTerlewat();
    const langganan = AppState.addEventListener("change", (status) => {
      if (status === "active") tandaiTerlewat();
    });
    return () => langganan.remove();
  }, []);

  return (
    <View style={{ flex: 1 }}>
      {/* Layar pembuka di luar TemaProvider agar tidak diulang saat tema berganti. */}
      <TemaProvider>
        <Isi />
      </TemaProvider>
      <SplashAwal />
    </View>
  );
}
