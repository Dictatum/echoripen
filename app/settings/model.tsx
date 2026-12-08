import React from 'react';
import { View, Text, ScrollView, Pressable, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ChevronLeft } from 'lucide-react-native';
import { COLORS } from '@/constants/theme';
import { Illustration } from '@/components/Illustration';
import { Card } from '@/components/UI';

const SPECS = [
  ['Model format', 'TensorFlow Lite'], ['Approach', 'MFCC-based CNN'], ['Inference host', 'Raspberry Pi 4'],
  ['Audio channels', 'Mono'], ['Sample rate', '22,050 Hz'], ['MFCC coefficients', '40'],
  ['FFT size', '2,048'], ['Hop length', '512'], ['Feature frames', '128'], ['Output classes', '3 (overripe, ripe, unripe)'],
];

export default function ModelInfoScreen() {
  const router = useRouter();
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: COLORS.bg }}>
      <ScrollView contentContainerStyle={styles.body}>
        <View style={styles.hd}>
          <Pressable onPress={() => router.back()} style={styles.ib}><ChevronLeft size={20} color={COLORS.tx} /></Pressable>
          <Text style={styles.h1}>Model Information</Text>
        </View>
        <Card style={{ alignItems: 'center', gap: 6 }}>
          <Illustration name="aco" size={140} />
          <Text style={styles.h3}>ECHORIPEN Acoustic Classifier</Text>
          <Text style={[styles.mut, { textAlign: 'center' }]}>Runs echoripen_model.tflite on Raspberry Pi 4 over local Wi-Fi.</Text>
        </Card>
        <Card>
          <Text style={styles.h3}>Technical specifications</Text>
          {SPECS.map(([k, v]) => (
            <View key={k} style={styles.sp}><Text style={styles.mut}>{k}</Text><Text style={styles.bold}>{v}</Text></View>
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
  h3: { fontSize: 15, fontWeight: '700', color: COLORS.tx, marginBottom: 4 },
  bold: { fontSize: 13, fontWeight: '700', color: COLORS.tx },
  mut: { fontSize: 13, color: COLORS.tx2 },
  sp: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 8 },
});
