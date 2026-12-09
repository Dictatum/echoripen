import React, { useState } from 'react';
import { View, ScrollView, Pressable, StyleSheet } from 'react-native';
import { Text } from '@/components/Typography';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Plus } from 'lucide-react-native';
import { COLORS, useTheme } from '@/constants/theme';
import { useEchoStore } from '@/stores/useEchoStore';
import { Illustration } from '@/components/Illustration';
import { Btn, Badge } from '@/components/UI';

export default function BatchesScreen() {
  const router = useRouter();
  const { batches, recs } = useEchoStore();
  const { C } = useTheme();
  const [f, setF] = useState('All');
  const list = batches.filter((b) => f === 'All' || b.st === f.toLowerCase());

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: C.bg }}>
      <ScrollView contentContainerStyle={styles.body}>
        <View style={styles.sp}>
          <Text style={[styles.h1, { color: C.tx }]}>Batches</Text>
          <Btn label="New" icon={<Plus size={16} color="#fff" />} onPress={() => router.push('/batches/form')} style={{ minHeight: 42, borderRadius: 99 }} />
        </View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, paddingVertical: 12 }}>
          {['All', 'Active', 'Completed', 'Archived'].map((c) => (
            <Pressable key={c} onPress={() => setF(c)} style={[styles.chip, { backgroundColor: f === c ? C.primary : C.sf, borderColor: f === c ? C.primary : C.bd }]}>
              <Text style={[styles.chipTxt, { color: f === c ? C.onPrimary : C.tx }]}>{c}</Text>
            </Pressable>
          ))}
        </ScrollView>
        {list.map((b) => {
          const count = recs.filter((x) => x.b === b.id).length;
          return (
            <Pressable key={b.id} onPress={() => router.push(`/batches/${b.id}`)} style={[styles.rc, { backgroundColor: C.sf, borderColor: C.bd }]}>
              <Illustration name="crate" size={52} />
              <View style={{ flex: 1 }}>
                <View style={styles.sp}>
                  <Text style={[styles.h3, { color: C.tx }]}>{b.name}</Text>
                  <Badge label={b.st} />
                </View>
                <Text style={[styles.mut, { color: C.tx2 }]}>{b.id} · {count}{b.q ? ` of ${b.q}` : ''} assessed</Text>
              </View>
            </Pressable>
          );
        })}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  body: { padding: 20, paddingBottom: 120 },
  sp: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  h1: { fontSize: 24, fontWeight: '800', color: COLORS.tx },
  h3: { fontSize: 15, fontWeight: '700', color: COLORS.tx },
  mut: { fontSize: 13, color: COLORS.tx2, fontWeight: '500', marginTop: 2 },
  chip: { height: 38, paddingHorizontal: 16, borderRadius: 99, borderWidth: 1, borderColor: COLORS.bd, backgroundColor: COLORS.sf, justifyContent: 'center' },
  chipOn: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  chipTxt: { fontSize: 13, fontWeight: '700', color: COLORS.tx },
  rc: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: COLORS.sf, borderWidth: 1, borderColor: COLORS.bd, borderRadius: 20, padding: 14, marginTop: 8 },
});
