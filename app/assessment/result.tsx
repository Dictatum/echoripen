import React, { useState } from 'react';
import { View, ScrollView, Modal, StyleSheet } from 'react-native';
import { Text } from '@/components/Typography';
import { Redirect, useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Check } from 'lucide-react-native';
import { COLORS, CLASSES, LOCAL_TERM, RECOMMENDATION, classColor, useTheme } from '@/constants/theme';
import { useEchoStore } from '@/stores/useEchoStore';
import { Illustration } from '@/components/Illustration';
import { Card, Btn } from '@/components/UI';

export default function ResultScreen() {
  const router = useRouter();
  const { draft, saveAssessment, setDraft } = useEchoStore();
  const { C, isDark } = useTheme();
  const [discardOpen, setDiscardOpen] = useState(false);
  if (!draft) return <Redirect href="/" />;
  if (!draft.cls) return <Redirect href="/assessment/recording" />;
  const c = classColor(draft.cls, isDark);

  const onSave = () => {
    const ts = Date.now();
    saveAssessment({
      id: draft.id!, ts, cls: draft.cls!, conf: draft.conf!, sc: draft.sc!,
      b: draft.b || '', dur: draft.dur || 4800, proc: draft.proc || 1950, att: draft.att || 1, sim: draft.sim,
    });
    router.replace(`/assessment/success?id=${draft.id}&ts=${ts}&cls=${draft.cls}`);
  };

  const discard = () => {
    setDiscardOpen(false);
    setDraft(null);
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: C.bg }}>
      <ScrollView contentContainerStyle={styles.body}>
        <Text style={[styles.h1, { color: C.tx }]}>Assessment Result</Text>
        <Card style={{ backgroundColor: c.bg, borderColor: 'transparent', alignItems: 'center', paddingVertical: 22 }}>
          <Illustration name={draft.cls.toLowerCase() as any} size={150} />
          <Text style={[styles.res, { color: c.text }]}>{draft.cls}</Text>
          <Text style={{ color: c.text, fontWeight: '700', opacity: 0.8 }}>{LOCAL_TERM[draft.cls]} · {draft.conf}% confidence</Text>
        </Card>

        <Card>
          <Text style={[styles.h3, { color: C.tx }]}>Classification scores</Text>
          {CLASSES.map((k) => (
            <View key={k} style={styles.scRow}>
              <Text style={[styles.scLbl, { color: C.tx }]}>{k}</Text>
              <View style={[styles.track, { backgroundColor: C.sf2 }]}><View style={[styles.fill, { width: `${draft.sc![k]}%`, backgroundColor: classColor(k, isDark).main }]} /></View>
              <Text style={[styles.scVal, { color: C.tx }]}>{draft.sc![k]}%</Text>
            </View>
          ))}
        </Card>

        <Card style={{ backgroundColor: c.bg, borderColor: 'transparent' }}>
          <Text style={[styles.h3, { color: c.text }]}>Recommendation</Text>
          <Text style={{ color: c.text, marginTop: 4 }}>{RECOMMENDATION[draft.cls]}</Text>
        </Card>

        <View style={{ gap: 10, marginTop: 18 }}>
          <Btn label="Reassess" variant="secondary" onPress={() => setDraft({ id: draft.id, b: draft.b, att: (draft.att || 1) + 1 })} />
          <Btn label="Discard Result" variant="red" onPress={() => setDiscardOpen(true)} />
          <Btn label="Save Result" icon={<Check size={18} color="#fff" />} onPress={onSave} />
        </View>
      </ScrollView>
      <Modal visible={discardOpen} transparent animationType="fade" onRequestClose={() => setDiscardOpen(false)}>
        <View style={styles.backdrop}>
          <Card style={{ width: '100%', maxWidth: 360, gap: 12 }}>
            <Text accessibilityRole="header" style={[styles.h3, { color: C.tx }]}>Discard this assessment?</Text>
            <Text style={{ color: C.tx2 }}>This will clear your unsaved result.</Text>
            <Btn label="Keep Result" variant="secondary" onPress={() => setDiscardOpen(false)} />
            <Btn label="Discard" variant="red" onPress={discard} />
          </Card>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24, backgroundColor: 'rgba(0,0,0,0.55)' },
  body: { padding: 20, paddingBottom: 40 },
  h1: { fontSize: 24, fontWeight: '800', color: COLORS.tx },
  h3: { fontSize: 15, fontWeight: '700', color: COLORS.tx },
  res: { fontSize: 38, fontWeight: '800', marginTop: 6 },
  scRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 10 },
  scLbl: { width: 70, fontSize: 13, fontWeight: '700', color: COLORS.tx },
  track: { flex: 1, height: 9, borderRadius: 99, backgroundColor: COLORS.sf2, overflow: 'hidden' },
  fill: { height: '100%', borderRadius: 99 },
  scVal: { width: 38, textAlign: 'right', fontSize: 13, fontWeight: '700', color: COLORS.tx },
});
