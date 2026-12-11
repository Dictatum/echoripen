import React, { useState } from 'react';
import { View, ScrollView, Pressable, StyleSheet } from 'react-native';
import { Text } from '@/components/Typography';
import { useRouter } from 'expo-router';
import { Settings, Mic, ChevronRight } from 'lucide-react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { COLORS, useTheme } from '@/constants/theme';
import { useEchoStore } from '@/stores/useEchoStore';
import { checkRpiHealth } from '@/services/rpi';
import { Illustration } from '@/components/Illustration';
import { Card, Btn, Badge, StatPills, RpiCheckModal } from '@/components/UI';

export default function DashboardScreen() {
  const router = useRouter();
  const { recs, batches, cfg, setHealth } = useEchoStore();
  const { C } = useTheme();
  const [modal, setModal] = useState<'closed' | 'checking' | 'offline'>('closed');

  const statsRecs = cfg.mode === 'production' ? recs.filter((r) => !r.sim && !r.demo) : recs;
  const today = new Date().toDateString();
  const todayCount = statsRecs.filter((x) => new Date(x.ts).toDateString() === today).length;
  const activeBatch = batches.find((b) => b.st === 'active');
  const abRecs = activeBatch ? statsRecs.filter((x) => x.b === activeBatch.id) : [];

  const openAdd = async () => {
    if (cfg.mode === 'simulation') { router.push('/(tabs)/add'); return; }
    setModal('checking');
    const res = await checkRpiHealth(cfg.rpiHost, 2500);
    if (res.ok && res.data) { setHealth(res.data, null); setModal('closed'); router.push('/(tabs)/add'); return; }
    setHealth(null, res.error || 'Unreachable');
    setModal('offline');
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: C.bg }}>
      <ScrollView contentContainerStyle={styles.body}>
        <View style={styles.top}>
          <View style={styles.row}>
            <Illustration name="logo" size={34} />
            <Text style={[styles.logoTxt, { color: C.tx }]}>ECHORIPEN</Text>
          </View>
          <View style={styles.row}>
            <Pressable onPress={() => router.push('/diagnostics')} style={styles.wifiPill}>
              <View style={[styles.dot, { backgroundColor: cfg.mode === 'simulation' ? COLORS.accent : cfg.rpiConnected && cfg.hardwareReady ? COLORS.accent : cfg.rpiConnected ? '#F59E0B' : '#EF4444' }]} />
              <Text style={[styles.wifiTxt, !cfg.rpiConnected && cfg.mode !== 'simulation' && { color: '#FCA5A5' }]}>
                {cfg.mode === 'simulation' ? 'Simulation' : cfg.rpiConnected ? (cfg.hardwareReady ? 'RPi 4 Ready' : 'RPi 4 Degraded') : 'RPi 4 Offline'}
              </Text>
            </Pressable>
            <Pressable onPress={() => router.push('/settings')} style={[styles.ib, { backgroundColor: C.sf, borderColor: C.bd }]}>
              <Settings size={20} color={C.tx} />
            </Pressable>
          </View>
        </View>

        <View style={styles.hero}>
          <View style={{ flex: 1.15 }}>
            <Text style={styles.heroTitle}>Assess durian ripeness</Text>
            <Text style={styles.heroSub}>Record tapping sounds to assess ripeness.</Text>
            <Btn label="Add Durian" variant="accent" icon={<Mic size={16} color="#0A0A0A" />} onPress={openAdd} style={{ marginTop: 14, borderRadius: 99, alignSelf: 'flex-start', minHeight: 42 }} />
          </View>
          <Illustration name="hero" size={140} />
        </View>

        <Card>
          <View style={styles.top}>
            <View>
              <Text style={[styles.big, { color: C.tx }]}>{statsRecs.length}</Text>
              <Text style={[styles.mut, { color: C.tx2 }]}>{cfg.mode === 'production' ? 'Production assessments' : 'Total saved assessments'}</Text>
            </View>
            <View style={[styles.wifiPill, { backgroundColor: COLORS.accent, borderWidth: 0 }]}>
              <Text style={[styles.wifiTxt, { color: '#0A0A0A' }]}>{todayCount} today</Text>
            </View>
          </View>
          <StatPills recs={statsRecs} />
        </Card>

        <Text style={[styles.sec, { color: C.tx }]}>Active batch</Text>
        {activeBatch ? (
          <Card>
            <View style={styles.row}>
              <Illustration name="crate" size={54} />
              <View style={{ flex: 1 }}>
                <Text style={[styles.h3, { color: C.tx }]}>{activeBatch.name}</Text>
                <Text style={[styles.mut, { color: C.tx2 }]}>{abRecs.length}{activeBatch.q ? ` of ${activeBatch.q}` : ''} assessed</Text>
              </View>
              <Btn label="View" variant="secondary" onPress={() => router.push(`/batches/${activeBatch.id}`)} style={{ minHeight: 40 }} />
            </View>
          </Card>
        ) : (
          <Card style={{ alignItems: 'center', gap: 8 }}>
            <Illustration name="emptyBat" size={110} />
            <Text style={[styles.h3, { color: C.tx }]}>No active batch</Text>
            <Btn label="Go to Batches" variant="secondary" onPress={() => router.push('/(tabs)/batches')} />
          </Card>
        )}

        <View style={[styles.top, { marginTop: 22 }]}>
          <Text style={[styles.sec, { marginTop: 0, color: C.tx }]}>Recent assessments</Text>
          <Pressable onPress={() => router.push('/(tabs)/history')}><Text style={{ color: C.signal, fontWeight: '700' }}>View all</Text></Pressable>
        </View>
        {recs.slice(0, 4).map((x) => (
          <Pressable key={`${x.id}-${x.ts}`} onPress={() => router.push(`/history/${x.id}?ts=${x.ts}`)} style={[styles.rc, { backgroundColor: C.sf, borderColor: C.bd }]}>
            <View style={[styles.thumb, { backgroundColor: C.sf2 }]}><Illustration name={x.cls === 'Unripe' ? 'whole' : 'open'} size={30} /></View>
            <View style={{ flex: 1 }}>
              <Text style={[styles.h3, { color: C.tx }]}>{x.id}</Text>
              <Text style={[styles.mut, { color: C.tx2 }]}>{batches.find((b) => b.id === x.b)?.name || 'Unassigned'}</Text>
            </View>
            <View style={{ alignItems: 'flex-end', gap: 3 }}>
              <Badge cls={x.cls} />
              <Text style={[styles.mut, { color: C.tx2 }]}>{x.conf}%</Text>
            </View>
            <ChevronRight size={16} color={C.tx2} />
          </Pressable>
        ))}
      </ScrollView>
      <RpiCheckModal visible={modal !== 'closed'} checking={modal === 'checking'} host={cfg.rpiHost} onCancel={() => setModal('closed')} onRetry={openAdd} onSettings={() => { setModal('closed'); router.push('/settings/audio'); }} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  body: { padding: 20, paddingBottom: 120 },
  top: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  logoTxt: { fontSize: 17, fontWeight: '800', color: COLORS.tx },
  wifiPill: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: COLORS.heroBg, paddingHorizontal: 12, paddingVertical: 7, borderRadius: 99, borderWidth: 1, borderColor: '#222522' },
  wifiTxt: { color: COLORS.accent, fontSize: 11, fontWeight: '700' },
  dot: { width: 7, height: 7, borderRadius: 99 },
  ib: { width: 44, height: 44, borderRadius: 22, backgroundColor: COLORS.sf, borderWidth: 1, borderColor: COLORS.bd, alignItems: 'center', justifyContent: 'center' },
  hero: { backgroundColor: COLORS.heroBg, borderRadius: 26, padding: 20, marginTop: 14, flexDirection: 'row', alignItems: 'center', gap: 8 },
  heroTitle: { color: '#fff', fontSize: 20, fontWeight: '800' },
  heroSub: { color: '#A8ACA8', fontSize: 13, marginTop: 6 },
  big: { fontSize: 34, fontWeight: '800', color: COLORS.tx },
  sec: { fontSize: 18, fontWeight: '700', color: COLORS.tx, marginTop: 22, marginBottom: 4 },
  h3: { fontSize: 15, fontWeight: '700', color: COLORS.tx },
  mut: { fontSize: 13, color: COLORS.tx2, fontWeight: '500' },
  rc: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: COLORS.sf, borderWidth: 1, borderColor: COLORS.bd, borderRadius: 20, padding: 12, marginTop: 8 },
  thumb: { width: 42, height: 42, borderRadius: 14, backgroundColor: COLORS.sf2, alignItems: 'center', justifyContent: 'center' },
});
