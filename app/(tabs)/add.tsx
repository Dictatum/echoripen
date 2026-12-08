import React, { useState } from 'react';
import { View, Text, ScrollView, Pressable, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Mic } from 'lucide-react-native';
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

  const start = () => {
    const id = nextDurianId();
    setDraft({ id, b: batchId, att: 1 });
    router.push('/assessment/recording');
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: C.bg }}>
      <ScrollView contentContainerStyle={styles.body}>
        <Text style={[styles.h1, { color: C.tx }]}>Add Durian</Text>
        <View style={styles.illBg}><Illustration name="aco" size={140} /></View>

        <Card>
          <View style={styles.sp}>
            <View>
              <Text style={styles.mut}>Durian ID (Auto-generated)</Text>
              <Text style={styles.h2}>DUR-{seq + 1}</Text>
            </View>
            <Badge label="Ready" />
          </View>
          <Text style={styles.lbl}>Batch (optional)</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
            <Pressable onPress={() => setBatchId('')} style={[styles.chip, batchId === '' && styles.chipOn]}>
              <Text style={[styles.chipTxt, batchId === '' && { color: '#fff' }]}>Unassigned</Text>
            </Pressable>
            {activeBatches.map((b) => (
              <Pressable key={b.id} onPress={() => setBatchId(b.id)} style={[styles.chip, batchId === b.id && styles.chipOn]}>
                <Text style={[styles.chipTxt, batchId === b.id && { color: '#fff' }]}>{b.name}</Text>
              </Pressable>
            ))}
          </ScrollView>
        </Card>

        <Card style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
          <Illustration name="perm" size={48} />
          <View style={{ flex: 1 }}>
            <Text style={styles.h3}>{cfg.rpiConnected ? 'RPi 4 Box Mic Ready' : 'RPi 4 Disconnected'}</Text>
            <Text style={styles.mut}>Connected to {cfg.rpiHost} · Live audio monitor enabled.</Text>
          </View>
        </Card>

        <View style={{ flexDirection: 'row', gap: 10, marginTop: 18 }}>
          <Btn label="Cancel" variant="red" onPress={() => router.replace('/(tabs)')} style={{ flex: 1 }} />
          <Btn label="Start Recording" icon={<Mic size={18} color="#fff" />} onPress={start} style={{ flex: 1.5 }} />
        </View>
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
  chipOn: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  chipTxt: { fontSize: 13, fontWeight: '700', color: COLORS.tx },
});
