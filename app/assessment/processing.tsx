import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { COLORS, useTheme } from '@/constants/theme';
import { useEchoStore } from '@/stores/useEchoStore';
import { cancelRpiAssessment, runAutomaticAssessment } from '@/services/rpi';
import { Illustration } from '@/components/Illustration';
import { Btn } from '@/components/UI';

const STAGES = [
  'Connecting to Raspberry Pi 4',
  'Capturing chamber microphone audio',
  'Validating acoustic signal',
  'Extracting 40 MFCCs & running TFLite',
  'Sending result to mobile app',
];

export default function ProcessingScreen() {
  const router = useRouter();
  const { draft, cfg, setDraft } = useEchoStore();
  const { C } = useTheme();
  const [stage, setStage] = useState(0);
  const [err, setErr] = useState('');

  useEffect(() => {
    let active = true;
    const iv = setInterval(() => setStage((s) => (s < 4 ? s + 1 : 4)), 900);
    const run = async () => {
      try {
        const res = await runAutomaticAssessment(cfg.rpiHost, draft?.id || 'DUR-0000', cfg.mode);
        if (!active) return;
        setDraft({ ...draft, ...res });
        router.replace('/assessment/result');
      } catch (e: any) {
        if (active) setErr(e?.message || 'Automatic assessment failed on Raspberry Pi 4');
      }
    };
    run();
    return () => { active = false; clearInterval(iv); };
  }, []);

  const onCancel = async () => {
    if (cfg.mode !== 'simulation') await cancelRpiAssessment(cfg.rpiHost);
    router.replace('/(tabs)');
  };

  if (err) {
    return (
      <SafeAreaView style={[styles.root, { backgroundColor: C.bg }]}>
        <Illustration name="warn" size={140} />
        <Text style={[styles.h2, { color: C.tx }]}>Assessment Failed</Text>
        <Text style={[styles.mut, { color: C.tx2, textAlign: 'center', maxWidth: 290 }]}>{err}</Text>
        <View style={{ width: '100%', gap: 10, marginTop: 18 }}>
          <Btn label="Open Diagnostics" onPress={() => router.replace('/diagnostics')} />
          <Btn label="Return to Dashboard" variant="outline" onPress={() => router.replace('/(tabs)')} />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[styles.root, { backgroundColor: C.bg }]}>
      <Illustration name="proc" size={160} />
      <Text style={[styles.h2, { color: C.tx }]}>
        {cfg.mode === 'simulation' ? 'Running Simulation' : 'Automatic Assessment'}
      </Text>
      <Text style={[styles.mut, { color: C.tx2 }]}>
        {cfg.mode === 'simulation' ? 'Deterministic Simulation Mode' : `RPi 4 (${cfg.rpiHost})`}
      </Text>
      <View style={styles.list}>
        {STAGES.map((s, i) => (
          <View key={s} style={styles.row}>
            <View style={[styles.dot, { backgroundColor: i <= stage ? C.signal : C.bd }]} />
            <Text style={[styles.txt, { color: i <= stage ? C.tx : C.tx2 }, i <= stage && { fontWeight: '700' }]}>
              {i === 1 && cfg.mode !== 'simulation' ? 'Tap the durian during capture' : s}
            </Text>
          </View>
        ))}
      </View>
      <Btn label="Cancel Assessment" variant="red" onPress={onCancel} style={{ marginTop: 24, width: '100%', maxWidth: 260 }} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.bg, alignItems: 'center', justifyContent: 'center', padding: 24, gap: 10 },
  h2: { fontSize: 20, fontWeight: '800', color: COLORS.tx },
  mut: { fontSize: 13, color: COLORS.tx2 },
  list: { width: '100%', maxWidth: 280, gap: 10, marginTop: 14 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  dot: { width: 8, height: 8, borderRadius: 9, backgroundColor: COLORS.bd },
  txt: { fontSize: 13, color: COLORS.tx2, fontWeight: '500' },
});
