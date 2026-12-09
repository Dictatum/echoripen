import React, { useState } from 'react';
import { View, ScrollView, Pressable, StyleSheet } from 'react-native';
import { Text } from '@/components/Typography';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ChevronLeft } from 'lucide-react-native';
import { COLORS, CLASSES, useTheme } from '@/constants/theme';
import { useEchoStore } from '@/stores/useEchoStore';
import { Card, Badge, DonutChart, StatPills } from '@/components/UI';

export default function ReportsScreen() {
  const router = useRouter();
  const { recs } = useEchoStore();
  const { C } = useTheme();
  const [range, setRange] = useState<'today' | 'week' | 'month' | 'all'>('all');
  const now = Date.now();
  const cut = { today: 864e5, week: 7 * 864e5, month: 30 * 864e5, all: 1e15 }[range];
  const list = recs.filter((x) => now - x.ts <= cut);

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: C.bg }}>
      <ScrollView contentContainerStyle={styles.body}>
        <View style={styles.hd}>
          <Pressable onPress={() => router.back()} style={[styles.ib, { backgroundColor: C.sf, borderColor: C.bd }]}><ChevronLeft size={20} color={C.tx} /></Pressable>
          <Text style={[styles.h1, { color: C.tx }]}>Reports</Text>
        </View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, paddingVertical: 12 }}>
          {(['today', 'week', 'month', 'all'] as const).map((k) => (
            <Pressable key={k} onPress={() => setRange(k)} style={[styles.chip, { backgroundColor: range === k ? C.primary : C.sf, borderColor: range === k ? C.primary : C.bd }]}>
              <Text style={[styles.chipTxt, { color: range === k ? C.onPrimary : C.tx }]}>{k.toUpperCase()}</Text>
            </Pressable>
          ))}
        </ScrollView>
        <Card>
          <Text style={[styles.big, { color: C.tx }]}>{list.length}</Text>
          <Text style={[styles.mut, { color: C.tx2 }]}>Assessments in range</Text>
          <StatPills recs={list} />
        </Card>
        {list.length > 0 && (
          <Card style={{ flexDirection: 'row', alignItems: 'center', gap: 16 }}>
            <DonutChart recs={list} />
            <View style={{ flex: 1, gap: 8 }}>
              {CLASSES.map((c) => {
                const n = list.filter((x) => x.cls === c).length;
                return (
                  <View key={c} style={styles.sp}>
                    <Badge cls={c} />
                    <Text style={[styles.bold, { color: C.tx }]}>{Math.round((n / list.length) * 100)}%</Text>
                  </View>
                );
              })}
            </View>
          </Card>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  body: { padding: 20, paddingBottom: 40 },
  hd: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  ib: { width: 44, height: 44, borderRadius: 22, backgroundColor: COLORS.sf, borderWidth: 1, borderColor: COLORS.bd, alignItems: 'center', justifyContent: 'center' },
  h1: { fontSize: 22, fontWeight: '800', color: COLORS.tx },
  big: { fontSize: 34, fontWeight: '800', color: COLORS.tx },
  bold: { fontSize: 14, fontWeight: '700', color: COLORS.tx },
  mut: { fontSize: 13, color: COLORS.tx2 },
  sp: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  chip: { height: 38, paddingHorizontal: 14, borderRadius: 99, borderWidth: 1, borderColor: COLORS.bd, backgroundColor: COLORS.sf, justifyContent: 'center' },
  chipOn: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  chipTxt: { fontSize: 12, fontWeight: '700', color: COLORS.tx },
});
