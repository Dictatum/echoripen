import React from 'react';
import { View, ScrollView, Pressable, StyleSheet } from 'react-native';
import { Text } from '@/components/Typography';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ChevronLeft, Mic } from 'lucide-react-native';
import { COLORS, useTheme } from '@/constants/theme';
import { useEchoStore } from '@/stores/useEchoStore';
import { Illustration } from '@/components/Illustration';
import { Card, Btn, StatPills } from '@/components/UI';

export default function BatchDetailsScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { batches, recs, setBatchStatus } = useEchoStore();
  const { C } = useTheme();
  const b = batches.find((x) => x.id === id);
  if (!b) return null;
  const list = recs.filter((x) => x.b === b.id);

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: C.bg }}>
      <ScrollView contentContainerStyle={styles.body}>
        <View style={styles.hd}>
          <Pressable onPress={() => router.back()} style={[styles.ib, { backgroundColor: C.sf, borderColor: C.bd }]}><ChevronLeft size={20} color={C.tx} /></Pressable>
          <Text style={[styles.h1, { color: C.tx }]}>{b.name}</Text>
        </View>
        <View style={styles.hero}>
          <View style={{ flex: 1 }}>
            <Text style={{ color: COLORS.accent, fontWeight: '700', fontSize: 12, textTransform: 'uppercase' }}>{b.st}</Text>
            <Text style={{ color: '#fff', fontSize: 20, fontWeight: '800', marginTop: 4 }}>{b.name}</Text>
            <Text style={{ color: '#A8ACA8', fontSize: 13 }}>{b.id}</Text>
          </View>
          <Illustration name="crate" size={96} />
        </View>
        <Card>
          <Text style={[styles.h3, { color: C.tx }]}>{list.length}{b.q ? ` of ${b.q}` : ''} assessed</Text>
          <StatPills recs={list} />
        </Card>
        <View style={{ gap: 10, marginTop: 18 }}>
          {b.st === 'active' && <Btn label="Add Durian" icon={<Mic size={18} color="#fff" />} onPress={() => router.push('/(tabs)/add')} />}
          <Btn label="Edit Batch" variant="secondary" onPress={() => router.push(`/batches/form?id=${b.id}`)} />
          <Btn label={b.st === 'active' ? 'Complete Batch' : 'Reopen Batch'} variant="secondary" onPress={() => setBatchStatus(b.id, b.st === 'active' ? 'completed' : 'active')} />
          {b.st !== 'archived' && <Btn label="Archive Batch" variant="red" onPress={() => setBatchStatus(b.id, 'archived')} />}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  body: { padding: 20, paddingBottom: 40 },
  hd: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  ib: { width: 44, height: 44, borderRadius: 22, backgroundColor: COLORS.sf, borderWidth: 1, borderColor: COLORS.bd, alignItems: 'center', justifyContent: 'center' },
  h1: { fontSize: 22, fontWeight: '800', color: COLORS.tx },
  h3: { fontSize: 15, fontWeight: '700', color: COLORS.tx },
  hero: { backgroundColor: COLORS.heroBg, borderRadius: 24, padding: 18, marginTop: 14, flexDirection: 'row', alignItems: 'center' },
});
