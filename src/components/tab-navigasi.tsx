import { Tabs } from 'expo-router';
import { View } from 'react-native';

import MenuHamburger from '@/components/menu-hamburger';

// Navigasi lewat menu hamburger (menu-hamburger.tsx). Bilah tab bawaan disembunyikan.
export default function TabNavigasi() {
  return (
    <View style={{ flex: 1 }}>
      <Tabs tabBar={() => null} screenOptions={{ headerShown: false }}>
        <Tabs.Screen name="index" options={{ title: 'Kebutuhan' }} />
        <Tabs.Screen name="kalkulator" options={{ title: 'Makanan' }} />
        <Tabs.Screen name="program" options={{ title: 'Program' }} />
        <Tabs.Screen name="checkin" options={{ title: 'Check-in' }} />
        <Tabs.Screen name="berat" options={{ title: 'Berat' }} />
        <Tabs.Screen name="explore" options={{ href: null }} />
      </Tabs>
      <MenuHamburger />
    </View>
  );
}
