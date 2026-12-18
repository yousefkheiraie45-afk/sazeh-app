import React, { useEffect, useRef, useState } from 'react';
import { View, Text, TextInput, StyleSheet, TouchableOpacity, Alert, SafeAreaView, KeyboardAvoidingView, Platform } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { KheiraeiLogo } from '../src/components/KheiraeiLogo';
import { darkColors, radius, spacing } from '../src/theme';
import { requestOtp, verifyOtp, normalizePhone, toLatinDigits } from '../src/services/auth';
import { clearSession } from '../src/services/session';

export default function LoginScreen() {
  const { logout } = useLocalSearchParams<{ logout?: string }>();
  const [name, setName] = useState('');
  const [phoneRaw, setPhoneRaw] = useState('');
  const [step, setStep] = useState<1 | 2>(1);
  const [code, setCode] = useState('');
  const [busy, setBusy] = useState(false);
  const [left, setLeft] = useState(0);
  const codeRef = useRef<TextInput>(null);
  const phone = normalizePhone(phoneRaw);

  useEffect(() => { if (logout) clearSession(); }, [logout]);
  useEffect(() => {
    if (left <= 0) return;
    const t = setTimeout(() => setLeft(left - 1), 1000);
    return () => clearTimeout(t);
  }, [left]);

  const fail = (e: any) => Alert.alert('خطا', e.message === 'NOT_CONFIGURED' ? 'آدرس سرور هنوز تنظیم نشده است.' : e.message === 'HTTP 429' ? 'لطفاً کمی صبر کنید و دوباره تلاش کنید.' : 'عملیات ناموفق بود. اتصال را بررسی کنید.');

  const send = async () => {
    if (name.trim().length < 2 || !phone) { Alert.alert('خطا', 'نام و شماره‌ی همراه معتبر (مثل ۰۹۱۲۱۲۳۴۵۶۷) وارد کنید.'); return; }
    setBusy(true);
    try { await requestOtp(name.trim(), phone); setStep(2); setCode(''); setLeft(60); setTimeout(() => codeRef.current?.focus(), 300); }
    catch (e) { fail(e); } finally { setBusy(false); }
  };

  const onCode = async (txt: string) => {
    const c = toLatinDigits(txt).slice(0, 5);
    setCode(c);
    if (c.length < 5 || busy) return; // auto-submit on the 5th digit
    setBusy(true);
    try { await verifyOtp(phone, c); router.replace('/'); }
    catch (e: any) { setCode(''); Alert.alert('خطا', e.message === 'HTTP 401' ? 'کد اشتباه یا منقضی شده است.' : 'تأیید ناموفق بود.'); }
    finally { setBusy(false); }
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView style={styles.box} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <KheiraeiLogo size={96} />
        <Text style={styles.title}>ورود به سازه</Text>
        {step === 1 ? (
          <>
            <TextInput style={styles.input} placeholder="نام و نام خانوادگی" placeholderTextColor={darkColors.textMuted} value={name} onChangeText={setName} maxLength={40} accessibilityLabel="نام" />
            <TextInput style={styles.input} placeholder="شماره‌ی همراه (۰۹۱۲…)" placeholderTextColor={darkColors.textMuted} value={phoneRaw} onChangeText={setPhoneRaw} keyboardType="phone-pad" maxLength={16} accessibilityLabel="شماره همراه" />
            <TouchableOpacity style={styles.btn} onPress={send} disabled={busy}><Text style={styles.btnText}>{busy ? 'در حال ارسال…' : 'دریافت کد تأیید'}</Text></TouchableOpacity>
          </>
        ) : (
          <>
            <Text style={styles.muted}>کد ۵ رقمی ارسال‌شده به {phone} را وارد کنید</Text>
            <View style={styles.boxes}>
              {[0, 1, 2, 3, 4].map(i => (
                <View key={i} style={[styles.cell, i === code.length && styles.cellOn]}><Text style={styles.digit}>{code[i] || ''}</Text></View>
              ))}
              <TextInput ref={codeRef} value={code} onChangeText={onCode} keyboardType="number-pad" maxLength={5} style={styles.hidden}
                textContentType="oneTimeCode" autoComplete="sms-otp" autoFocus accessibilityLabel="کد تأیید" />
            </View>
            <TouchableOpacity disabled={left > 0 || busy} onPress={send}><Text style={[styles.link, left > 0 && { opacity: 0.5 }]}>{left > 0 ? `ارسال مجدد تا ${left} ثانیه دیگر` : 'ارسال مجدد کد'}</Text></TouchableOpacity>
            <TouchableOpacity onPress={() => setStep(1)}><Text style={styles.muted}>ویرایش شماره</Text></TouchableOpacity>
          </>
        )}
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: darkColors.background },
  box: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: spacing.xl, gap: spacing.md },
  title: { color: darkColors.text, fontSize: 22, fontWeight: '700', marginBottom: spacing.sm },
  input: { width: '100%', backgroundColor: darkColors.surface, borderColor: darkColors.cardBorder, borderWidth: 1, borderRadius: radius.md, color: darkColors.text, padding: spacing.md, textAlign: 'right' },
  btn: { width: '100%', backgroundColor: darkColors.primary, borderRadius: radius.md, padding: spacing.md, alignItems: 'center' },
  btnText: { color: '#0B0F14', fontWeight: '700' },
  muted: { color: darkColors.textSecondary, textAlign: 'center' },
  link: { color: darkColors.primary },
  boxes: { flexDirection: 'row', gap: spacing.sm, direction: 'ltr' },
  cell: { width: 48, height: 56, borderRadius: radius.md, borderWidth: 1, borderColor: darkColors.cardBorder, backgroundColor: darkColors.surface, alignItems: 'center', justifyContent: 'center' },
  cellOn: { borderColor: darkColors.primary },
  digit: { color: darkColors.text, fontSize: 24, fontWeight: '700' },
  hidden: { position: 'absolute', width: '100%', height: '100%', opacity: 0 },
});
