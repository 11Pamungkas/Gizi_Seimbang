// Titik masuk aplikasi. Penerjemah gaya untuk mode gelap harus dimuat sebelum modul lain
// membuat StyleSheet, karena itu diimpor paling awal.
import './src/lib/tema-patch';
import 'expo-router/entry';
