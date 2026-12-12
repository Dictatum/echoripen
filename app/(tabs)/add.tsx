import React, { useState } from 'react';
import { View, Text, ScrollView, Pressable, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Play } from 'lucide-react-native';
import { COLORS, useTheme } from '@/constants/theme';
import { useEchoStore } from '@/stores/useEchoStore';
import { Illustration } from '@/components/Illustration';
import { Card, Btn, Badge } from '@/components/UI';

export default function AddDurianScreen() {
  const router = useRouter();
  const { seq, batches, cfg, nextDurianId, setDraft } = useEchoStore();
  const { C } = useTheme();
  const [batchId, setBatchId] = useState('');
  const activeBatches = batches.filter((b) => b.st === 'active');
  const canStart = cfg.mode === 'simulation' || (cfg.rpiConnected && cfg.hardwareReady);

  const startAssessment = () => {
    const id = nextDurianId();
    setDraft({ id, b: batchId, att: 1, mode: cfg.mode });
    router.push('/assessment/processing');
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: C.bg }}>
      <ScrollView contentContainerStyle={styles.body}>
        <Text style={[styles.h1, { color: C.tx }]}>Add Durian</Text>
        <View style={[styles.illBg, { backgroundColor: C.sf2, borderColor: C.bd }]}><Illustration name="aco" size={140} /></View>

        <Card>
          <View style={styles.sp}>
            <View>
              <Text style={[styles.mut, { color: C.tx2 }]}>Durian ID (Auto-generated)</Text>
              <Text style={[styles.h2, { color: C.tx }]}>DUR-{seq + 1}</Text>
            </View>
            <Badge label={cfg.mode.toUpperCase()} />
          </View>
          <Text style={[styles.lbl, { color: C.tx }]}>Batch (optional)</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
            <Pressable onPress={() => setBatchId('')} style={[styles.chip, { backgroundColor: batchId === '' ? C.primary : C.sf, borderColor: batchId === '' ? C.primary : C.bd }]}>
              <Text style={[styles.chipTxt, { color: batchId === '' ? C.onPrimary : C.tx }]}>Unassigned</Text>
            </Pressable>
            {activeBatches.map((b) => (
              <Pressable key={b.id} onPress={() => setBatchId(b.id)} style={[styles.chip, { backgroundColor: batchId === b.id ? C.primary : C.sf, borderColor: batchId === b.id ? C.primary : C.bd }]}>
                <Text style={[styles.chipTxt, { color: batchId === b.id ? C.onPrimary : C.tx }]}>{b.name}</Text>
              </Pressable>
            ))}
          </ScrollView>
        </Card>

        <Card style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
          <Illustration name="perm" size={48} />
          <View style={{ flex: 1 }}>
            <Text style={[styles.h3, { color: C.tx }]}>
              {cfg.mode === 'simulation'
                ? 'Simulation Mode Ready'
                : cfg.rpiConnected && cfg.hardwareReady
                ? 'RPi 4 Hardware Ready'
                : cfg.rpiConnected
                ? 'RPi 4 Connected — Hardware Not Ready'
                : 'RPi 4 Offline'}
            </Text>
            <Text style={[styles.mut, { color: C.tx2 }]}>
              {cfg.mode === 'simulation'
                ? 'Deterministic fixture mode (excluded from production stats).'
                : 'Place the durian in the chamber. Start the assessment, then tap the durian while the Pi records.'}
            </Text>
          </View>
        </Card>

        <View style={{ flexDirection: 'row', gap: 10, marginTop: 18 }}>
          <Btn label="Cancel" variant="red" onPress={() => router.replace('/(tabs)')} style={{ flex: 1 }} />
          <Btn label="Start Assessment" icon={<Play size={17} color={C.onPrimary} />} onPress={startAssessment} disabled={!canStart} style={{ flex: 1.5 }} />
        </View>
        {!canStart && (
          <Btn label="Open Diagnostics" variant="outline" onPress={() => router.push('/diagnostics')} style={{ marginTop: 10 }} />
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  body: { padding: 20, paddingBottom: 120 },
  h1: { fontSize: 24, fontWeight: '800', color: COLORS.tx },
  h2: { fontSize: 20, fontWeight: '800', color: COLORS.tx, marginTop: 2 },
  h3: { fontSize: 15, fontWeight: '700', color: COLORS.tx },
  mut: { fontSize: 13, color: COLORS.tx2, fontWeight: '500' },
  lbl: { fontSize: 13, fontWeight: '700', color: COLORS.tx, marginTop: 14, marginBottom: 8 },
  sp: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  illBg: { width: 176, height: 176, borderRadius: 88, backgroundColor: COLORS.sf2, borderWidth: 1, borderColor: COLORS.bd, alignItems: 'center', justifyContent: 'center', alignSelf: 'center', marginVertical: 14 },
  chip: { height: 38, paddingHorizontal: 14, borderRadius: 99, borderWidth: 1, borderColor: COLORS.bd, backgroundColor: COLORS.sf, justifyContent: 'center' },
  chipTxt: { fontSize: 13, fontWeight: '700', color: COLORS.tx },
});
