import React from 'react';
import { View, StyleSheet } from 'react-native';
import { Text } from '@/components/Typography';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { COLORS, RipenessClass, useTheme } from '@/constants/theme';
import { Illustration } from '@/components/Illustration';
import { Btn, Badge } from '@/components/UI';

export default function SuccessScreen() {
  const router = useRouter();
  const { id, ts, cls } = useLocalSearchParams<{ id: string; ts: string; cls: RipenessClass }>();
  const { C } = useTheme();
  return (
    <SafeAreaView style={[styles.root, { backgroundColor: C.bg }]}>
      <View style={styles.center}>
        <Illustration name="ok" size={160} />
        <Text style={[styles.h2, { color: C.tx }]}>Assessment saved</Text>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
          <Text style={{ fontSize: 16, fontWeight: '700', color: C.tx }}>{id}</Text>
          {cls && <Badge cls={cls} />}
        </View>
      </View>
      <View style={{ gap: 10, width: '100%' }}>
        <Btn label="Add Another Durian" onPress={() => router.replace('/(tabs)/add')} />
        <Btn label="View Assessment" variant="secondary" onPress={() => router.replace(`/history/${id}?ts=${ts}`)} />
        <Btn label="Return to Dashboard" variant="outline" onPress={() => router.replace('/(tabs)')} />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.bg, padding: 24, justifyContent: 'space-between', paddingVertical: 48 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 10 },
  h2: { fontSize: 22, fontWeight: '800', color: COLORS.tx },
});
