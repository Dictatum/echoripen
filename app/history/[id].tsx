import React from 'react';
import { View, ScrollView, Pressable, Alert, StyleSheet } from 'react-native';
import { Text } from '@/components/Typography';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ChevronLeft, Trash2 } from 'lucide-react-native';
import { COLORS, CLASSES, LOCAL_TERM, RECOMMENDATION, classColor, useTheme } from '@/constants/theme';
import { useEchoStore } from '@/stores/useEchoStore';
import { Illustration } from '@/components/Illustration';
import { Card, Btn } from '@/components/UI';

export default function AssessmentDetailsScreen() {
  const router = useRouter();
  const { id, ts } = useLocalSearchParams<{ id: string; ts: string }>();
  const { recs, batches, deleteAssessment } = useEchoStore();
  const { C, isDark } = useTheme();
  const x = recs.find((r) => r.id === id && String(r.ts) === String(ts)) || recs.find((r) => r.id === id);

  if (!x) return null;
  const c = classColor(x.cls, isDark);

  const onDel = () =>
    Alert.alert(`Delete ${x.id}?`, 'Associated assessment data will be permanently removed.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: () => { deleteAssessment(x.id, x.ts); router.back(); } },
    ]);

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: C.bg }}>
      <ScrollView contentContainerStyle={styles.body}>
        <View style={styles.hd}>
          <Pressable onPress={() => router.back()} style={[styles.ib, { backgroundColor: C.sf, borderColor: C.bd }]}><ChevronLeft size={20} color={C.tx} /></Pressable>
          <Text style={[styles.h1, { color: C.tx }]}>Assessment Details</Text>
        </View>
        <Card style={{ backgroundColor: c.bg, borderColor: 'transparent', alignItems: 'center', paddingVertical: 22 }}>
          <Illustration name={x.cls.toLowerCase() as any} size={146} />
          <Text style={[styles.res, { color: c.text }]}>{x.cls}</Text>
          <Text style={{ color: c.text, fontWeight: '700', opacity: 0.8 }}>{LOCAL_TERM[x.cls]} · {x.conf}% confidence</Text>
        </Card>
        <Card>
          <Text style={[styles.h3, { color: C.tx }]}>Classification scores</Text>
          {CLASSES.map((k) => (
            <View key={k} style={styles.scRow}>
              <Text style={[styles.scLbl, { color: C.tx }]}>{k}</Text>
              <View style={[styles.track, { backgroundColor: C.sf2 }]}><View style={[styles.fill, { width: `${x.sc[k]}%`, backgroundColor: classColor(k, isDark).main }]} /></View>
              <Text style={[styles.scVal, { color: C.tx }]}>{x.sc[k]}%</Text>
            </View>
          ))}
        </Card>
        <Card style={{ backgroundColor: c.bg, borderColor: 'transparent' }}>
          <Text style={[styles.h3, { color: c.text }]}>Recommendation</Text>
          <Text style={{ color: c.text, marginTop: 4 }}>{RECOMMENDATION[x.cls]}</Text>
        </Card>
        <Card>
          <Text style={[styles.h3, { color: C.tx }]}>Details</Text>
          <Text style={[styles.mut, { color: C.tx2 }]}>Durian ID: {x.id}</Text>
          <Text style={[styles.mut, { color: C.tx2 }]}>Batch: {batches.find((b) => b.id === x.b)?.name || 'Unassigned'}</Text>
          <Text style={[styles.mut, { color: C.tx2 }]}>Date: {new Date(x.ts).toLocaleString()}</Text>
        </Card>
        <Btn label="Delete Assessment" variant="red" icon={<Trash2 size={18} color="#fff" />} onPress={onDel} style={{ marginTop: 18 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  body: { padding: 20, paddingBottom: 40 },
  hd: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  ib: { width: 44, height: 44, borderRadius: 22, backgroundColor: COLORS.sf, borderWidth: 1, borderColor: COLORS.bd, alignItems: 'center', justifyContent: 'center' },
  h1: { fontSize: 22, fontWeight: '800', color: COLORS.tx },
  h3: { fontSize: 15, fontWeight: '700', color: COLORS.tx, marginBottom: 4 },
  mut: { fontSize: 13, color: COLORS.tx2, marginTop: 4 },
  res: { fontSize: 36, fontWeight: '800', marginTop: 6 },
  scRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 10 },
  scLbl: { width: 70, fontSize: 13, fontWeight: '700', color: COLORS.tx },
  track: { flex: 1, height: 9, borderRadius: 99, backgroundColor: COLORS.sf2, overflow: 'hidden' },
  fill: { height: '100%', borderRadius: 99 },
  scVal: { width: 38, textAlign: 'right', fontSize: 13, fontWeight: '700', color: COLORS.tx },
});
