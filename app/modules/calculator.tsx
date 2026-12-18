import React, { useState } from 'react';
import { View, Text, TextInput, StyleSheet, ScrollView, SafeAreaView, TouchableOpacity } from 'react-native';
import { GlassCard, ScreenHeader } from '../../src/components';
import { darkColors, radius, spacing } from '../../src/theme';
import { toLatinDigits } from '../../src/services/auth';

const DIAMETERS = [8, 10, 12, 14, 16, 18, 20, 25];
const num = (s: string) => parseFloat(s.replace(/[^\d.]/g, '')) || 0;
const fa = (n: number, d = 1) => n.toLocaleString('fa-IR', { maximumFractionDigits: d });

export default function CalculatorScreen() {
  const [len, setLen] = useState(''); const [wid, setWid] = useState(''); const [thk, setThk] = useState('');
  const [dia, setDia] = useState(12); const [cnt, setCnt] = useState(''); const [bl, setBl] = useState('12');
  const field = (label: string, v: string, set: (s: string) => void) => (
    <View style={styles.row}><Text style={styles.label}>{label}</Text>
      <TextInput style={styles.input} value={v} onChangeText={t => set(toLatinDigits(t))} keyboardType="decimal-pad" maxLength={8} accessibilityLabel={label} /></View>
  );
  const vol = num(len) * num(wid) * (num(thk) / 100);
  const kg = 0.00617 * dia * dia * num(bl) * num(cnt); // kg/m = 0.00617 d²
  return (
    <SafeAreaView style={styles.container}>
      <ScreenHeader title="ماشین‌حساب مصالح" showBack />
      <ScrollView contentContainerStyle={styles.content}>
        <GlassCard style={styles.card}>
          <Text style={styles.h}>حجم بتن</Text>
          {field('طول (متر)', len, setLen)}{field('عرض (متر)', wid, setWid)}{field('ضخامت (سانتی‌متر)', thk, setThk)}
          <Text style={styles.res}>{fa(vol, 2)} مترمکعب</Text>
          <Text style={styles.muted}>با ۵٪ پرتی: {fa(vol * 1.05, 2)} مترمکعب</Text>
        </GlassCard>
        <GlassCard style={styles.card}>
          <Text style={styles.h}>وزن میلگرد</Text>
          <View style={styles.chips}>{DIAMETERS.map(d => (
            <TouchableOpacity key={d} onPress={() => setDia(d)} style={[styles.chip, dia === d && styles.chipOn]}><Text style={[styles.chipText, dia === d && { color: '#0B0F14' }]}>{fa(d, 0)}</Text></TouchableOpacity>
          ))}</View>
          {field('تعداد شاخه', cnt, setCnt)}{field('طول هر شاخه (متر)', bl, setBl)}
          <Text style={styles.res}>{fa(kg, 1)} کیلوگرم</Text>
          <Text style={styles.muted}>{fa(kg / 1000, 3)} تن • وزن هر متر ≈ {fa(0.00617 * dia * dia, 3)} کیلوگرم</Text>
        </GlassCard>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: darkColors.background },
  content: { padding: spacing.lg, gap: spacing.md, paddingBottom: 80 },
  card: { padding: spacing.lg, gap: spacing.sm },
  h: { color: darkColors.primary, fontWeight: '700', fontSize: 16, textAlign: 'right' },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing.md },
  label: { color: darkColors.text, flex: 1, textAlign: 'right' },
  input: { width: 110, backgroundColor: darkColors.surface, borderColor: darkColors.cardBorder, borderWidth: 1, borderRadius: radius.md, color: darkColors.text, padding: spacing.sm, textAlign: 'center' },
  res: { color: darkColors.text, fontSize: 22, fontWeight: '700', textAlign: 'right' },
  muted: { color: darkColors.textSecondary, fontSize: 12, textAlign: 'right' },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  chip: { paddingHorizontal: spacing.md, paddingVertical: spacing.sm, borderRadius: radius.md, borderWidth: 1, borderColor: darkColors.cardBorder },
  chipOn: { backgroundColor: darkColors.primary },
  chipText: { color: darkColors.text },
});
