// `@expo/metro-runtime` harus dimuat pertama untuk HMR/Fast Refresh.
// Penerjemah gaya untuk mode gelap dimuat sebelum modul layar lainnya.
import '@expo/metro-runtime';
import './src/lib/tema-patch';
import 'expo-router/entry';
