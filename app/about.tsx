import React from 'react';
import { View, ScrollView, Pressable, StyleSheet } from 'react-native';
import { Text } from '@/components/Typography';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ChevronLeft } from 'lucide-react-native';
import { COLORS, useTheme } from '@/constants/theme';
import { Illustration } from '@/components/Illustration';
import { Card } from '@/components/UI';

const MEMBERS = [
  'Cagadas, Frank G.',
  'Cuizon, Neo Mars',
  'Jumalon, Robert Keith',
  'Oani, Louie Jay T.',
];

export default function AboutScreen() {
  const router = useRouter();
  const { C } = useTheme();
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: C.bg }}>
      <ScrollView contentContainerStyle={styles.body}>
        <View style={styles.hd}>
          <Pressable onPress={() => router.back()} style={[styles.ib, { backgroundColor: C.sf, borderColor: C.bd }]}><ChevronLeft size={20} color={C.tx} /></Pressable>
          <Text style={[styles.h1, { color: C.tx }]}>About</Text>
        </View>
        <Card style={{ alignItems: 'center', gap: 8, paddingVertical: 22 }}>
          <Illustration name="about" size={160} />
          <Text style={[styles.brand, { color: C.tx }]}>ECHORIPEN</Text>
          <Text style={[styles.mut, { color: C.tx2, textAlign: 'center' }]}>
            Development of an IoT Framework for Acoustic-based Durian (Durio zibethinus) Ripeness Assessment
          </Text>
        </Card>
        <Card>
          <Text style={[styles.h3, { color: C.tx }]}>Project Members</Text>
          {MEMBERS.map((m) => (
            <View key={m} style={styles.memRow}>
              <View style={[styles.dot, { backgroundColor: C.signal }]} />
              <Text style={[styles.memTxt, { color: C.tx }]}>{m}</Text>
            </View>
          ))}
        </Card>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  body: { padding: 20, paddingBottom: 40 },
  hd: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  ib: { width: 44, height: 44, borderRadius: 22, backgroundColor: COLORS.sf, borderWidth: 1, borderColor: COLORS.bd, alignItems: 'center', justifyContent: 'center' },
  h1: { fontSize: 22, fontWeight: '800', color: COLORS.tx },
  h3: { fontSize: 15, fontWeight: '700', color: COLORS.tx, marginBottom: 8 },
  brand: { fontSize: 20, fontWeight: '800', color: COLORS.tx },
  mut: { fontSize: 13, color: COLORS.tx2 },
  memRow: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 6 },
  dot: { width: 7, height: 7, borderRadius: 99 },
  memTxt: { fontSize: 14, fontWeight: '600' },
});
