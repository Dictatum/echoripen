import React, { useState } from 'react';
import { View, ScrollView, Pressable, StyleSheet } from 'react-native';
import { Text } from '@/components/Typography';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Layers, Mic, LayoutGrid, Download, Settings, Info, LogOut, ChevronRight } from 'lucide-react-native';
import { COLORS, useTheme } from '@/constants/theme';
import { useEchoStore } from '@/stores/useEchoStore';
import { Illustration } from '@/components/Illustration';
import { Btn, LogoutModal } from '@/components/UI';

export default function MoreScreen() {
  const router = useRouter();
  const { recs, batches, setCfg } = useEchoStore();
  const { C } = useTheme();
  const [logoutOpen, setLogoutOpen] = useState(false);

  const row = (route: string, title: string, sub: string, Icon: any) => (
    <Pressable key={route} onPress={() => router.push(route as any)} style={[styles.rc, { backgroundColor: C.sf, borderColor: C.bd }]}>
      <View style={styles.icBox}><Icon size={19} color={COLORS.accent} /></View>
      <View style={{ flex: 1 }}>
        <Text style={[styles.h3, { color: C.tx }]}>{title}</Text>
        <Text style={[styles.mut, { color: C.tx2 }]}>{sub}</Text>
      </View>
      <ChevronRight size={18} color={C.tx2} />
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
        <Text style={[styles.h1, { color: C.tx }]}>More</Text>
        <View style={styles.banner}>
          <Illustration name="logo" size={52} />
          <View style={{ flex: 1 }}>
            <View style={styles.sp}>
              <Text style={{ color: '#fff', fontSize: 18, fontWeight: '800' }}>ECHORIPEN</Text>
              <View style={styles.offBadge}><Text style={{ fontSize: 11, fontWeight: '700', color: '#0A0A0A' }}>Offline</Text></View>
            </View>
            <Text style={{ color: '#A8ACA8', fontSize: 13, marginTop: 4 }}>{recs.length} assessments · {batches.length} batches</Text>
          </View>
        </View>

        <Text style={styles.lbl}>TOOLS & ANALYTICS</Text>
        {row('/diagnostics', 'Diagnostics & Hardware Test', 'RPi 4 connection, components, self-test', Mic)}
        {row('/reports', 'Reports', 'Summaries, charts, and CSV export', Layers)}
        {row('/settings/audio', 'RPi 4 & Box Mic', 'Wi-Fi host and live level monitor', Mic)}
        {row('/settings/model', 'Model Information', 'TFLite MFCC-CNN specifications', LayoutGrid)}
        {row('/settings/data', 'Data Management', 'Local storage, JSON backup & restore', Download)}

        <Text style={styles.lbl}>APPLICATION</Text>
        {row('/settings', 'Settings', 'Demo mode and preferences', Settings)}
        {row('/about', 'About ECHORIPEN', 'Research project and version info', Info)}

        <Btn label="Log Out" variant="red" icon={<LogOut size={18} color="#fff" />} onPress={() => setLogoutOpen(true)} style={{ marginTop: 24 }} />
      </ScrollView>
      <LogoutModal visible={logoutOpen} onCancel={() => setLogoutOpen(false)} onConfirm={doLogout} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  body: { padding: 20, paddingBottom: 120 },
  h1: { fontSize: 24, fontWeight: '800', color: COLORS.tx },
  h3: { fontSize: 15, fontWeight: '700', color: COLORS.tx },
  mut: { fontSize: 13, color: COLORS.tx2 },
  sp: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  banner: { backgroundColor: COLORS.heroBg, borderRadius: 24, padding: 18, marginTop: 14, flexDirection: 'row', alignItems: 'center', gap: 14 },
  offBadge: { backgroundColor: COLORS.accent, paddingHorizontal: 10, paddingVertical: 3, borderRadius: 99 },
  lbl: { fontSize: 11, fontWeight: '700', color: COLORS.tx2, letterSpacing: 0.7, marginTop: 20, marginBottom: 6, marginLeft: 4 },
  rc: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: COLORS.sf, borderWidth: 1, borderColor: COLORS.bd, borderRadius: 20, padding: 12, marginTop: 8 },
  icBox: { width: 42, height: 42, borderRadius: 14, backgroundColor: COLORS.heroBg, alignItems: 'center', justifyContent: 'center' },
});
