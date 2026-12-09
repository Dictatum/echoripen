import React, { useEffect, useState } from 'react';
import { ScrollView, View, StyleSheet } from 'react-native';
import { Text } from '@/components/Typography';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { COLORS, useTheme } from '@/constants/theme';
import { useEchoStore } from '@/stores/useEchoStore';
import { stopAndAssessOnRpi } from '@/services/rpi';
import { Illustration } from '@/components/Illustration';
import { Btn } from '@/components/UI';

const STAGES = ['Stopping RPi 4 chamber mic', 'Validating tap signal on RPi 4', 'Extracting 40 MFCCs on RPi 4', 'Running TFLite model on RPi 4', 'Sending result to mobile app'];

export default function ProcessingScreen() {
  const router = useRouter();
  const { draft, cfg, setDraft } = useEchoStore();
  const { C } = useTheme();
  const [stage, setStage] = useState(0);
  const [err, setErr] = useState('');

  useEffect(() => {
    const iv = setInterval(() => setStage((s) => (s < 4 ? s + 1 : 4)), 420);
    const run = async () => {
      try {
        if (cfg.demoMode) await new Promise((r) => setTimeout(r, 1800));
        const res = await stopAndAssessOnRpi(cfg.rpiHost, draft?.id || 'DUR-0000', cfg.demoMode);
        setDraft({ ...draft, ...res });
        router.replace('/assessment/result');
      } catch (e: any) {
        setErr(e?.message || 'Unable to analyze recording on RPi 4');
      }
    };
    run();
    return () => clearInterval(iv);
  }, []);

  if (err) {
    return (
      <SafeAreaView style={[styles.root, { backgroundColor: C.bg }]}>
        <Illustration name="warn" size={140} />
        <Text style={[styles.h2, { color: C.tx }]}>Unable to analyze recording</Text>
        <Text style={[styles.mut, { color: C.tx2, textAlign: 'center', maxWidth: 280 }]}>{err}</Text>
        <View style={{ width: '100%', gap: 10, marginTop: 18 }}>
          <Btn label="Retry Recording" onPress={() => router.replace('/assessment/recording')} />
          <Btn label="Return to Dashboard" variant="outline" onPress={() => router.replace('/(tabs)')} />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: C.bg }}>
      <ScrollView contentContainerStyle={styles.processing} showsVerticalScrollIndicator={false}>
        <Illustration name="proc" size={184} />
        <Text accessibilityRole="header" style={[styles.title, { color: C.tx }]}>Analyzing on RPi 4</Text>
        <Text style={[styles.mode, { color: C.tx2 }]}>{cfg.demoMode ? 'Demo Simulation Mode' : `RPi 4 TFLite (${cfg.rpiHost})`}</Text>
        <View style={styles.list}>
          {STAGES.map((s, i) => (
            <View key={s} style={styles.row}>
              <View style={[styles.dot, { backgroundColor: i <= stage ? C.signal : C.bd }]} />
              <Text style={[styles.txt, { color: i <= stage ? C.tx : C.tx2 }, i <= stage && { fontWeight: '700' }]}>{s}</Text>
            </View>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.bg, alignItems: 'center', justifyContent: 'center', padding: 24, gap: 10 },
  h2: { fontSize: 20, fontWeight: '800', color: COLORS.tx },
  mut: { fontSize: 13, color: COLORS.tx2 },
  processing: { flexGrow: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 24, paddingTop: 28, paddingBottom: 64 },
  title: { marginTop: 10, fontSize: 22, lineHeight: 30, fontWeight: '800', textAlign: 'center' },
  mode: { marginTop: 5, fontSize: 14, lineHeight: 21, textAlign: 'center' },
  list: { width: '100%', maxWidth: 310, gap: 9, marginTop: 24 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 11 },
  dot: { width: 9, height: 9, borderRadius: 5 },
  txt: { flexShrink: 1, fontSize: 14, lineHeight: 20, fontWeight: '500' },
});
