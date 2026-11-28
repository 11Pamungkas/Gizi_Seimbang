import { useEffect, useRef } from 'react';
import { Animated } from 'react-native';
import Svg, { Circle, Path, Rect } from 'react-native-svg';

export type NamaIkon = 'api' | 'sendok' | 'target' | 'kalender' | 'meteran';

// Ikon garis (gaya Lucide, lisensi MIT). Saat aktif: garis lebih tebal, isi tipis, dan memantul masuk.
export function IkonTab({ nama, warna, aktif }: { nama: NamaIkon; warna: string; aktif: boolean }) {
  const skala = useRef(new Animated.Value(1)).current;
  useEffect(() => {
    if (!aktif) return;
    skala.setValue(0.7);
    Animated.spring(skala, { toValue: 1, useNativeDriver: true, speed: 14, bounciness: 14 }).start();
  }, [aktif, skala]);

  const garis = {
    stroke: warna,
    strokeWidth: aktif ? 2.4 : 2,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
  };
  const isi = aktif ? 'rgba(255, 255, 255, 0.24)' : 'none';

  return (
    <Animated.View style={{ width: 24, height: 24, transform: [{ scale: skala }] }}>
      <Svg width={24} height={24} viewBox="0 0 24 24" fill="none">
        {nama === 'api' && (
          <Path
            {...garis}
            fill={isi}
            d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z"
          />
        )}
        {nama === 'sendok' && (
          <>
            <Path {...garis} d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2" />
            <Path {...garis} d="M7 2v20" />
            <Path {...garis} fill={isi} d="M21 15V2a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3Zm0 0v7" />
          </>
        )}
        {nama === 'target' && (
          <>
            <Circle {...garis} cx={12} cy={12} r={10} />
            <Circle {...garis} cx={12} cy={12} r={6} />
            <Circle {...garis} fill={isi} cx={12} cy={12} r={2} />
          </>
        )}
        {nama === 'kalender' && (
          <>
            <Path {...garis} d="M8 2v4" />
            <Path {...garis} d="M16 2v4" />
            <Rect {...garis} fill={isi} x={3} y={4} width={18} height={18} rx={2} />
            <Path {...garis} d="M3 10h18" />
            <Path {...garis} d="m9 16 2 2 4-4" />
          </>
        )}
        {nama === 'meteran' && (
          <>
            <Path {...garis} d="m12 14 4-4" />
            <Path {...garis} d="M3.34 19a10 10 0 1 1 17.32 0" />
          </>
        )}
      </Svg>
    </Animated.View>
  );
}
