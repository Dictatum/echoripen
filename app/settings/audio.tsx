import React, { useState } from 'react';
import { View, ScrollView, Pressable, Alert, StyleSheet } from 'react-native';
import { Text, TextInput } from '@/components/Typography';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ChevronLeft } from 'lucide-react-native';
import { COLORS, useTheme } from '@/constants/theme';
import { useEchoStore } from '@/stores/useEchoStore';
import { pingRpi } from '@/services/rpi';
import { Illustration } from '@/components/Illustration';
import { Card, Btn } from '@/components/UI';

export default function AudioConfigScreen() {
  const router = useRouter();
  const { cfg, setCfg } = useEchoStore();
  const { C } = useTheme();
  const [host, setHost] = useState(cfg.rpiHost);

  const testConn = async () => {
    setCfg({ rpiHost: host.trim() });
    const ok = await pingRpi(host.trim());
    if (ok) {
      setCfg({ rpiConnected: true, demoMode: false });
      Alert.alert('Connected', `Real RPi 4 detected at ${host}. Demo Mode turned OFF.`);
    } else {
      Alert.alert('Not Reachable', `Could not reach ${host}. Make sure you are on the RPi 4 Wi-Fi hotspot.`);
    }
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: C.bg }}>
      <ScrollView contentContainerStyle={styles.body}>
        <View style={styles.hd}>
          <Pressable onPress={() => router.back()} style={[styles.ib, { backgroundColor: C.sf, borderColor: C.bd }]}><ChevronLeft size={20} color={C.tx} /></Pressable>
          <Text style={[styles.h1, { color: C.tx }]}>RPi 4 & Box Mic</Text>
        </View>
        <Card style={{ alignItems: 'center', gap: 6 }}>
          <Illustration name="perm" size={104} />
          <Text style={[styles.h3, { color: C.tx }]}>RPi 4 Local Wi-Fi</Text>
          <Text style={[styles.mut, { color: C.tx2 }]}>{cfg.rpiConnected ? 'Connected' : 'Disconnected'} · {cfg.demoMode ? 'Demo Mode' : 'Live RPi 4'}</Text>
        </Card>
        <Card>
          <Text style={[styles.lbl, { color: C.tx }]}>RPi 4 Local IP / Port</Text>
          <TextInput value={host} onChangeText={setHost} placeholder="192.168.4.1:8000" placeholderTextColor={C.tx2} style={[styles.input, { backgroundColor: C.sf, borderColor: C.bd, color: C.tx }]} />
          <View style={{ flexDirection: 'row', gap: 10, marginTop: 14 }}>
            <Btn label={cfg.rpiConnected ? 'Disconnect' : 'Simulate Connect'} variant="secondary" onPress={() => setCfg({ rpiConnected: !cfg.rpiConnected })} style={{ flex: 1 }} />
            <Btn label="Ping RPi 4" onPress={testConn} style={{ flex: 1 }} />
          </View>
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
  h3: { fontSize: 16, fontWeight: '700', color: COLORS.tx },
  mut: { fontSize: 13, color: COLORS.tx2 },
  lbl: { fontSize: 13, fontWeight: '700', color: COLORS.tx, marginBottom: 6 },
  input: { height: 48, borderRadius: 14, borderWidth: 1, borderColor: COLORS.bd, backgroundColor: COLORS.sf, paddingHorizontal: 14, color: COLORS.tx },
});
