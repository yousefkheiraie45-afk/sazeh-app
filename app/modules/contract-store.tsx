import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, SafeAreaView, TouchableOpacity, Alert, Linking } from 'react-native';
import * as Print from 'expo-print';
import { GlassCard, ScreenHeader } from '../../src/components';
import { KheiraeiLogo } from '../../src/components/KheiraeiLogo';
import { darkColors, radius, spacing } from '../../src/theme';
import { formatCurrency } from '../../src/utils/format';
import { CATALOG } from '../../src/data/contractCatalog';
import { startPayment, fetchPaidContract } from '../../src/services/api';
import { loadRefs, saveRef } from '../../src/services/purchases';

export default function ContractStoreScreen() {
  const [refs, setRefs] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState('');

  useEffect(() => { loadRefs().then(setRefs); }, []);

  const buy = async (id: string) => {
    setBusy(id);
    try {
      const old = refs[id];
      if (old) {
        try { await Print.printAsync({ html: await fetchPaidContract(old) }); return; }
        catch (e: any) { if (e.message !== 'HTTP 402') throw e; } // not paid yet: start a new payment
      }
      const { ref, payUrl } = await startPayment(id);
      await saveRef(id, ref);
      setRefs(r => ({ ...r, [id]: ref }));
      await Linking.openURL(payUrl);
    } catch (e: any) {
      Alert.alert('خطا', e.message === 'NOT_CONFIGURED' ? 'آدرس سرور پرداخت هنوز تنظیم نشده است.' : 'اتصال به سرور پرداخت برقرار نشد.');
    } finally { setBusy(''); }
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScreenHeader title="فروشگاه قراردادها" showBack />
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.logo}><KheiraeiLogo size={80} /></View>
        <Text style={styles.note}>پس از پرداخت، با زدن «دریافت قرارداد» فایل را به‌صورت PDF ذخیره کنید.</Text>
        {CATALOG.map(c => (
          <GlassCard key={c.id} style={styles.card}>
            <Text style={styles.title}>{c.title}</Text>
            <Text style={styles.muted}>{c.desc}</Text>
            {c.available ? (
              <>
                <Text style={styles.price}>{formatCurrency(c.price)}</Text>
                <TouchableOpacity style={styles.btn} disabled={busy === c.id} onPress={() => buy(c.id)}>
                  <Text style={styles.btnText}>{busy === c.id ? 'لطفاً صبر کنید…' : refs[c.id] ? 'دریافت قرارداد' : 'خرید و پرداخت'}</Text>
                </TouchableOpacity>
              </>
            ) : <Text style={styles.soon}>به‌زودی</Text>}
          </GlassCard>
        ))}
        <Text style={styles.note}>نمونه‌ها عمومی هستند؛ پیش از امضا، با وکیل یا مشاور حقوقی بررسی شوند.</Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: darkColors.background },
  content: { padding: spacing.lg, paddingBottom: 80, gap: spacing.md },
  logo: { alignItems: 'center' },
  card: { padding: spacing.lg, gap: spacing.sm },
  title: { color: darkColors.text, fontWeight: '700', fontSize: 16, textAlign: 'right' },
  muted: { color: darkColors.textSecondary, fontSize: 13, textAlign: 'right' },
  price: { color: darkColors.primary, fontWeight: '700', textAlign: 'right' },
  btn: { backgroundColor: darkColors.primary, borderRadius: radius.md, padding: spacing.md, alignItems: 'center' },
  btnText: { color: '#0B0F14', fontWeight: '700' },
  soon: { color: darkColors.textMuted, textAlign: 'right' },
  note: { color: darkColors.textMuted, fontSize: 12, textAlign: 'center' },
});
