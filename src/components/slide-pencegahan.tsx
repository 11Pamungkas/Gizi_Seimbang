import { useState } from "react";
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  useWindowDimensions,
} from "react-native";

export type SlidePenyakit = {
  id: string;
  tag: string;
  judul: string;
  subtitle: string;
  deskripsi: string;
  batasAman: { label: string; nilai: string };
  faktorPemicu: string;
  langkahPencegahan: string[];
  gejalaWaspada: string[];
};

export const DAFTAR_SLIDE: SlidePenyakit[] = [
  {
    id: "diabetes",
    tag: "Metabolik",
    judul: "Diabetes Melitus Tipe 2",
    subtitle: "Resistensi Insulin & Gula Darah Tinggi",
    deskripsi:
      "Terjadi saat sel tubuh tidak lagi merespons hormon insulin dengan baik akibat lonjakan glukosa kronis dari pola konsumsi manis dan gaya hidup sedentari.",
    batasAman: {
      label: "Batas Gula Harian",
      nilai: "Maks. 4 sdm (50g)",
    },
    faktorPemicu:
      "Minuman manis kemasan, boba, sirup, kopi saset manis, serta porsi karbohidrat sederhana yang berlebih tanpa diimbangi pembakaran energi.",
    langkahPencegahan: [
      "Ganti karbohidrat olahan dengan sumber serat utuh (nasi merah, ubi jalar, kentang rebus, atau havermut).",
      "Kurangi konsumsi camilan berpemanis tambahan dan biasakan minum air putih atau teh tawar.",
      "Jadwalkan aktivitas fisik sedang minimal 30 menit setiap hari (jalan cepat, senam, bersepeda).",
    ],
    gejalaWaspada: [
      "Cepat haus & lapar berlebih",
      "Sering buang air kecil di malam hari",
      "Tubuh lekas letih & luka lambat sembuh",
    ],
  },
  {
    id: "jantung",
    tag: "Kardiovaskular",
    judul: "Hipertensi & Sakit Jantung",
    subtitle: "Penyempitan Pembuluh & Tekanan Arteri",
    deskripsi:
      "Konsumsi natrium dan lemak jenuh yang tinggi membuat dinding arteri mengeras dan menyempit (Aterosklerosis), memaksa jantung bekerja jauh lebih keras.",
    batasAman: {
      label: "Batas Garam Harian",
      nilai: "Maks. 1 sdt (2.000mg)",
    },
    faktorPemicu:
      "Gorengan dengan minyak jelantah yang dipanaskan berulang, makanan beku olahan, kaldu penyedap instan, dan stres yang tidak terkelola.",
    langkahPencegahan: [
      "Batasi penggunaan garam dapur serta kurangi konsumsi keripik asin dan makanan cepat saji.",
      "Prioritaskan metode memasak kukus, panggang, atau rebus dibanding menggoreng rendam minyak.",
      "Perbanyak makanan kaya kalium alami (pisang, bayam, pepaya, air kelapa muda) untuk menetralkan efek natrium.",
    ],
    gejalaWaspada: [
      "Tengkuk sering kaku & sakit kepala",
      "Tekanan darah di atas 140/90 mmHg",
      "Jantung mudah berdebar saat aktivitas ringan",
    ],
  },
  {
    id: "obesitas",
    tag: "Komposisi Tubuh",
    judul: "Obesitas & Perlemakan Hati",
    subtitle: "Penumpukan Lemak Viseral Organ Dalam",
    deskripsi:
      "Surplus kalori berkepanjangan memicu penumpukan jaringan lemak di rongga perut dan organ dalam (visceral fat), memicu peradangan sistemik dan perlemakan hati (NAFLD).",
    batasAman: {
      label: "Lingkar Perut Sehat",
      nilai: "< 90 cm (Pria) / < 80 cm (Wanita)",
    },
    faktorPemicu:
      "Asupan kalori harian yang selalu melebihi kebutuhan metabolik dasar, kebiasaan ngemil larut malam, serta kurang tidur kronis.",
    langkahPencegahan: [
      "Gunakan kalkulator kebutuhan kalori di aplikasi ini untuk menentukan target porsi yang terukur.",
      "Cukupi kebutuhan protein (telur, tempe, tahu, ikan) pada tiap kali makan agar rasa kenyang bertahan lebih lama.",
      "Beri jeda minimal 2 sampai 3 jam antara waktu makan malam dan waktu tidur.",
    ],
    gejalaWaspada: [
      "Peningkatan lingkar pinggang yang cepat",
      "Napas terasa pendek atau mengorok saat tidur",
      "Peningkatan kadar enzim hati (SGOT / SGPT)",
    ],
  },
  {
    id: "asam-urat",
    tag: "Ekskresi & Sendi",
    judul: "Asam Urat & Masalah Ginjal",
    subtitle: "Kristalisasi Purin & Beban Filtrasi",
    deskripsi:
      "Kadar asam urat (uric acid) yang melebihi kapasitas filtrasi ginjal akan mengendap membentuk kristal tajam pada persendian serta meningkatkan risiko terbentuknya batu ginjal.",
    batasAman: {
      label: "Target Hidrasi Harian",
      nilai: "Min. 2.000 ml (8 Gelas)",
    },
    faktorPemicu:
      "Konsumsi tinggi bahan berkadar purin tinggi seperti jeroan, daging merah berlemak, emping melinjo, kuah kaldu pekat, serta kurang minum air putih.",
    langkahPencegahan: [
      "Disiplin minum air putih minimal 2 liter per hari untuk membantu ginjal melarutkan dan membilas kristal asam urat.",
      "Batasi porsi jeroan (usus, hati, babat), ekstrak ragi, dan minuman beralkohol.",
      "Perbanyak asupan vitamin C alami dari buah jeruk, jambu biji, dan tomat untuk membantu ekskresi asam urat.",
    ],
    gejalaWaspada: [
      "Nyeri menusuk mendadak pada jempol kaki",
      "Sendi tampak merah, hangat, dan bengkak",
      "Urin berwarna pekat atau terasa perih",
    ],
  },
  {
    id: "isi-piringku",
    tag: "Panduan Fondasi",
    judul: "Pedoman Emas GGL & Isi Piringku",
    subtitle: "Rasio Seimbang Harian Kemenkes RI",
    deskripsi:
      "Standar gizi seimbang yang dicanangkan Kementerian Kesehatan RI sebagai pedoman praktis untuk mencegah malnutrisi ganda dan penyakit tidak menular (PTM).",
    batasAman: {
      label: "Rumus Batas Aman",
      nilai: "G4 - G1 - L5 / Hari",
    },
    faktorPemicu:
      "Kebiasaan mengisi piring hanya dengan karbohidrat dalam porsi dominan, sementara sayur dan buah sering kali terlewatkan.",
    langkahPencegahan: [
      "Bagi piring makan menjadi: ⅓ Karbohidrat pokok, ⅓ Sayuran beragam warna, ⅙ Protein lauk-pauk, ⅙ Buah-buahan segar.",
      "Hafalkan rumus GGL: Gula maksimal 4 sdm (50g), Garam maksimal 1 sdt (2.000mg), Lemak/Minyak maksimal 5 sdm (67g) per hari.",
      "Kombinasikan dengan cuci tangan pakai sabun serta cek kesehatan berkala.",
    ],
    gejalaWaspada: [
      "Tubuh cepat mengantuk setelah makan siang",
      "Gangguan pencernaan dan sering sembelit",
      "Daya tahan tubuh mudah menurun saat cuaca berubah",
    ],
  },
];

export default function SlidePencegahan({ lebar }: { lebar?: boolean }) {
  const [aktif, setAktif] = useState(0);
  const slide = DAFTAR_SLIDE[aktif];
  const { width } = useWindowDimensions();
  const sempit = width < 600; // metrik ditumpuk agar teks tidak terpotong
  const kecil = width < 380;

  const selanjutnya = () => {
    setAktif((prev) => (prev < DAFTAR_SLIDE.length - 1 ? prev + 1 : 0));
  };

  const sebelumnya = () => {
    setAktif((prev) => (prev > 0 ? prev - 1 : DAFTAR_SLIDE.length - 1));
  };

  return (
    <View style={s.container}>
      {/* Header Bagian Bersih & Profesional */}
      <View style={s.header}>
        <View style={s.headerTop}>
          <View style={s.statusDot} />
          <Text style={s.labelAtas}>PANDUAN PREVENTIF</Text>
        </View>
        <Text style={[s.judulUtama, lebar && { fontSize: 28, lineHeight: 34 }]}>
          Pencegahan Penyakit & Pola Hidup
        </Text>
        <Text style={s.subjudulUtama}>
          Kenali risiko metabolik dari kebiasaan makan dan pelajari langkah
          pencegahan terukur sesuai standar klinis.
        </Text>
      </View>

      {/* Segmented Tab Bar - Modern Minimalis */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={s.tabScroll}
        style={{ flexGrow: 0 }}
      >
        <View style={s.tabContainer}>
          {DAFTAR_SLIDE.map((item, idx) => {
            const on = aktif === idx;
            return (
              <TouchableOpacity
                key={item.id}
                onPress={() => setAktif(idx)}
                activeOpacity={0.75}
                style={[s.tabItem, on && s.tabItemOn]}
              >
                <Text style={[s.tabItemTeks, on && s.tabItemTeksOn]}>
                  {item.judul.split(" & ")[0]}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </ScrollView>

      {/* Kartu Edukasi Utama - Clean Bento Style */}
      <View style={[s.kartu, kecil && { padding: 16 }]}>
        {/* Top Info Bar */}
        <View style={s.topBar}>
          <View style={s.tagPill}>
            <Text style={s.tagPillTeks}>{slide.tag}</Text>
          </View>
          <Text style={s.counterTeks}>
            Topik {aktif + 1} dari {DAFTAR_SLIDE.length}
          </Text>
        </View>

        {/* Judul & Subtitle */}
        <View style={s.judulGroup}>
          <Text style={s.kartuJudul}>{slide.judul}</Text>
          <Text style={s.kartuSubtitle}>{slide.subtitle}</Text>
        </View>

        {/* Deskripsi */}
        <Text style={s.deskripsi}>{slide.deskripsi}</Text>

        {/* Benchmark Box - Clean Slate Metric */}
        <View style={[s.metricBox, sempit && s.metricBoxTumpuk]}>
          <View style={[s.metricInfo, sempit && { minWidth: 0 }]}>
            <Text style={s.metricLabel}>{slide.batasAman.label}</Text>
            <Text style={s.metricNilai}>{slide.batasAman.nilai}</Text>
          </View>
          <View style={[s.metricDivider, sempit && s.metricDividerMendatar]} />
          <View style={[s.metricTrigger, sempit && { flex: 0 }]}>
            <Text style={s.metricTriggerLabel}>Faktor Pemicu Utama</Text>
            <Text style={s.metricTriggerTeks}>{slide.faktorPemicu}</Text>
          </View>
        </View>

        {/* Langkah Pencegahan - Modern Checklist */}
        <View style={s.section}>
          <Text style={s.sectionLabel}>Langkah Pencegahan Utama</Text>
          <View style={s.checklist}>
            {slide.langkahPencegahan.map((item, i) => (
              <View key={i} style={s.checkRow}>
                <View style={s.checkIconBox}>
                  <Text style={s.checkIcon}>✓</Text>
                </View>
                <Text style={s.checkTeks}>{item}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* Gejala Waspada - Clean Inline Tags */}
        <View style={s.sectionBawah}>
          <Text style={s.warningLabel}>Tanda Peringatan Awal</Text>
          <View style={s.tagsRow}>
            {slide.gejalaWaspada.map((item, i) => (
              <View key={i} style={s.warningChip}>
                <View style={s.warningDot} />
                <Text style={s.warningChipTeks}>{item}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* Footer Navigation Bar */}
        <View style={s.footerNav}>
          <TouchableOpacity
            onPress={sebelumnya}
            style={[s.navBtn, aktif === 0 && s.navBtnDisabled]}
            disabled={aktif === 0}
            activeOpacity={0.7}
          >
            <Text style={[s.navBtnTeks, aktif === 0 && s.navBtnTeksDisabled]}>
              ← Sebelumnya
            </Text>
          </TouchableOpacity>

          {/* Stepper Dots */}
          <View style={[s.stepperDots, kecil && { display: "none" }]}>
            {DAFTAR_SLIDE.map((_, i) => (
              <View
                key={i}
                style={[s.stepperDot, i === aktif && s.stepperDotOn]}
              />
            ))}
          </View>

          <TouchableOpacity
            onPress={selanjutnya}
            style={s.navBtnPrimary}
            activeOpacity={0.8}
          >
            <Text style={s.navBtnPrimaryTeks}>
              {aktif === DAFTAR_SLIDE.length - 1 ? "Ulangi ↺" : "Berikutnya →"}
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  container: {
    marginTop: 44,
    width: "100%",
  },
  header: {
    marginBottom: 18,
  },
  headerTop: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
    marginBottom: 6,
  },
  statusDot: {
    width: 7,
    height: 7,
    borderRadius: 3.5,
    backgroundColor: "#15803D",
  },
  labelAtas: {
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 0.8,
    color: "#15803D",
    textTransform: "uppercase",
  },
  judulUtama: {
    fontSize: 24,
    fontWeight: "800",
    letterSpacing: -0.6,
    color: "#0F172A",
  },
  subjudulUtama: {
    fontSize: 14,
    lineHeight: 21,
    color: "#64748B",
    marginTop: 5,
  },

  // Segmented Tabs
  tabScroll: {
    paddingBottom: 14,
  },
  tabContainer: {
    flexDirection: "row",
    backgroundColor: "#F1F5F9",
    padding: 3,
    borderRadius: 12,
    gap: 2,
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  tabItem: {
    paddingVertical: 7,
    paddingHorizontal: 14,
    borderRadius: 9,
  },
  tabItemOn: {
    backgroundColor: "#FFFFFF",
    boxShadow: "0 1px 3px rgba(15, 23, 42, 0.08)",
  },
  tabItemTeks: {
    fontSize: 12,
    fontWeight: "600",
    color: "#64748B",
  },
  tabItemTeksOn: {
    color: "#0F172A",
    fontWeight: "700",
  },

  // Main Card
  kartu: {
    backgroundColor: "#FFFFFF",
    borderRadius: 18,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    padding: 22,
    boxShadow:
      "0 4px 20px -2px rgba(15, 23, 42, 0.06), 0 1px 3px rgba(15, 23, 42, 0.03)",
  },
  topBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 14,
  },
  tagPill: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 6,
    backgroundColor: "#ECFDF5",
    borderWidth: 1,
    borderColor: "#A7F3D0",
  },
  tagPillTeks: {
    fontSize: 11,
    fontWeight: "700",
    color: "#065F46",
    letterSpacing: 0.2,
  },
  counterTeks: {
    fontSize: 12,
    fontWeight: "600",
    color: "#94A3B8",
    fontVariant: ["tabular-nums"],
  },

  judulGroup: {
    marginBottom: 10,
  },
  kartuJudul: {
    fontSize: 20,
    fontWeight: "800",
    color: "#0F172A",
    letterSpacing: -0.4,
  },
  kartuSubtitle: {
    fontSize: 13,
    fontWeight: "600",
    color: "#15803D",
    marginTop: 2,
  },
  deskripsi: {
    fontSize: 14,
    lineHeight: 21,
    color: "#475569",
    marginBottom: 16,
  },

  // Metric Box
  metricBox: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F8FAFC",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    padding: 14,
    marginBottom: 18,
    gap: 14,
  },
  metricInfo: {
    minWidth: 130,
    flexShrink: 1,
  },
  metricLabel: {
    fontSize: 11,
    fontWeight: "600",
    color: "#64748B",
    textTransform: "uppercase",
    letterSpacing: 0.3,
  },
  metricNilai: {
    fontSize: 14,
    fontWeight: "800",
    color: "#0F172A",
    marginTop: 3,
  },
  metricBoxTumpuk: {
    flexDirection: "column",
    alignItems: "stretch",
    gap: 12,
  },
  metricDividerMendatar: {
    width: "100%",
    height: 1,
  },

  metricDivider: {
    width: 1,
    height: 36,
    backgroundColor: "#E2E8F0",
  },
  metricTrigger: {
    flex: 1,
    minWidth: 0,
  },
  metricTriggerLabel: {
    fontSize: 11,
    fontWeight: "600",
    color: "#64748B",
    textTransform: "uppercase",
    letterSpacing: 0.3,
  },
  metricTriggerTeks: {
    fontSize: 12,
    lineHeight: 17,
    color: "#334155",
    marginTop: 2,
  },

  // Section
  section: {
    marginBottom: 16,
  },
  sectionLabel: {
    fontSize: 12,
    fontWeight: "700",
    color: "#0F172A",
    letterSpacing: 0.2,
    marginBottom: 10,
  },
  checklist: {
    gap: 10,
  },
  checkRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 10,
  },
  checkIconBox: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: "#DCFCE7",
    alignItems: "center",
    justifyContent: "center",
    marginTop: 1,
  },
  checkIcon: {
    fontSize: 11,
    fontWeight: "800",
    color: "#15803D",
    lineHeight: 13,
  },
  checkTeks: {
    flex: 1,
    fontSize: 13,
    lineHeight: 19,
    color: "#334155",
  },

  // Warning Tags Section
  sectionBawah: {
    paddingTop: 14,
    borderTopWidth: 1,
    borderTopColor: "#F1F5F9",
    marginBottom: 16,
  },
  warningLabel: {
    fontSize: 11,
    fontWeight: "700",
    color: "#94A3B8",
    textTransform: "uppercase",
    letterSpacing: 0.5,
    marginBottom: 8,
  },
  tagsRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
  },
  warningChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingVertical: 5,
    paddingHorizontal: 10,
    borderRadius: 7,
    maxWidth: "100%",
    backgroundColor: "#F8FAFC",
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  warningDot: {
    width: 5,
    height: 5,
    borderRadius: 2.5,
    backgroundColor: "#EF4444",
  },
  warningChipTeks: {
    flexShrink: 1,
    fontSize: 12,
    fontWeight: "600",
    color: "#475569",
  },

  // Footer Navigation
  footerNav: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: "#F1F5F9",
  },
  navBtn: {
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 9,
    backgroundColor: "#F8FAFC",
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  navBtnDisabled: {
    opacity: 0.4,
  },
  navBtnTeks: {
    fontSize: 12,
    fontWeight: "600",
    color: "#475569",
  },
  navBtnTeksDisabled: {
    color: "#94A3B8",
  },
  stepperDots: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  stepperDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: "#CBD5E1",
  },
  stepperDotOn: {
    width: 18,
    borderRadius: 3,
    backgroundColor: "#15803D",
  },
  navBtnPrimary: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 9,
    backgroundColor: "#15803D",
    boxShadow: "0 2px 6px rgba(21, 128, 61, 0.24)",
  },
  navBtnPrimaryTeks: {
    fontSize: 12,
    fontWeight: "700",
    color: "#FFFFFF",
  },
});
