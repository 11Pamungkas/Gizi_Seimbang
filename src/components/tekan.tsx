import { useRef, type ReactNode } from 'react';
import {
  Animated,
  Platform,
  Pressable,
  StyleSheet,
  View,
  type PressableProps,
  type StyleProp,
  type ViewStyle,
} from 'react-native';

import { K, R } from '@/lib/warna';

const KLIK = { cursor: 'pointer' } as const;
const pegas = (v: Animated.Value, to: number) =>
  Animated.spring(v, { toValue: to, useNativeDriver: true, speed: 45, bounciness: 6 }).start();

type TekanProps = Omit<PressableProps, 'style' | 'children'> & {
  style?: StyleProp<ViewStyle>;
  children: ReactNode;
  skala?: number;
};

// Pembungkus tekan: mikro-interaksi taktil yang halus, natural, dan responsif.
export function Tekan({ style, children, skala = 0.97, onPressIn, onPressOut, onHoverIn, onHoverOut, ...rest }: TekanProps) {
  const v = useRef(new Animated.Value(1)).current;
  return (
    <Pressable
      {...rest}
      style={KLIK}
      onPressIn={(e) => {
        pegas(v, skala);
        onPressIn?.(e);
      }}
      onPressOut={(e) => {
        pegas(v, 1);
        onPressOut?.(e);
      }}
      onHoverIn={(e) => {
        pegas(v, 1.015);
        onHoverIn?.(e);
      }}
      onHoverOut={(e) => {
        pegas(v, 1);
        onHoverOut?.(e);
      }}>
      <Animated.View style={[style, { transform: [{ scale: v }] }]}>{children}</Animated.View>
    </Pressable>
  );
}

// Tombol utama berstandar produk modern (Linear/Apple/Stripe):
// - Pencahayaan bertingkat (top edge highlight + ambient shadow lembut)
// - Tipografi presisi dengan letter-spacing seimbang
// - Micro-physics spring saat hover & tekan
export function TombolUtama({
  teks,
  mati,
  onPress,
  icon,
}: {
  teks: string;
  mati?: boolean;
  onPress: () => void;
  icon?: ReactNode;
}) {
  const skala = useRef(new Animated.Value(1)).current;
  const geser = useRef(new Animated.Value(0)).current;
  const getar = useRef(new Animated.Value(0)).current;

  const panah = (to: number) =>
    Animated.spring(geser, { toValue: to, useNativeDriver: true, speed: 35, bounciness: 8 }).start();

  const goyang = () =>
    Animated.sequence(
      [-6, 6, -4, 4, 0].map((x) => Animated.timing(getar, { toValue: x, duration: 50, useNativeDriver: true })),
    ).start();

  return (
    <Pressable
      style={KLIK}
      onPress={() => {
        if (mati) goyang();
        else onPress();
      }}
      onPressIn={() => {
        pegas(skala, 0.98);
        panah(4);
      }}
      onPressOut={() => {
        pegas(skala, 1);
        panah(0);
      }}
      onHoverIn={() => {
        pegas(skala, 1.01);
        panah(3);
      }}
      onHoverOut={() => {
        pegas(skala, 1);
        panah(0);
      }}>
      <Animated.View
        style={[
          t.tombol,
          !mati && t.bayang,
          mati && t.mati,
          { transform: [{ translateX: getar }, { scale: skala }] },
        ]}>
        {/* Highlight tipis di sisi atas untuk kesan bevel halus buatan tangan */}
        <View style={t.topHighlight} />

        <Animated.Text style={[t.teks, mati && t.teksMati]}>{teks}</Animated.Text>

        {icon ? (
          icon
        ) : (
          <View style={t.lingkar}>
            <Animated.Text style={[t.panah, { transform: [{ translateX: geser }] }]}>
              →
            </Animated.Text>
          </View>
        )}
      </Animated.View>
    </Pressable>
  );
}

const t = StyleSheet.create({
  tombol: {
    position: 'relative',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    backgroundColor: '#15803D', // Emerald yang kaya, bukan hijau neon flat
    paddingVertical: 15,
    paddingHorizontal: 24,
    borderRadius: 14, // Sudut rounded modern 14px (bukan pill raksasa)
    borderWidth: 1,
    borderColor: '#166534',
    overflow: 'hidden',
  },
  bayang: {
    boxShadow:
      '0 1px 2px rgba(0, 0, 0, 0.05), 0 6px 18px rgba(21, 128, 61, 0.22)',
  },
  topHighlight: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.28)',
  },
  mati: {
    backgroundColor: '#E2E8F0',
    borderColor: '#CBD5E1',
  },
  teks: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
    letterSpacing: -0.2,
  },
  teksMati: {
    color: '#94A3B8',
  },
  lingkar: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: 'rgba(255, 255, 255, 0.18)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  panah: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '700',
    lineHeight: 16,
  },
});
