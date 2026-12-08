import React, { useEffect, useState } from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Square, ChevronLeft } from 'lucide-react-native';
import { COLORS, useTheme } from '@/constants/theme';
import { useEchoStore } from '@/stores/useEchoStore';
import { Illustration } from '@/components/Illustration';
import { Btn } from '@/components/UI';

export default function RecordingScreen() {
  const router = useRouter();
  const { draft, cfg } = useEchoStore();
  const { C } = useTheme();
  const [sec, setSec] = useState(0);

  useEffect(() => {
    const iv = setInterval(() => setSec((s) => (s >= 15 ? 15 : s + 1)), 1000);
    return () => clearInterval(iv);
  }, []);

  const stop = () => router.replace('/assessment/processing');

  return (
    <SafeAreaView style={[styles.root, { backgroundColor: C.bg }]}>
      <View style={styles.hd}>
        <Pressable onPress={() => router.back()} style={[styles.ib, { backgroundColor: C.sf, borderColor: C.bd }]}><ChevronLeft size={20} color={C.tx} /></Pressable>
        <View style={styles.dotPill}><View style={styles.redDot} /><Text style={styles.redTxt}>Box Mic Live</Text></View>
      </View>
      <View style={styles.center}>
        <Text style={[styles.mut, { color: C.tx2 }]}>{draft?.id} · {cfg.rpiHost}</Text>
        <Illustration name="rec" size={148} />
        <Text style={[styles.timer, { color: C.tx }]}>00:{String(sec).padStart(2, '0')}</Text>
        <View style={styles.mon}><Text style={{ fontSize: 11, fontWeight: '700', color: '#0A0A0A' }}>Real-time Box Mic Audio Monitor: ON</Text></View>
        <Text style={[styles.mut, { color: C.tx2, textAlign: 'center', maxWidth: 270 }]}>Listening to the chamber microphone over RPi 4 Wi-Fi while the durian is tapped.</Text>
      </View>
      <View style={{ alignItems: 'center', gap: 12, paddingBottom: 24 }}>
        <Pressable onPress={stop} style={styles.stopBtn}><Square size={28} color="#fff" fill="#fff" /></Pressable>
        <Btn label="Cancel Recording" variant="red" onPress={() => router.back()} style={{ minHeight: 42 }} />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.bg, padding: 20, justifyContent: 'space-between' },
  hd: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  ib: { width: 44, height: 44, borderRadius: 22, backgroundColor: COLORS.sf, borderWidth: 1, borderColor: COLORS.bd, alignItems: 'center', justifyContent: 'center' },
  dotPill: { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: 'rgba(239,68,68,0.12)', paddingHorizontal: 14, paddingVertical: 6, borderRadius: 99 },
  redDot: { width: 8, height: 8, borderRadius: 9, backgroundColor: '#EF4444' },
  redTxt: { color: '#EF4444', fontWeight: '700', fontSize: 13 },
  center: { alignItems: 'center', gap: 10 },
  timer: { fontSize: 48, fontWeight: '800', color: COLORS.tx },
  mon: { backgroundColor: COLORS.accent, paddingHorizontal: 12, paddingVertical: 5, borderRadius: 99 },
  mut: { fontSize: 13, color: COLORS.tx2, fontWeight: '500' },
  stopBtn: { width: 84, height: 84, borderRadius: 42, backgroundColor: '#EF4444', alignItems: 'center', justifyContent: 'center' },
});
