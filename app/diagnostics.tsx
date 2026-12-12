import React, { useState } from 'react';
import { View, Text, ScrollView, Pressable, TextInput, ActivityIndicator, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ChevronLeft, RefreshCw, ShieldAlert, OctagonX, Play } from 'lucide-react-native';
import { useTheme } from '@/constants/theme';
import { useEchoStore } from '@/stores/useEchoStore';
import { checkRpiHealth, configureRpiStepper, discoverRpi, normalizeHost, runRpiSelfTest, stopAllRpiHardware, testRpiComponent } from '@/services/rpi';
import { Card, Btn } from '@/components/UI';

export default function DiagnosticsScreen() {
  const router = useRouter();
  const { cfg, health, setHealth, rememberHost } = useEchoStore();
  const { C } = useTheme();
  const [host, setHost] = useState(cfg.rpiHost);
  const [busy, setBusy] = useState(false);
  const [stopping, setStopping] = useState(false);
  const [confirmStepper, setConfirmStepper] = useState(false);
  const [stepPin, setStepPin] = useState('17');
  const [dirPin, setDirPin] = useState('27');
  const [jogSteps, setJogSteps] = useState('40');
  const [stepDelayUs, setStepDelayUs] = useState(900);
  const [log, setLog] = useState<string>('');

  const retry = async () => {
    setConfirmStepper(false);
    setBusy(true);
    setLog('Checking Raspberry Pi 4 connection…');
    const res = await checkRpiHealth(host, 2500);
    if (res.ok && res.data) {
      rememberHost(normalizeHost(host));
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

  const onTest = async (comp: string, allowMechanical = false) => {
    setConfirmStepper(false);
    setBusy(true);
    setLog(`Testing ${comp}…`);
    const res = await testRpiComponent(host, comp, allowMechanical);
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

  const onSaveStepper = async () => {
    setBusy(true);
    setLog('Saving Stepper GPIO pins & speed on Raspberry Pi 4…');
    const res = await configureRpiStepper(host, Number(stepPin), Number(dirPin), Number(jogSteps) || 40, true, stepDelayUs);
    if (res.ok) {
      const h = await checkRpiHealth(host, 2500);
      if (h.ok && h.data) setHealth(h.data, null);
      setLog(`Stepper saved (STEP=${stepPin}, DIR=${dirPin}, steps=${jogSteps}, delay=${stepDelayUs}µs).`);
    } else {
      setLog(`Stepper config error: ${res.error}`);
    }
    setBusy(false);
  };

  const onStopAll = async () => {
    setConfirmStepper(false);
    setStopping(true);
    const res = await stopAllRpiHardware(host);
    setLog(res.ok ? 'Stop requested on Raspberry Pi.' : `Stop error: ${res.error}`);
    setStopping(false);
  };

  const comps = health?.components ? Object.entries(health.components).filter(([key]) => key !== 'stepper') : [];
  const stepper = health?.components?.stepper;
  const canJog = cfg.mode !== 'simulation' && cfg.rpiConnected
    && normalizeHost(host) === normalizeHost(cfg.rpiHost) && stepper?.ready;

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
            onChangeText={(value) => { setConfirmStepper(false); setHost(value); }}
            editable={!busy && !stopping}
            placeholder="192.168.4.1:8000"
            placeholderTextColor={C.tx2}
            style={[styles.input, { backgroundColor: C.sf, borderColor: C.bd, color: C.tx }]}
          />
          <View style={{ flexDirection: 'row', gap: 8, marginTop: 10 }}>
            <Btn label="Retry Connection" icon={<RefreshCw size={16} color={C.onPrimary} />} onPress={retry} disabled={busy || stopping} style={{ flex: 1 }} />
            <Btn label="Stop All" variant="red" icon={<OctagonX size={16} color="#fff" />} onPress={onStopAll} disabled={stopping || !host.trim()} style={{ flex: 0.8 }} />
          </View>
        </Card>

        <Card>
          <View style={styles.sp}>
            <Text style={[styles.h3, { color: C.tx }]}>Hardware Components</Text>
            <Btn label="Safe Self-Test" variant="secondary" icon={<ShieldAlert size={15} color={C.tx} />} onPress={onSelfTest} disabled={busy || stopping || !cfg.rpiConnected} style={{ minHeight: 36, paddingHorizontal: 12 }} />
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
                <Pressable onPress={() => onTest(key)} disabled={busy || stopping} style={[styles.testBtn, { backgroundColor: comp.ready ? C.signal : C.sf2 }]}>
                  <Play size={12} color={comp.ready ? '#fff' : C.tx} />
                  <Text style={{ fontSize: 12, fontWeight: '700', color: comp.ready ? '#fff' : C.tx }}>Test</Text>
                </Pressable>
              </View>
            ))
          )}
        </Card>

        <Card>
          <Text style={[styles.h3, { color: C.tx }]}>Stepper Motor</Text>
          <Text style={[styles.mut, { color: C.tx2, marginVertical: 8 }]}>
            {cfg.mode === 'simulation' ? 'Switch to Hardware Test or Production for live movement.'
              : !cfg.rpiConnected ? 'Connect to the Raspberry Pi to check the motor.'
              : !stepper ? 'Update the Raspberry Pi bridge to enable the stepper test.'
              : stepper.detail}
          </Text>
          {cfg.mode !== 'simulation' && cfg.rpiConnected && (
            <>
              <View style={{ flexDirection: 'row', gap: 8, marginBottom: 10 }}>
                {[
                  { label: 'Slow (Torque)', us: 1500 },
                  { label: 'Medium', us: 900 },
                  { label: 'Fast', us: 500 },
                ].map((preset) => {
                  const active = stepDelayUs === preset.us;
                  return (
                    <Pressable
                      key={preset.us}
                      onPress={() => setStepDelayUs(preset.us)}
                      style={{
                        flex: 1,
                        paddingVertical: 8,
                        borderRadius: 10,
                        alignItems: 'center',
                        backgroundColor: active ? C.primary : C.sf2,
                      }}
                    >
                      <Text style={{ fontSize: 11, fontWeight: '700', color: active ? C.onPrimary : C.tx }}>
                        {preset.label}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
              <View style={{ flexDirection: 'row', gap: 8, marginBottom: 10 }}>
              <View style={{ flex: 1 }}>
                <Text style={{ fontSize: 11, fontWeight: '700', color: C.tx2 }}>STEP GPIO</Text>
                <TextInput value={stepPin} onChangeText={setStepPin} keyboardType="numeric" style={[styles.input, { marginTop: 4, backgroundColor: C.sf, borderColor: C.bd, color: C.tx }]} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={{ fontSize: 11, fontWeight: '700', color: C.tx2 }}>DIR GPIO</Text>
                <TextInput value={dirPin} onChangeText={setDirPin} keyboardType="numeric" style={[styles.input, { marginTop: 4, backgroundColor: C.sf, borderColor: C.bd, color: C.tx }]} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={{ fontSize: 11, fontWeight: '700', color: C.tx2 }}>STEPS</Text>
                <TextInput value={jogSteps} onChangeText={setJogSteps} keyboardType="numeric" style={[styles.input, { marginTop: 4, backgroundColor: C.sf, borderColor: C.bd, color: C.tx }]} />
              </View>
              <Btn label="Save" variant="secondary" onPress={onSaveStepper} disabled={busy || stopping} style={{ alignSelf: 'flex-end', minHeight: 46, paddingHorizontal: 14 }} />
            </View>
            </>
          )}
          {confirmStepper && canJog ? (
            <>
              <Text style={[styles.mut, { color: C.tx, marginBottom: 8 }]}>
                Clear the arm’s travel path and keep hands away before jogging.
              </Text>
              <View style={{ flexDirection: 'row', gap: 8 }}>
                <Btn label="Cancel" variant="outline" onPress={() => setConfirmStepper(false)} style={{ flex: 1 }} />
                <Btn label="Jog Motor" variant="red" onPress={() => onTest('stepper', true)} disabled={busy || stopping} style={{ flex: 1 }} />
              </View>
            </>
          ) : (
            <Btn label="Test Stepper Motor" onPress={() => setConfirmStepper(true)} disabled={!canJog || busy || stopping} />
          )}
        </Card>

        {(busy || stopping || !!log) && (
          <Card style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
            {(busy || stopping) && <ActivityIndicator size="small" color={C.signal} />}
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
