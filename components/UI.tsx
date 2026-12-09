import React, { useRef } from 'react';
import { View, Text, Pressable, Animated, StyleSheet, ActivityIndicator, Modal } from 'react-native';
import * as Haptics from 'expo-haptics';
import { LogOut } from 'lucide-react-native';
import Svg, { Circle } from 'react-native-svg';
import { COLORS, CLASSES, RipenessClass, classColor, useTheme } from '@/constants/theme';
import { Assessment } from '@/types';
import { Illustration } from './Illustration';

export function Card({ children, style }: { children: React.ReactNode; style?: any }) {
  const { C } = useTheme();
  return <View style={[styles.card, { backgroundColor: C.sf, borderColor: C.bd }, style]}>{children}</View>;
}

export function Btn({
  label, onPress, variant = 'primary', icon, style, disabled,
}: {
  label: string; onPress: () => void; variant?: 'primary' | 'secondary' | 'red' | 'accent' | 'outline';
  icon?: React.ReactNode; style?: any; disabled?: boolean;
}) {
  const { C } = useTheme();
  const scale = useRef(new Animated.Value(1)).current;
  const bg = variant === 'red' ? C.red : variant === 'secondary' ? C.sf2 : variant === 'accent' ? C.accent : variant === 'outline' ? 'transparent' : C.primary;
  const fg = variant === 'secondary' || variant === 'outline' ? C.tx : variant === 'accent' ? '#0A0A0A' : C.onPrimary;
  const bd = variant === 'outline' ? { borderWidth: 1, borderColor: C.bd } : null;
  return (
    <Animated.View style={[{ transform: [{ scale }] }, style]}>
      <Pressable
        onPressIn={() => Animated.spring(scale, { toValue: 0.96, useNativeDriver: true, speed: 40 }).start()}
        onPressOut={() => Animated.spring(scale, { toValue: 1, useNativeDriver: true, speed: 40 }).start()}
        onPress={() => {
          Haptics.impactAsync(variant === 'red' ? Haptics.ImpactFeedbackStyle.Medium : Haptics.ImpactFeedbackStyle.Light).catch(() => {});
          onPress();
        }}
        disabled={disabled}
        style={[styles.btn, { backgroundColor: bg, opacity: disabled ? 0.4 : 1 }, bd]}
      >
        {icon}
        <Text style={[styles.btnTxt, { color: fg }]}>{label}</Text>
      </Pressable>
    </Animated.View>
  );
}

export function Badge({ cls, label }: { cls?: RipenessClass; label?: string }) {
  const { C, isDark } = useTheme();
  if (!cls) return <View style={[styles.badge, { backgroundColor: C.sf2 }]}><Text style={[styles.badgeTxt, { color: C.tx2 }]}>{label}</Text></View>;
  const c = classColor(cls, isDark);
  return (
    <View style={[styles.badge, { backgroundColor: c.bg }]}>
      <View style={[styles.dot, { backgroundColor: c.main }]} />
      <Text style={[styles.badgeTxt, { color: c.text }]}>{label || cls}</Text>
    </View>
  );
}

export function StatPills({ recs }: { recs: Assessment[] }) {
  const { isDark } = useTheme();
  return (
    <View style={styles.g3}>
      {CLASSES.map((cls) => {
        const c = classColor(cls, isDark);
        const count = recs.filter((x) => x.cls === cls).length;
        return (
          <View key={cls} style={[styles.pill, { backgroundColor: c.bg, borderColor: c.main + '40' }]}>
            <Text style={[styles.pillNum, { color: c.text }]}>{count}</Text>
            <View style={styles.pillLbl}>
              <View style={[styles.dot, { backgroundColor: c.main, width: 6, height: 6 }]} />
              <Text style={[styles.badgeTxt, { color: c.text, fontSize: 11 }]}>{cls}</Text>
            </View>
          </View>
        );
      })}
    </View>
  );
}

export function DonutChart({ recs }: { recs: Assessment[] }) {
  const { C, isDark } = useTheme();
  const t = recs.length;
  if (!t) return null;
  let offset = 0;
  return (
    <View style={{ width: 104, height: 104, alignItems: 'center', justifyContent: 'center' }}>
      <Svg width={104} height={104} viewBox="0 0 100 100" style={{ transform: [{ rotate: '-90deg' }] }}>
        {CLASSES.map((cls) => {
          const len = (recs.filter((x) => x.cls === cls).length / t) * 251.3;
          const el = (
            <Circle
              key={cls} cx={50} cy={50} r={40} fill="none"
              stroke={classColor(cls, isDark).main} strokeWidth={13}
              strokeDasharray={`${len} ${251.3 - len}`}
              strokeDashoffset={-offset}
            />
          );
          offset += len;
          return el;
        })}
      </Svg>
      <Text style={{ position: 'absolute', fontSize: 20, fontWeight: '800', color: C.tx }}>{t}</Text>
    </View>
  );
}

export function RpiCheckModal({
  visible, checking, host, onCancel, onRetry, onSettings,
}: {
  visible: boolean; checking: boolean; host: string;
  onCancel: () => void; onRetry: () => void; onSettings: () => void;
}) {
  const { C } = useTheme();
  return (
    <Modal visible={visible} transparent animationType="fade">
      <View style={styles.modalBg}>
        <View style={[styles.modalCard, { backgroundColor: C.sf, borderWidth: 1, borderColor: C.bd }]}>
          {checking ? (
            <View style={{ alignItems: 'center', paddingVertical: 14, gap: 10 }}>
              <ActivityIndicator size="large" color={C.signal} />
              <Text style={[styles.h3, { color: C.tx }]}>Checking RPi 4 Wi-Fi…</Text>
              <Text style={[styles.mut, { color: C.tx2 }]}>Connecting to {host}</Text>
            </View>
          ) : (
            <View style={{ alignItems: 'center', gap: 10 }}>
              <Illustration name="warn" size={96} />
              <Text style={[styles.h3, { color: C.tx }]}>RPi 4 Not Connected</Text>
              <Text style={[styles.mut, { color: C.tx2, textAlign: 'center' }]}>
                Connect to the Raspberry Pi 4 local Wi-Fi ({host}) before adding a durian.
              </Text>
              <Btn label="RPi 4 Wi-Fi Settings" onPress={onSettings} style={{ width: '100%', marginTop: 8 }} />
              <View style={{ flexDirection: 'row', gap: 10, width: '100%' }}>
                <Btn label="Cancel" variant="red" onPress={onCancel} style={{ flex: 1 }} />
                <Btn label="Retry" variant="secondary" onPress={onRetry} style={{ flex: 1 }} />
              </View>
            </View>
          )}
        </View>
      </View>
    </Modal>
  );
}

export function LogoutModal({
  visible, onCancel, onConfirm,
}: {
  visible: boolean; onCancel: () => void; onConfirm: () => void;
}) {
  const { C } = useTheme();
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onCancel}>
      <Pressable style={styles.modalBg} onPress={onCancel}>
        <Pressable
          style={[styles.modalCard, { backgroundColor: C.sf, borderWidth: 1, borderColor: C.bd }]}
          onPress={(e) => e.stopPropagation()}
        >
          <View style={{ alignItems: 'center', gap: 10 }}>
            <View style={[styles.logoutIconWrap, { backgroundColor: C.red + '1A' }]}>
              <LogOut size={26} color={C.red} />
            </View>
            <Text style={[styles.h3, { color: C.tx, textAlign: 'center' }]}>Log out of ECHORIPEN?</Text>
            <Text style={[styles.mut, { color: C.tx2, textAlign: 'center' }]}>
              You will return to the splash screen and onboarding intro.
            </Text>
            <View style={{ flexDirection: 'row', gap: 10, width: '100%', marginTop: 8 }}>
              <Btn label="Cancel" variant="secondary" onPress={onCancel} style={{ flex: 1 }} />
              <Btn label="Log Out" variant="red" onPress={onConfirm} style={{ flex: 1 }} />
            </View>
          </View>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: COLORS.sf, borderWidth: 1, borderColor: COLORS.bd, borderRadius: 22, padding: 16, marginTop: 12 },
  btn: { minHeight: 48, borderRadius: 16, paddingHorizontal: 18, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
  btnTxt: { fontSize: 14, fontWeight: '700' },
  badge: { flexDirection: 'row', alignItems: 'center', gap: 6, borderRadius: 99, paddingHorizontal: 10, paddingVertical: 3, alignSelf: 'flex-start' },
  badgeTxt: { fontSize: 11, fontWeight: '700' },
  dot: { width: 7, height: 7, borderRadius: 99 },
  g3: { flexDirection: 'row', gap: 8, marginTop: 14 },
  pill: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', borderRadius: 14, borderWidth: 1, paddingHorizontal: 10, paddingVertical: 8 },
  pillNum: { fontSize: 18, fontWeight: '800' },
  pillLbl: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  modalBg: { flex: 1, backgroundColor: 'rgba(0,0,0,0.55)', justifyContent: 'center', alignItems: 'center', padding: 20 },
  modalCard: { width: '100%', maxWidth: 360, backgroundColor: COLORS.sf, borderRadius: 24, padding: 22 },
  logoutIconWrap: { width: 56, height: 56, borderRadius: 28, alignItems: 'center', justifyContent: 'center', marginBottom: 4 },
  h3: { fontSize: 16, fontWeight: '700', color: COLORS.tx },
  mut: { fontSize: 13, color: COLORS.tx2, fontWeight: '500' },
});
