import { Platform, StyleSheet, Text, TextInput, View } from 'react-native';

import { Tekan } from '@/components/tekan';
import { K, R } from '@/lib/warna';

type Opsi = { id: string; label: string };

export function Pil({ opsi, nilai, onPilih }: { opsi: Opsi[]; nilai: string; onPilih: (id: string) => void }) {
  return (
    <View style={s.pilRow}>
      {opsi.map((o) => {
        const on = nilai === o.id;
        return (
          <Tekan key={o.id} onPress={() => onPilih(o.id)} skala={0.93} style={[s.pil, on && s.pilOn]}>
            <Text style={[s.pilTeks, on && s.pilTeksOn]}>{o.label}</Text>
          </Tekan>
        );
      })}
    </View>
  );
}

export function Isian(props: {
  label: string;
  unit: string;
  value: string;
  onChange: (v: string) => void;
  error?: string;
  maks?: number;
  desimal?: boolean;
}) {
  const { label, unit, value, onChange, error, maks = 3, desimal } = props;
  return (
    <View style={{ flex: 1 }}>
      <View style={[s.isianKotak, error ? { borderColor: K.merah } : null]}>
        <Text style={s.kecil}>{label}</Text>
        <View style={s.isianBaris}>
          <TextInput
            style={s.isian}
            value={value}
            keyboardType={desimal ? 'decimal-pad' : 'number-pad'}
            maxLength={maks}
            onChangeText={(t) => onChange(t.replace(desimal ? /[^0-9.,]/g : /[^0-9]/g, ''))}
            placeholder="0"
            placeholderTextColor={K.garis}
          />
          <Text style={s.satuan}>{unit}</Text>
        </View>
      </View>
      <Text style={s.galat}>{error ?? ' '}</Text>
    </View>
  );
}

const s = StyleSheet.create({
  pilRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 22 },
  pil: {
    paddingVertical: 10,
    paddingHorizontal: 18,
    borderRadius: R.pil,
    borderWidth: 1,
    borderColor: K.garis,
    backgroundColor: K.putih,
  },
  pilOn: { backgroundColor: K.hijau, borderColor: K.hijau },
  pilTeks: { fontSize: 15, fontWeight: '600', color: K.tinta },
  pilTeksOn: { color: K.putih, fontWeight: '700' },

  kecil: { fontSize: 12, fontWeight: '600', color: K.abu },
  isianKotak: {
    backgroundColor: K.putih,
    borderWidth: 1.5,
    borderColor: K.garis,
    borderRadius: R.kotak,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  isianBaris: { flexDirection: 'row', alignItems: 'baseline' },
  isian: {
    flex: 1,
    minWidth: 0,
    fontSize: 28,
    fontWeight: '800',
    color: K.tinta,
    paddingVertical: 2,
    ...(Platform.OS === 'web' ? ({ outlineStyle: 'none' } as any) : {}),
  },
  satuan: { fontSize: 13, fontWeight: '600', color: K.abu },
  galat: { fontSize: 12, color: K.merah, marginTop: 4, marginLeft: 4 },
});
