import React from 'react';
import { View, Text, ScrollView, Pressable, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ChevronLeft } from 'lucide-react-native';
import { COLORS, useTheme } from '@/constants/theme';
import { Illustration } from '@/components/Illustration';
import { Card } from '@/components/UI';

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
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  body: { padding: 20, paddingBottom: 40 },
  hd: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  ib: { width: 44, height: 44, borderRadius: 22, backgroundColor: COLORS.sf, borderWidth: 1, borderColor: COLORS.bd, alignItems: 'center', justifyContent: 'center' },
  h1: { fontSize: 22, fontWeight: '800', color: COLORS.tx },
  brand: { fontSize: 20, fontWeight: '800', color: COLORS.tx },
  mut: { fontSize: 13, color: COLORS.tx2 },
});
