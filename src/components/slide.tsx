import { useEffect, useRef, type ReactNode } from "react";
import { Animated, Easing } from "react-native";

// Isi geser masuk dari samping setiap kali `kunci` berubah.
export function Slide({
  kunci,
  dari,
  children,
}: {
  kunci: number;
  dari: 1 | -1;
  children: ReactNode;
}) {
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    v.setValue(0);
    Animated.timing(v, {
      toValue: 1,
      duration: 520,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start();
  }, [kunci, v]);
  return (
    <Animated.View
      style={{
        opacity: v,
        transform: [
          {
            translateX: v.interpolate({
              inputRange: [0, 1],
              outputRange: [dari * 36, 0],
            }),
          },
        ],
      }}
    >
      {children}
    </Animated.View>
  );
}
