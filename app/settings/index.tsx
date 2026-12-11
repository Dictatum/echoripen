import React, { useState } from 'react';
import { View, ScrollView, Pressable, Switch, StyleSheet } from 'react-native';
import { Text } from '@/components/Typography';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ChevronLeft, ChevronRight, LogOut } from 'lucide-react-native';
import { COLORS, useTheme } from '@/constants/theme';
import { useEchoStore } from '@/stores/useEchoStore';
import { Card, Btn, LogoutModal } from '@/components/UI';

export default function SettingsScreen() {
  const router = useRouter();
  const { cfg, setCfg, recs } = useEchoStore();
  const { C } = useTheme();
  const [logoutOpen, setLogoutOpen] = useState(false);

  const row = (route: string, label: string, val?: string) => (
    <Pressable key={route} onPress={() => router.push(route as any)} style={[styles.rc, { backgroundColor: C.sf, borderColor: C.bd }]}>
      <Text style={[styles.h3, { color: C.tx }]}>{label}</Text>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
        {val && <Text style={[styles.mut, { color: C.tx2 }]}>{val}</Text>}
        <ChevronRight size={18} color={C.tx2} />
      </View>
    </Pressable>
  );

  const doLogout = () => {
    setLogoutOpen(false);
    setCfg({ onboarded: false });
    router.replace('/');
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: C.bg }}>
      <ScrollView contentContainerStyle={styles.body}>
        <View style={styles.hd}>
          <Pressable onPress={() => router.back()} style={[styles.ib, { backgroundColor: C.sf, borderColor: C.bd }]}><ChevronLeft size={20} color={C.tx} /></Pressable>
          <Text style={[styles.h1, { color: C.tx }]}>Settings</Text>
        </View>

        <Card style={styles.sp}>
          <Text style={[styles.h3, { color: C.tx }]}>Appearance</Text>
          <View style={[styles.seg, { backgroundColor: C.sf2 }]}>
            {(['light', 'dark', 'system'] as const).map((m) => (
              <Pressable key={m} onPress={() => setCfg({ theme: m })} style={[styles.segBtn, (cfg.theme || 'light') === m && { backgroundColor: C.primary }]}>
                <Text style={[styles.segTxt, { color: (cfg.theme || 'light') === m ? C.onPrimary : C.tx2 }]}>{m[0].toUpperCase() + m.slice(1)}</Text>
              </Pressable>
            ))}
          </View>
        </Card>

        <Card>
          <Text style={[styles.h3, { color: C.tx }]}>Operating Mode</Text>
          <Text style={[styles.mut, { color: C.tx2, marginTop: 2 }]}>
            Production uses real RPi 4 hardware; Simulation excludes results from production stats.
          </Text>
          <View style={[styles.seg, { backgroundColor: C.sf2, marginTop: 10 }]}>
            {([['production', 'Production'], ['hardware_test', 'HW Test'], ['simulation', 'Simulation']] as const).map(([k, lbl]) => (
              <Pressable key={k} onPress={() => setCfg({ mode: k })} style={[styles.segBtn, { flex: 1, alignItems: 'center' }, cfg.mode === k && { backgroundColor: C.primary }]}>
                <Text style={[styles.segTxt, { color: cfg.mode === k ? C.onPrimary : C.tx2 }]}>{lbl}</Text>
              </Pressable>
            ))}
          </View>
        </Card>

        {row('/diagnostics', 'Diagnostics & Self-Test', cfg.rpiConnected ? (cfg.hardwareReady ? 'Ready' : 'Degraded') : 'Offline')}
        {row('/settings/audio', 'RPi 4 Wi-Fi & Box Mic', cfg.rpiConnected ? 'Connected' : 'Offline')}
        {row('/settings/model', 'Model Information', 'RPi 4')}
        {row('/settings/data', 'Data Management', `${recs.length} recs`)}
        {row('/about', 'About ECHORIPEN', 'v1.0')}

        <Btn label="Log Out" variant="red" icon={<LogOut size={18} color="#fff" />} onPress={() => setLogoutOpen(true)} style={{ marginTop: 24 }} />
      </ScrollView>
      <LogoutModal visible={logoutOpen} onCancel={() => setLogoutOpen(false)} onConfirm={doLogout} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  body: { padding: 20, paddingBottom: 40 },
  hd: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  ib: { width: 44, height: 44, borderRadius: 22, backgroundColor: COLORS.sf, borderWidth: 1, borderColor: COLORS.bd, alignItems: 'center', justifyContent: 'center' },
  h1: { fontSize: 22, fontWeight: '800', color: COLORS.tx },
  h3: { fontSize: 15, fontWeight: '700', color: COLORS.tx },
  mut: { fontSize: 13, color: COLORS.tx2 },
  sp: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  rc: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', backgroundColor: COLORS.sf, borderWidth: 1, borderColor: COLORS.bd, borderRadius: 20, padding: 16, marginTop: 10 },
  seg: { flexDirection: 'row', backgroundColor: COLORS.sf2, borderRadius: 99, padding: 3, gap: 2 },
  segBtn: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 99 },
  segOn: { backgroundColor: COLORS.primary },
  segTxt: { fontSize: 12, fontWeight: '700', color: COLORS.tx2 },
});
