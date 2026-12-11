import React, { useEffect, useRef, useState } from 'react';
import { View, Animated, StyleSheet } from 'react-native';
import { Text } from '@/components/Typography';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { useFonts, PlusJakartaSans_400Regular, PlusJakartaSans_500Medium, PlusJakartaSans_600SemiBold, PlusJakartaSans_700Bold, PlusJakartaSans_800ExtraBold } from '@expo-google-fonts/plus-jakarta-sans';
import { useEchoStore } from '@/stores/useEchoStore';
import { COLORS, useTheme } from '@/constants/theme';
import { checkRpiHealth, discoverRpi } from '@/services/rpi';
import { Illustration, IllustrationName } from '@/components/Illustration';
import { Btn } from '@/components/UI';
import { useScreenAnimation } from '@/components/useScreenAnimation';

const OB: [IllustrationName, string, string][] = [
  ['aco', 'Listen to the tap', 'Tap a durian in the chamber and let ECHORIPEN hear its ripeness through sound.'],
  ['rec', 'Record via RPi 4 Wi-Fi', 'Connect to the RPi 4 hotspot to monitor the box mic in real time.'],
  ['ok', 'Know when it is ripe', 'See Unripe, Ripe or Overripe, then save it to history and batches.'],
];

export default function RootLayout() {
  const animation = useScreenAnimation();
  const { hydrated, hydrate, cfg, setCfg } = useEchoStore();
  const { C, isDark } = useTheme();
  const [step, setStep] = useState<'splash' | number | 'done'>('splash');
  const bar = useRef(new Animated.Value(0)).current;
  const [fontsLoaded] = useFonts({
    PlusJakartaSans_400Regular, PlusJakartaSans_500Medium, PlusJakartaSans_600SemiBold,
    PlusJakartaSans_700Bold, PlusJakartaSans_800ExtraBold,
  });

  useEffect(() => { hydrate(); }, []);
  useEffect(() => {
    if (!hydrated) return;
    let mounted = true;
    const poll = async () => {
      const { cfg: cur, setHealth, rememberHost } = useEchoStore.getState();
      const res = await checkRpiHealth(cur.rpiHost, 2000);
      if (!mounted) return;
      if (res.ok && res.data) {
        setHealth(res.data, null);
        return;
      }
      const found = await discoverRpi(cur.savedHosts);
      if (!mounted) return;
      if (found) {
        rememberHost(found.host);
        setHealth(found.health, null);
      } else {
        setHealth(null, res.error || 'Raspberry Pi 4 unreachable');
      }
    };
    poll();
    const iv = setInterval(poll, 10000);
    return () => { mounted = false; clearInterval(iv); };
  }, [hydrated]);
  useEffect(() => {
    if (!hydrated || !fontsLoaded) return;
    if (!cfg.onboarded && step === 'done') setStep('splash');
    if (step === 'splash') {
      bar.setValue(0);
      Animated.timing(bar, { toValue: 1, duration: 1400, useNativeDriver: false }).start();
      const t = setTimeout(() => setStep(cfg.onboarded ? 'done' : 0), 1500);
      return () => clearTimeout(t);
    }
  }, [hydrated, fontsLoaded, cfg.onboarded, step]);

  if (!fontsLoaded || !hydrated) return null;

  const finish = () => { setCfg({ onboarded: true }); setStep('done'); };
  const barW = bar.interpolate({ inputRange: [0, 1], outputRange: ['0%', '100%'] });

  return (
    <SafeAreaProvider>
      <StatusBar style={step === 'done' && !isDark ? 'dark' : 'light'} />
      <Stack screenOptions={{ headerShown: false, animation, contentStyle: { backgroundColor: C.bg } }} />
      {step !== 'done' && (
        <View style={[StyleSheet.absoluteFill, styles.intro]}>
          {step === 'splash' ? (
            <>
              <View style={styles.center}>
                <View style={styles.logoWrap}><Illustration name="logo" size={116} /></View>
                <Text style={styles.brand}>ECHORIPEN</Text>
                <Text style={styles.sub}>Acoustic durian ripeness assessment</Text>
              </View>
              <View style={{ alignItems: 'center' }}>
                <View style={styles.ld}><Animated.View style={[styles.ldFill, { width: barW }]} /></View>
              </View>
            </>
          ) : (
            <>
              <View style={styles.center}>
                <View style={styles.disc}><Illustration name={OB[step][0]} size={156} /></View>
                <Text style={styles.obTitle}>{OB[step][1]}</Text>
                <Text style={styles.sub}>{OB[step][2]}</Text>
              </View>
              <View style={{ width: '100%', gap: 16 }}>
                <View style={styles.dots}>
                  {OB.map((_, i) => <View key={i} style={[styles.dot, i === step && styles.dotOn]} />)}
                </View>
                <View style={{ flexDirection: 'row', gap: 10 }}>
                  <Btn label="Skip" onPress={finish} style={{ flex: 1, backgroundColor: '#1A1D1A' }} />
                  <Btn label={step < 2 ? 'Next' : 'Get started'} variant="accent" onPress={() => (step < 2 ? setStep(step + 1) : finish())} style={{ flex: 2 }} />
                </View>
              </View>
            </>
          )}
        </View>
      )}
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  intro: { flex: 1, backgroundColor: '#090A09', padding: 24, justifyContent: 'space-between', paddingVertical: 56 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12 },
  logoWrap: { width: 140, height: 140, borderRadius: 70, backgroundColor: '#141614', borderWidth: 1, borderColor: '#242824', alignItems: 'center', justifyContent: 'center' },
  brand: { color: '#fff', fontSize: 32, fontWeight: '800', letterSpacing: 1 },
  obTitle: { color: '#fff', fontSize: 26, fontWeight: '800', marginTop: 8, textAlign: 'center' },
  sub: { color: '#A3A8A3', fontSize: 14, textAlign: 'center', maxWidth: 290 },
  disc: { width: 230, height: 230, borderRadius: 115, backgroundColor: '#141614', borderWidth: 1, borderColor: '#242824', alignItems: 'center', justifyContent: 'center' },
  dots: { flexDirection: 'row', justifyContent: 'center', gap: 6 },
  dot: { width: 8, height: 8, borderRadius: 9, backgroundColor: '#333833' },
  dotOn: { width: 26, backgroundColor: COLORS.accent },
  ld: { width: 130, height: 4, borderRadius: 4, backgroundColor: '#222522', overflow: 'hidden' },
  ldFill: { height: '100%', backgroundColor: COLORS.accent },
});
