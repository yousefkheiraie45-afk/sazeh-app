
import { DeleteButton } from '../../src/components/DeleteButton';
import React, { useState, useCallback, useMemo } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ScrollView, SafeAreaView, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { useFocusEffect } from '@react-navigation/native';
import { GlassCard, Modal, Input, Button, EmptyState, ScreenHeader } from '../../src/components';
import { darkColors } from '../../src/theme';
import { formatCurrency, formatJalaliDate, formatPhone } from '../../src/utils/format';
import { getDatabase } from '../../src/db/database';

import { getAllBudgetItems, createBudgetItem } from '../../src/db/repositories/budgetRepository';
import type { BudgetItem } from '../../src/db/schema';

export default function BudgetScreen() {
  const [items, setItems] = useState<BudgetItem[]>([]);
  const [modalVisible, setModalVisible] = useState(false);
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('');
  const [amount, setAmount] = useState('');

  const loadData = useCallback(async () => {
    try { setItems(await getAllBudgetItems()); } catch (e) { console.error(e); }
  }, []);

  useFocusEffect(useCallback(() => { loadData(); }, [loadData]));

  const handleSave = async () => {
    if (!title || !amount) return;
    try {
      await createBudgetItem({ projectId: 1, category: category, planned: parseFloat(amount), actual: 0, description: title });
      setModalVisible(false); setTitle(''); setCategory(''); setAmount(''); loadData();
    } catch (e) { Alert.alert('خطا', 'ثبت ناموفق'); }
  };

  const totalPlanned = useMemo(() => items.reduce((sum, i) => sum + (i.planned||0), 0), [items]);
  const totalActual = useMemo(() => items.reduce((sum, i) => sum + (i.actual||0), 0), [items]);

  return (
    <SafeAreaView style={styles.container}>
      <ScreenHeader title="بودجه" />
      <View style={styles.content}>
        <GlassCard style={{ marginBottom: 20, padding: 20 }}>
           <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
             <View style={{ alignItems: 'center' }}>
               <Text style={{ color: darkColors.textMuted, fontSize: 12 }}>کل</Text>
               <Text style={{ color: darkColors.text, fontWeight: 'bold' }}>{formatCurrency(totalPlanned)}</Text>
             </View>
             <View style={{ alignItems: 'center' }}>
               <Text style={{ color: darkColors.textMuted, fontSize: 12 }}>هزینه</Text>
               <Text style={{ color: '#F87171', fontWeight: 'bold' }}>{formatCurrency(totalActual)}</Text>
             </View>
             <View style={{ alignItems: 'center' }}>
               <Text style={{ color: darkColors.textMuted, fontSize: 12 }}>باقی‌مانده</Text>
               <Text style={{ color: darkColors.primary, fontWeight: 'bold' }}>{formatCurrency(totalPlanned - totalActual)}</Text>
             </View>
           </View>
        </GlassCard>
        {items.length === 0 ? (
          <EmptyState icon="cash-outline" title="هنوز ردیف بودجه‌ای نیست" subtitle="ردیف‌های بودجه پروژه را برای پیگیری هزینه‌ها اضافه کنید" />
        ) : (
          <ScrollView contentContainerStyle={{ paddingBottom: 120 }}>
            {items.map((item) => (
              <GlassCard key={item.id} style={styles.card}>
<DeleteButton table="budget_items" id={item.id} onDone={loadData} />
                <Text style={styles.cardTitle}>{item.description}</Text>
                <Text style={styles.cardSub}>{item.category}</Text>
                <Text style={styles.cardText}>{formatCurrency(item.planned)}</Text>
              </GlassCard>
            ))}
          </ScrollView>
        )}
      </View>
      <LinearGradient colors={[darkColors.primary, '#D4A03C']} style={styles.fab}>
        <TouchableOpacity style={styles.fabInner} onPress={() => setModalVisible(true)}>
          <Ionicons name="add" size={30} color="#000" />
        </TouchableOpacity>
      </LinearGradient>
      <Modal visible={modalVisible} onClose={() => setModalVisible(false)} title="بودجه جدید">
        <View style={{ padding: 4 }}>
          <Input label="عنوان هزینه" value={title} onChangeText={setTitle} />
          <Input label="دسته‌بندی" value={category} onChangeText={setCategory} />
          <Input label="مبلغ (تومان)" value={amount} onChangeText={setAmount} keyboardType="numeric" />
          <Button title="ذخیره" onPress={handleSave} style={{ marginTop: 20 }} />
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: darkColors.background },
  content: { flex: 1, paddingHorizontal: 20 },
  card: { marginBottom: 16, padding: 16 },
  cardTitle: { fontSize: 16, color: darkColors.text, fontWeight: 'bold' },
  cardSub: { fontSize: 14, color: darkColors.primary, marginBottom: 4 },
  cardText: { fontSize: 14, color: darkColors.textMuted },
  fab: { position: 'absolute', bottom: 30, right: 30, width: 60, height: 60, borderRadius: 30, justifyContent: 'center', alignItems: 'center', elevation: 8 },
  fabInner: { width: '100%', height: '100%', justifyContent: 'center', alignItems: 'center' },
});
