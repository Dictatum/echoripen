import React from 'react';
import { View, ScrollView, Pressable, Alert, StyleSheet } from 'react-native';
import { Text } from '@/components/Typography';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ChevronLeft } from 'lucide-react-native';
import { COLORS, useTheme } from '@/constants/theme';
import { useEchoStore } from '@/stores/useEchoStore';
import { Illustration } from '@/components/Illustration';
import { Card, Btn } from '@/components/UI';

export default function DataManagementScreen() {
  const router = useRouter();
  const { recs, batches, removeDemo, clearHistory } = useEchoStore();
  const { C } = useTheme();

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: C.bg }}>
      <ScrollView contentContainerStyle={styles.body}>
        <View style={styles.hd}>
          <Pressable onPress={() => router.back()} style={[styles.ib, { backgroundColor: C.sf, borderColor: C.bd }]}><ChevronLeft size={20} color={C.tx} /></Pressable>
          <Text style={[styles.h1, { color: C.tx }]}>Data Management</Text>
        </View>
        <Card style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
          <Illustration name="bak" size={72} />
          <View style={{ flex: 1 }}>
            <Text style={[styles.h3, { color: C.tx }]}>Local Offline Storage</Text>
            <Text style={[styles.mut, { color: C.tx2 }]}>{recs.length} assessments · {batches.length} batches saved on device.</Text>
          </View>
        </Card>
        <View style={{ gap: 10, marginTop: 18 }}>
          <Btn label="Remove Demo Records" variant="secondary" onPress={() => Alert.alert('Remove demo data?', '', [{ text: 'Cancel' }, { text: 'Remove', style: 'destructive', onPress: removeDemo }])} />
          <Btn label="Clear Assessment History" variant="red" onPress={() => Alert.alert('Clear all assessments?', '', [{ text: 'Cancel' }, { text: 'Clear', style: 'destructive', onPress: clearHistory }])} />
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
  mut: { fontSize: 13, color: COLORS.tx2, marginTop: 4 },
});
