import React, { useState } from 'react';
import { View, ScrollView, Pressable, StyleSheet } from 'react-native';
import { Text, TextInput } from '@/components/Typography';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ChevronRight } from 'lucide-react-native';
import { COLORS, CLASSES, useTheme } from '@/constants/theme';
import { useEchoStore } from '@/stores/useEchoStore';
import { Illustration } from '@/components/Illustration';
import { Card, Badge, DonutChart } from '@/components/UI';

export default function HistoryScreen() {
  const router = useRouter();
  const { recs, batches } = useEchoStore();
  const { C } = useTheme();
  const [q, setQ] = useState('');
  const [cls, setCls] = useState<string>('All');

  const filtered = recs.filter((x) =>
    (cls === 'All' || x.cls === cls) &&
    `${x.id} ${batches.find((b) => b.id === x.b)?.name || ''}`.toLowerCase().includes(q.toLowerCase())
  );

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: C.bg }}>
      <ScrollView contentContainerStyle={styles.body}>
        <Text style={[styles.h1, { color: C.tx }]}>History</Text>
        {recs.length > 0 && (
          <Card style={{ flexDirection: 'row', alignItems: 'center', gap: 16 }}>
            <DonutChart recs={recs} />
            <View style={{ flex: 1, gap: 8 }}>
              {CLASSES.map((c) => {
                const n = recs.filter((x) => x.cls === c).length;
                return (
                  <View key={c} style={styles.sp}>
                    <Badge cls={c} />
                    <Text style={styles.bold}>{n} · {Math.round((n / recs.length) * 100)}%</Text>
                  </View>
                );
              })}
            </View>
          </Card>
        )}

        <TextInput value={q} onChangeText={setQ} placeholder="Search durian ID or batch" placeholderTextColor={C.tx2} style={[styles.input, { backgroundColor: C.sf, borderColor: C.bd, color: C.tx }]} />
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, paddingVertical: 10 }}>
          {['All', ...CLASSES].map((c) => (
            <Pressable key={c} onPress={() => setCls(c)} style={[styles.chip, { backgroundColor: cls === c ? C.primary : C.sf, borderColor: cls === c ? C.primary : C.bd }]}>
              <Text style={[styles.chipTxt, { color: cls === c ? C.onPrimary : C.tx }]}>{c}</Text>
            </Pressable>
          ))}
        </ScrollView>

        <Text style={[styles.mut, { color: C.tx2 }]}>{filtered.length} records</Text>
        {filtered.map((x) => (
          <Pressable key={`${x.id}-${x.ts}`} onPress={() => router.push(`/history/${x.id}?ts=${x.ts}`)} style={[styles.rc, { backgroundColor: C.sf, borderColor: C.bd }]}>
            <View style={[styles.thumb, { backgroundColor: C.sf2 }]}><Illustration name={x.cls === 'Unripe' ? 'whole' : 'open'} size={30} /></View>
            <View style={{ flex: 1 }}>
              <Text style={[styles.bold, { color: C.tx }]}>{x.id}</Text>
              <Text style={[styles.mut, { color: C.tx2 }]}>{batches.find((b) => b.id === x.b)?.name || 'Unassigned'}</Text>
            </View>
            <View style={{ alignItems: 'flex-end', gap: 3 }}>
              <Badge cls={x.cls} />
              <Text style={[styles.mut, { color: C.tx2 }]}>{x.conf}%</Text>
            </View>
            <ChevronRight size={16} color={C.tx2} />
          </Pressable>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  body: { padding: 20, paddingBottom: 120 },
  h1: { fontSize: 24, fontWeight: '800', color: COLORS.tx },
  sp: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  bold: { fontSize: 14, fontWeight: '700', color: COLORS.tx },
  mut: { fontSize: 13, color: COLORS.tx2, fontWeight: '500' },
  input: { height: 48, borderRadius: 14, borderWidth: 1, borderColor: COLORS.bd, backgroundColor: COLORS.sf, paddingHorizontal: 14, marginTop: 14, color: COLORS.tx },
  chip: { height: 38, paddingHorizontal: 16, borderRadius: 99, borderWidth: 1, borderColor: COLORS.bd, backgroundColor: COLORS.sf, justifyContent: 'center' },
  chipOn: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  chipTxt: { fontSize: 13, fontWeight: '700', color: COLORS.tx },
  rc: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: COLORS.sf, borderWidth: 1, borderColor: COLORS.bd, borderRadius: 20, padding: 12, marginTop: 8 },
  thumb: { width: 42, height: 42, borderRadius: 14, backgroundColor: COLORS.sf2, alignItems: 'center', justifyContent: 'center' },
});
