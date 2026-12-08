import React, { useState } from 'react';
import { View, Text, TextInput, ScrollView, Pressable, StyleSheet } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ChevronLeft } from 'lucide-react-native';
import { COLORS } from '@/constants/theme';
import { useEchoStore } from '@/stores/useEchoStore';
import { Illustration } from '@/components/Illustration';
import { Card, Btn } from '@/components/UI';

export default function BatchFormScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id?: string }>();
  const { batches, saveBatch } = useEchoStore();
  const existing = id ? batches.find((b) => b.id === id) : undefined;

  const [name, setName] = useState(existing?.name || '');
  const [qty, setQty] = useState(existing?.q ? String(existing.q) : '');
  const [src, setSrc] = useState(existing?.src || '');
  const [notes, setNotes] = useState(existing?.notes || '');
  const [err, setErr] = useState('');

  const onSave = () => {
    if (!name.trim()) { setErr('Batch name is required'); return; }
    const saved = saveBatch({ id: existing?.id, name: name.trim(), q: qty ? Number(qty) : undefined, src: src.trim(), notes: notes.trim() });
    router.replace(`/batches/${saved.id}`);
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: COLORS.bg }}>
      <ScrollView contentContainerStyle={styles.body}>
        <View style={styles.hd}>
          <Pressable onPress={() => router.back()} style={styles.ib}><ChevronLeft size={20} color={COLORS.tx} /></Pressable>
          <Text style={styles.h1}>{existing ? 'Edit Batch' : 'Create Batch'}</Text>
        </View>
        <Card>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
            <Illustration name="crate" size={52} />
            <View><Text style={styles.mut}>Batch ID</Text><Text style={styles.h3}>{existing?.id || 'Auto-generated'}</Text></View>
          </View>
          <Text style={styles.lbl}>Batch Name *</Text>
          <TextInput value={name} onChangeText={(v) => { setName(v); setErr(''); }} placeholder="e.g. Morning Harvest A" style={styles.input} />
          {!!err && <Text style={{ color: COLORS.red, fontSize: 12, marginTop: 4 }}>{err}</Text>}
          <Text style={styles.lbl}>Expected Quantity (optional)</Text>
          <TextInput value={qty} onChangeText={setQty} keyboardType="number-pad" placeholder="e.g. 50" style={styles.input} />
          <Text style={styles.lbl}>Source or Supplier (optional)</Text>
          <TextInput value={src} onChangeText={setSrc} placeholder="e.g. Local Grower" style={styles.input} />
          <Text style={styles.lbl}>Notes (optional)</Text>
          <TextInput value={notes} onChangeText={setNotes} multiline placeholder="Optional notes" style={[styles.input, { height: 76, paddingTop: 10 }]} />
        </Card>
        <View style={{ flexDirection: 'row', gap: 10, marginTop: 18 }}>
          <Btn label="Cancel" variant="red" onPress={() => router.back()} style={{ flex: 1 }} />
          <Btn label={existing ? 'Save Changes' : 'Create Batch'} onPress={onSave} style={{ flex: 1.5 }} />
        </View>
      </ScrollView>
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
  lbl: { fontSize: 13, fontWeight: '700', color: COLORS.tx, marginTop: 14, marginBottom: 6 },
  input: { height: 48, borderRadius: 14, borderWidth: 1, borderColor: COLORS.bd, backgroundColor: COLORS.sf, paddingHorizontal: 14, color: COLORS.tx },
});
