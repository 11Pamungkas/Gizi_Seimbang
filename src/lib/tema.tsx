import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { Appearance, View, useColorScheme } from 'react-native';

import { baca, tulis, KEY } from '@/lib/storage';
import { aturGelap } from '@/lib/tema-state';

export type ModeTema = 'terang' | 'gelap' | 'otomatis';

type Nilai = { mode: ModeTema; gelap: boolean; setMode: (m: ModeTema) => void };

const Konteks = createContext<Nilai>({ mode: 'otomatis', gelap: false, setMode: () => {} });
export const useTema = () => useContext(Konteks);

function terapkanKeSistem(m: ModeTema) {
  try {
    Appearance.setColorScheme(m === 'otomatis' ? 'unspecified' : m === 'gelap' ? 'dark' : 'light');
  } catch {
    // Perangkat atau versi yang tidak mendukung: abaikan, tema aplikasi tetap berjalan.
  }
}

// Menyimpan pilihan (terang, gelap, otomatis ikut sistem) dan memasang ulang tampilan saat berganti,
// sehingga seluruh gaya dihitung ulang dengan palet yang sesuai.
export function TemaProvider({ children }: { children: ReactNode }) {
  const sistem = useColorScheme();
  const [mode, setModeState] = useState<ModeTema>('otomatis');

  useEffect(() => {
    baca<ModeTema>(KEY.tema, 'otomatis').then((m) => {
      if (m === 'terang' || m === 'gelap' || m === 'otomatis') {
        setModeState(m);
        terapkanKeSistem(m);
      }
    });
  }, []);

  const gelap = mode === 'gelap' || (mode === 'otomatis' && sistem === 'dark');
  aturGelap(gelap); // sebelum anak dirender, agar gaya langsung memakai palet yang benar

  const nilai = useMemo<Nilai>(
    () => ({
      mode,
      gelap,
      setMode: (m) => {
        setModeState(m);
        terapkanKeSistem(m);
        tulis(KEY.tema, m);
      },
    }),
    [mode, gelap],
  );

  return (
    <Konteks.Provider value={nilai}>
      <View key={gelap ? 'gelap' : 'terang'} style={{ flex: 1, backgroundColor: gelap ? '#070e0a' : '#eaf0eb' }}>
        {children}
      </View>
    </Konteks.Provider>
  );
}
