import React, { useState } from 'react';
import { View, Text, ScrollView, Pressable, TextInput, ActivityIndicator, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ChevronLeft, RefreshCw, ShieldAlert, OctagonX, Play } from 'lucide-react-native';
import { COLORS, useTheme } from '@/constants/theme';
import { useEchoStore } from '@/stores/useEchoStore';
import { checkRpiHealth, discoverRpi, runRpiSelfTest, stopAllRpiHardware, testRpiComponent } from '@/services/rpi';
import { Card, Btn } from '@/components/UI';

export default function DiagnosticsScreen() {
  const router = useRouter();
  const { cfg, health, setHealth, rememberHost } = useEchoStore();
  const { C } = useTheme();
  const [host, setHost] = useState(cfg.rpiHost);
  const [busy, setBusy] = useState(false);
  const [log, setLog] = useState<string>('');

  const retry = async () => {
    setBusy(true);
    setLog('Checking Raspberry Pi 4 connection…');
    rememberHost(host);
    const res = await checkRpiHealth(host, 2500);
    if (res.ok && res.data) {
      setHealth(res.data, null);
      setLog(`Connected to ${host} (hardware_ready=${res.data.hardware_ready})`);
    } else {
      const found = await discoverRpi([host, ...cfg.savedHosts]);
      if (found) {
        setHost(found.host);
        rememberHost(found.host);
        setHealth(found.health, null);
        setLog(`Auto-discovered RPi 4 at ${found.host}`);
      } else {
        setHealth(null, res.error || 'Unreachable');
        setLog(`Connection failed: ${res.error || 'Unreachable'}`);
      }
    }
    setBusy(false);
  };

  const onTest = async (comp: string) => {
    setBusy(true);
    setLog(`Testing ${comp}…`);
    const res = await testRpiComponent(host, comp, false);
    setLog(res.ok ? `${comp}: ${res.data?.passed ? 'PASS' : 'FAIL'} — ${res.data?.detail}` : `${comp} error: ${res.error}`);
    setBusy(false);
  };

  const onSelfTest = async () => {
    setBusy(true);
    setLog('Running safe non-mechanical self-test…');
    const res = await runRpiSelfTest(host);
    setLog(res.ok ? `Self-test ${res.data?.passed ? 'PASSED' : 'DEGRADED'}` : `Self-test error: ${res.error}`);
    setBusy(false);
  };

  const onStopAll = async () => {
    setBusy(true);
    const res = await stopAllRpiHardware(host);
    setLog(res.ok ? 'All hardware stopped & locks cleared.' : `Stop error: ${res.error}`);
    setBusy(false);
  };

  const comps = health?.components ? Object.entries(health.components) : [];

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: C.bg }}>
      <ScrollView contentContainerStyle={styles.body}>
        <View style={styles.hd}>
          <Pressable onPress={() => router.back()} style={[styles.ib, { backgroundColor: C.sf, borderColor: C.bd }]}>
            <ChevronLeft size={20} color={C.tx} />
          </Pressable>
          <Text style={[styles.h1, { color: C.tx }]}>Diagnostics</Text>
        </View>

        <Card>
          <View style={styles.sp}>
            <Text style={[styles.h3, { color: C.tx }]}>Raspberry Pi 4 Connection</Text>
            <Text style={{ fontWeight: '800', color: cfg.rpiConnected ? C.signal : C.red }}>
              {cfg.rpiConnected ? (cfg.hardwareReady ? 'READY' : 'SERVER ONLY') : 'OFFLINE'}
            </Text>
          </View>
          <Text style={[styles.mut, { color: C.tx2, marginTop: 4 }]}>
            Mode: {cfg.mode.toUpperCase()} · {cfg.lastError || (health ? `Model: ${health.model_ready ? 'OK' : 'Missing'} · Mic: ${health.mic_ready ? 'OK' : 'Missing'}` : 'Not connected')}
          </Text>
          <TextInput
            value={host}
            onChangeText={setHost}
            placeholder="192.168.4.1:8000"
            placeholderTextColor={C.tx2}
            style={[styles.input, { backgroundColor: C.sf, borderColor: C.bd, color: C.tx }]}
          />
          <View style={{ flexDirection: 'row', gap: 8, marginTop: 10 }}>
            <Btn label="Retry Connection" icon={<RefreshCw size={16} color={C.onPrimary} />} onPress={retry} disabled={busy} style={{ flex: 1 }} />
            <Btn label="Stop All" variant="red" icon={<OctagonX size={16} color="#fff" />} onPress={onStopAll} disabled={busy} style={{ flex: 0.8 }} />
          </View>
        </Card>

        <Card>
          <View style={styles.sp}>
            <Text style={[styles.h3, { color: C.tx }]}>Hardware Components</Text>
            <Btn label="Safe Self-Test" variant="secondary" icon={<ShieldAlert size={15} color={C.tx} />} onPress={onSelfTest} disabled={busy || !cfg.rpiConnected} style={{ minHeight: 36, paddingHorizontal: 12 }} />
          </View>
          {comps.length === 0 ? (
            <Text style={[styles.mut, { color: C.tx2, marginTop: 10 }]}>Connect to Raspberry Pi 4 to inspect individual components.</Text>
          ) : (
            comps.map(([key, comp]) => (
              <View key={key} style={[styles.row, { borderTopColor: C.bd }]}>
                <View style={{ flex: 1 }}>
                  <Text style={{ fontWeight: '700', color: C.tx }}>{comp.name}</Text>
                  <Text style={{ fontSize: 12, color: C.tx2 }}>{comp.detail}</Text>
                </View>
                <Pressable onPress={() => onTest(key)} disabled={busy} style={[styles.testBtn, { backgroundColor: comp.ready ? C.signal : C.sf2 }]}>
                  <Play size={12} color={comp.ready ? '#fff' : C.tx} />
                  <Text style={{ fontSize: 12, fontWeight: '700', color: comp.ready ? '#fff' : C.tx }}>Test</Text>
                </Pressable>
              </View>
            ))
          )}
        </Card>

        {(busy || !!log) && (
          <Card style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
            {busy && <ActivityIndicator size="small" color={C.signal} />}
            <Text style={{ flex: 1, fontSize: 13, color: C.tx }}>{log}</Text>
          </Card>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  body: { padding: 20, paddingBottom: 40 },
  hd: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  ib: { width: 44, height: 44, borderRadius: 22, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  h1: { fontSize: 22, fontWeight: '800' },
  h3: { fontSize: 15, fontWeight: '700' },
  mut: { fontSize: 13 },
  sp: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  input: { height: 46, borderRadius: 14, borderWidth: 1, paddingHorizontal: 14, marginTop: 10 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingTop: 10, marginTop: 10, borderTopWidth: 1 },
  testBtn: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 12, paddingVertical: 7, borderRadius: 99 },
});
