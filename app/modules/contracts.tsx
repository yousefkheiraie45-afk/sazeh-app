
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

import { getAllContracts, createContract } from '../../src/db/repositories/contractRepository';
import type { Contract } from '../../src/db/schema';

export default function ContractsScreen() {
  const [contracts, setContracts] = useState<Contract[]>([]);
  const [modalVisible, setModalVisible] = useState(false);
  const [title, setTitle] = useState('');
  const [contractor, setContractor] = useState('');
  const [amount, setAmount] = useState('');

  const loadData = useCallback(async () => {
    try { setContracts(await getAllContracts()); } catch (e) { console.error(e); }
  }, []);

  useFocusEffect(useCallback(() => { loadData(); }, [loadData]));

  const handleSave = async () => {
    if (!title || !amount) return;
    try {
      await createContract({ projectId: 1, title: title, contractorName: contractor, amount: parseFloat(amount), startDate: new Date().toISOString(), endDate: new Date().toISOString(), status: 'active', description: '' });
      setModalVisible(false); setTitle(''); setContractor(''); setAmount(''); loadData();
    } catch (e) { Alert.alert('خطا', 'ثبت ناموفق'); }
  };

  const getStatusBadge = (status: string) => {
    if (status === 'active') return { label: 'جاری', color: '#3DD68C' };
    if (status === 'cancelled') return { label: 'فسخ‌شده', color: '#F87171' };
    return { label: 'پایان‌یافته', color: darkColors.primary };
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScreenHeader title="قراردادها" />
      <View style={styles.content}>
        {contracts.length === 0 ? (
          <EmptyState icon="document-outline" title="قراردادی ثبت نشده است" subtitle="قراردادهای خود را برای مدیریت بهتر ثبت کنید" />
        ) : (
          <ScrollView contentContainerStyle={{ paddingBottom: 120 }}>
            {contracts.map((c) => {
              const badge = getStatusBadge(c.status);
              return (
                <GlassCard key={c.id} style={styles.card}>
<DeleteButton table="contracts" id={c.id} onDone={loadData} />
                  <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                    <Text style={styles.cardTitle}>{c.title}</Text>
                    <View style={{ backgroundColor: badge.color+'20', padding: 4, borderRadius: 8 }}>
                       <Text style={{ color: badge.color, fontSize: 12 }}>{badge.label}</Text>
                    </View>
                  </View>
                  <Text style={styles.cardSub}>{c.contractorName}</Text>
                  <Text style={styles.cardText}>{formatCurrency(c.amount)}</Text>
                </GlassCard>
              );
            })}
          </ScrollView>
        )}
      </View>
      <LinearGradient colors={[darkColors.primary, '#D4A03C']} style={styles.fab}>
        <TouchableOpacity style={styles.fabInner} onPress={() => setModalVisible(true)}>
          <Ionicons name="add" size={30} color="#000" />
        </TouchableOpacity>
      </LinearGradient>
      <Modal visible={modalVisible} onClose={() => setModalVisible(false)} title="قرارداد جدید">
        <View style={{ padding: 4 }}>
          <Input label="عنوان قرارداد" value={title} onChangeText={setTitle} />
          <Input label="طرف قرارداد" value={contractor} onChangeText={setContractor} />
          <Input label="مبلغ (تومان)" value={amount} onChangeText={setAmount} keyboardType="numeric" />
          <Button title="ذخیره قرارداد" onPress={handleSave} style={{ marginTop: 20 }} />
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
  cardSub: { fontSize: 14, color: darkColors.textMuted, marginBottom: 4 },
  cardText: { fontSize: 14, color: darkColors.primary },
  fab: { position: 'absolute', bottom: 30, right: 30, width: 60, height: 60, borderRadius: 30, justifyContent: 'center', alignItems: 'center', elevation: 8 },
  fabInner: { width: '100%', height: '100%', justifyContent: 'center', alignItems: 'center' },
});
