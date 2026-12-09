import { StyleSheet } from 'react-native';

import { sedangGelap } from './tema-state';

// Dua mode tampilan, dengan kontras yang jelas:
// - Putih (terang): halaman abu-hijau lembut dan kartu putih, garis dan teks lebih tegas agar tidak silau atau pudar.
// - Hitam (gelap): latar hampir hitam dengan sedikit rona hijau, teks terang.
// StyleSheet.create dibungkus agar warna diterjemahkan setiap kali gaya dipakai, untuk semua layar.
// Modul ini harus dimuat paling awal (lihat index.js di akar proyek).

// ---- Mode putih: memperkuat kontras warna yang terlalu pucat ----
const LATAR_TERANG: Record<string, string> = {
  '#f4faf6': '#eaf0eb',
  '#f2faf4': '#eaf0eb',
  '#dce8e0': '#b8cabd',
  '#e2e8f0': '#b8cabd',
  '#d8f0e0': '#cfe8d8',
  '#fbeae8': '#f8dad6',
  '#f8fafc': '#f1f5f2',
};
const TEKS_TERANG: Record<string, string> = {
  '#5c7364': '#3e5546',
  '#10291a': '#0b1f13',
};

// ---- Mode hitam: latar dan garis tepi ----
const LATAR_GELAP: Record<string, string> = {
  '#f4faf6': '#070e0a', // halaman
  '#f2faf4': '#070e0a',
  '#eaf0eb': '#070e0a',
  '#ffffff': '#0f1c15', // kartu
  '#fff': '#0f1c15',
  '#f8fafc': '#0f1c15',
  '#f1f5f2': '#0f1c15',
  '#dce8e0': '#22372b', // garis
  '#e2e8f0': '#22372b',
  '#b8cabd': '#22372b',
  '#d8f0e0': '#14301f', // hijau muda (chip, ikon)
  '#cfe8d8': '#14301f',
  '#fbeae8': '#331a17', // merah muda (peringatan)
  '#f8dad6': '#331a17',
  '#10291a': '#e8f3ea',
  '#0b1f13': '#e8f3ea',
  '#8fa89b': '#3a5547', // tombol nonaktif
  '#9db5a6': '#3a5547',
};

// Warna teks mode hitam: yang gelap menjadi terang. Putih (teks di atas tombol hijau) tidak diubah.
const TEKS_GELAP: Record<string, string> = {
  '#10291a': '#e8f3ea',
  '#0b1f13': '#e8f3ea',
  '#5c7364': '#9db5a5',
  '#3e5546': '#9db5a5',
  '#14773f': '#6fd79b',
  '#1e9e57': '#4cd68a',
  '#c0392b': '#ff8a7a',
  '#b3261e': '#ff8a7a',
  '#b7791f': '#e6b04a',
  '#d9694b': '#f0907a',
};

function hexKeHsl(hex: string): [number, number, number] | null {
  const m = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(hex);
  if (!m) return null;
  let x = m[1];
  if (x.length === 3) x = x.split('').map((c) => c + c).join('');
  const r = parseInt(x.slice(0, 2), 16) / 255;
  const g = parseInt(x.slice(2, 4), 16) / 255;
  const b = parseInt(x.slice(4, 6), 16) / 255;
  const maks = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const l = (maks + min) / 2;
  const d = maks - min;
  if (d === 0) return [0, 0, l];
  const s = d / (1 - Math.abs(2 * l - 1));
  let h = 0;
  if (maks === r) h = ((g - b) / d) % 6;
  else if (maks === g) h = (b - r) / d + 2;
  else h = (r - g) / d + 4;
  return [(h * 60 + 360) % 360, s, l];
}

function hslKeHex(h: number, s: number, l: number) {
  const c = (1 - Math.abs(2 * l - 1)) * s;
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
  const m = l - c / 2;
  const [r, g, b] = h < 60 ? [c, x, 0] : h < 120 ? [x, c, 0] : h < 180 ? [0, c, x] : h < 240 ? [0, x, c] : h < 300 ? [x, 0, c] : [c, 0, x];
  const kodeHex = (n: number) => Math.round((n + m) * 255).toString(16).padStart(2, '0');
  return `#${kodeHex(r)}${kodeHex(g)}${kodeHex(b)}`;
}

// Cadangan mode hitam untuk warna yang tidak ada di tabel (misalnya warna tetap di layar buatan lain).
function cadanganGelap(hex: string, jenis: 'teks' | 'garis' | 'latar') {
  const hsl = hexKeHsl(hex);
  if (!hsl) return hex;
  const [h, s, l] = hsl;
  if (jenis === 'teks') return l < 0.5 ? hslKeHex(h, s * 0.8, Math.min(0.95, 0.95 - l * 0.5)) : hex;
  if (jenis === 'garis') return l > 0.8 ? hslKeHex(h, s * 0.5, 0.18 + (1 - l) * 0.4) : hex;
  if (l > 0.8) return hslKeHex(h, s * 0.5, 0.05 + (1 - l) * 0.5);
  if (l > 0.55) return hslKeHex(h, s * 0.5, 0.22);
  return hex;
}

// Cadangan mode putih: gelapkan sedikit warna garis dan latar yang sangat pucat.
function cadanganTerang(hex: string, jenis: 'teks' | 'garis' | 'latar') {
  const hsl = hexKeHsl(hex);
  if (!hsl) return hex;
  const [h, s, l] = hsl;
  if (jenis === 'garis' && l > 0.8 && l < 0.97) return hslKeHex(h, s, 0.72);
  if (jenis === 'teks' && l > 0.3 && l < 0.55 && s < 0.4) return hslKeHex(h, s, Math.max(0.25, l - 0.1));
  return hex;
}

function petaWarna(kunci: string, nilai: string, gelap: boolean) {
  const v = nilai.trim().toLowerCase();
  // rgba, transparent, dan nama warna lain dibiarkan (biasanya lapisan tembus pandang).
  if (v !== 'white' && v !== 'black' && !v.startsWith('#')) return nilai;
  const hex = v === 'white' ? '#ffffff' : v === 'black' ? '#000000' : v;
  const teks = kunci === 'color' || kunci === 'textDecorationColor';
  const garis = !teks && /^border.*Color$/.test(kunci);
  const jenis = teks ? 'teks' : garis ? 'garis' : 'latar';

  if (gelap) {
    if (teks) return TEKS_GELAP[hex] ?? cadanganGelap(hex, jenis);
    return LATAR_GELAP[hex] ?? cadanganGelap(hex, jenis);
  }
  if (teks) return TEKS_TERANG[hex] ?? cadanganTerang(hex, jenis);
  return LATAR_TERANG[hex] ?? cadanganTerang(hex, jenis);
}

const buatAsli = StyleSheet.create;

// Layar pembuka memakai ini agar selalu terang, apa pun tema yang dipilih.
export const buatGayaTerang = buatAsli;

try {
  (StyleSheet as unknown as { create: (gaya: unknown) => unknown }).create = (gaya: unknown) => {
    // Salinan dangkal agar Proxy tidak terkena aturan objek beku.
    const asli = { ...(buatAsli(gaya as never) as Record<string, unknown>) };
    const cache = { terang: new Map<string, Record<string, unknown>>(), gelap: new Map<string, Record<string, unknown>>() };

    return new Proxy(asli, {
      get(target, prop) {
        if (typeof prop !== 'string' || !Object.prototype.hasOwnProperty.call(target, prop)) {
          return Reflect.get(target, prop);
        }
        const nilai = target[prop];
        if (!nilai || typeof nilai !== 'object') return nilai;
        const gelap = sedangGelap();
        const simpanan = gelap ? cache.gelap : cache.terang;
        let hasil = simpanan.get(prop);
        if (!hasil) {
          hasil = {};
          const sumber = nilai as Record<string, unknown>;
          for (const k of Object.keys(sumber)) {
            const v = sumber[k];
            hasil[k] = typeof v === 'string' && /color$/i.test(k) ? petaWarna(k, v, gelap) : v;
          }
          simpanan.set(prop, hasil);
        }
        return hasil;
      },
    });
  };
} catch {
  // Jika StyleSheet dibekukan oleh runtime, biarkan bawaan tetap berjalan.
}
