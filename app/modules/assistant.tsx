import React, { useState, useCallback, useRef } from 'react';
import { View, Text, StyleSheet, ScrollView, SafeAreaView, KeyboardAvoidingView, Platform, Alert } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { Input, Button, ScreenHeader } from '../../src/components';
import { darkColors, radius, spacing } from '../../src/theme';
import { formatCurrency, toPersianNum } from '../../src/utils/format';
import { getAllMessages, addMessage } from '../../src/db/repositories/assistantRepository';
import { getAllBudgetItems } from '../../src/db/repositories/budgetRepository';
import { getAllIncidents } from '../../src/db/repositories/hseRepository';
import type { AssistantMessage } from '../../src/db/schema';

// Rule-based replies from local data
async function buildReply(question: string): Promise<string> {
  if (question.includes('بودجه')) {
    const items = await getAllBudgetItems();
    const planned = items.reduce((s, i) => s + i.planned, 0);
    const actual = items.reduce((s, i) => s + i.actual, 0);
    return `بودجه‌ی مصوب: ${formatCurrency(planned)}\nهزینه‌شده: ${formatCurrency(actual)}`;
  }
  if (question.includes('حوادث')) {
    const incidents = await getAllIncidents();
    return `تعداد حوادث HSE ثبت‌شده: ${toPersianNum(incidents.length)}`;
  }
  return 'پیام شما دریافت شد.';
}

export default function AssistantScreen() {
  const [messages, setMessages] = useState<AssistantMessage[]>([]);
  const [text, setText] = useState('');
  const scroll = useRef<ScrollView>(null);

  const load = useCallback(async () => {
    try { setMessages(await getAllMessages()); } catch (e) { console.error(e); }
  }, []);

  useFocusEffect(useCallback(() => { load(); }, [load]));

  const send = async () => {
    const content = text.trim();
    if (!content) return;
    try {
      setText('');
      await addMessage({ role: 'user', content, timestamp: new Date().toISOString() });
      await addMessage({ role: 'assistant', content: await buildReply(content), timestamp: new Date().toISOString() });
      await load();
    } catch (e) { Alert.alert('خطا', 'ارسال ناموفق'); }
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScreenHeader title="دستیار" showBack />
      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <Text style={styles.badge}>دستیار ساده</Text>
        <ScrollView ref={scroll} contentContainerStyle={styles.content} onContentSizeChange={() => scroll.current?.scrollToEnd()}>
          {messages.map(m => (
            <View key={m.id} style={[styles.bubble, m.role === 'user' && styles.mine]}>
              <Text style={styles.muted}>{m.role === 'user' ? 'شما' : 'دستیار'}</Text>
              <Text style={styles.text}>{m.content}</Text>
            </View>
          ))}
        </ScrollView>
        <View style={styles.bar}>
          <Input value={text} onChangeText={setText} placeholder="درباره‌ی بودجه یا حوادث بپرسید" onSubmitEditing={send} />
          <Button title="ارسال" onPress={send} />
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: darkColors.background },
  flex: { flex: 1 },
  content: { padding: spacing.lg, gap: spacing.sm },
  bar: { padding: spacing.lg },
  badge: { alignSelf: 'center', color: darkColors.primary, fontSize: 12 },
  bubble: { alignSelf: 'flex-start', maxWidth: '85%', padding: spacing.md, borderRadius: radius.lg, backgroundColor: darkColors.surface },
  mine: { alignSelf: 'flex-end', backgroundColor: darkColors.surfaceAlt },
  muted: { color: darkColors.textSecondary, fontSize: 11 },
  text: { color: darkColors.text, textAlign: 'right' },
});
