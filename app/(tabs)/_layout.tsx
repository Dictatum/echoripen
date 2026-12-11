import React, { useState } from 'react';
import { View, Pressable, StyleSheet } from 'react-native';
import { Text } from '@/components/Typography';
import { Tabs, useRouter } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { Home, Clock, Plus, Layers, LayoutGrid } from 'lucide-react-native';
import { COLORS } from '@/constants/theme';
import { useEchoStore } from '@/stores/useEchoStore';
import { checkRpiHealth } from '@/services/rpi';
import { RpiCheckModal } from '@/components/UI';
import { useScreenAnimation } from '@/components/useScreenAnimation';

const TABS: { name: string; route: string; label: string; Icon: any; center?: boolean }[] = [
  { name: 'index', route: '/(tabs)', label: 'Home', Icon: Home },
  { name: 'history', route: '/(tabs)/history', label: 'History', Icon: Clock },
  { name: 'add', route: '/(tabs)/add', label: 'Add', Icon: Plus, center: true },
  { name: 'batches', route: '/(tabs)/batches', label: 'Batches', Icon: Layers },
  { name: 'more', route: '/(tabs)/more', label: 'More', Icon: LayoutGrid },
];

export default function TabsLayout() {
  const animation = useScreenAnimation();
  const router = useRouter();
  const { cfg, setHealth } = useEchoStore();
  const [modal, setModal] = useState<'closed' | 'checking' | 'offline'>('closed');

  const checkAndOpenAdd = async () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
    if (cfg.mode === 'simulation') { router.navigate('/(tabs)/add'); return; }
    setModal('checking');
    const res = await checkRpiHealth(cfg.rpiHost, 2500);
    if (res.ok && res.data) {
      setHealth(res.data, null);
      setModal('closed');
      router.navigate('/(tabs)/add');
      return;
    }
    setHealth(null, res.error || 'Unreachable');
    setModal('offline');
  };

  return (
    <>
      <Tabs
        screenOptions={{ headerShown: false, animation }}
        tabBar={({ state }) => (
          <View style={styles.wrap}>
            <View style={styles.bar}>
              {TABS.map((t, i) => {
                const active = state.index === i;
                const Icon = t.Icon;
                return (
                  <Pressable
                    key={t.name}
                    onPress={() => {
                      if (t.center) return checkAndOpenAdd();
                      Haptics.selectionAsync().catch(() => {});
                      router.navigate(t.route as any);
                    }}
                    style={({ pressed }) => [
                      styles.btn,
                      t.center && !active && styles.mid,
                      active && styles.active,
                      pressed && { transform: [{ scale: 0.94 }] },
                    ]}
                  >
                    <Icon size={20} color={active || t.center ? '#0A0A0A' : '#A3A8A3'} />
                    {active && <Text style={styles.lbl}>{t.label}</Text>}
                  </Pressable>
                );
              })}
            </View>
          </View>
        )}
      >
        <Tabs.Screen name="index" />
        <Tabs.Screen name="history" />
        <Tabs.Screen name="add" />
        <Tabs.Screen name="batches" />
        <Tabs.Screen name="more" />
      </Tabs>
      <RpiCheckModal
        visible={modal !== 'closed'}
        checking={modal === 'checking'}
        host={cfg.rpiHost}
        onCancel={() => setModal('closed')}
        onRetry={checkAndOpenAdd}
        onSettings={() => { setModal('closed'); router.push('/diagnostics'); }}
      />
    </>
  );
}

const styles = StyleSheet.create({
  wrap: { position: 'absolute', bottom: 16, left: 16, right: 16, alignItems: 'center' },
  bar: { flexDirection: 'row', backgroundColor: COLORS.navBg, borderRadius: 99, padding: 6, width: '100%', maxWidth: 416, justifyContent: 'space-between', alignItems: 'center', borderWidth: 1, borderColor: '#262926' },
  btn: { height: 48, minWidth: 48, borderRadius: 99, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6 },
  mid: { backgroundColor: '#FFFFFF' },
  active: { backgroundColor: COLORS.accent, paddingHorizontal: 16 },
  lbl: { fontSize: 12, fontWeight: '700', color: '#0A0A0A' },
});
