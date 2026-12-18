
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

import { getAllPermits, createPermit } from '../../src/db/repositories/permitRepository';
import type { Permit } from '../../src/db/schema';

export default function PermitsScreen() {
  const [permits, setPermits] = useState<Permit[]>([]);
  const [modalVisible, setModalVisible] = useState(false);
  const [title, setTitle] = useState('');
  const [authority, setAuthority] = useState('');
  const [permitNumber, setPermitNumber] = useState('');
  const [expiryDate, setExpiryDate] = useState('');

  const loadData = useCallback(async () => {
    try { setPermits(await getAllPermits()); } catch (e) { console.error(e); }
  }, []);

  useFocusEffect(useCallback(() => { loadData(); }, [loadData]));

  const handleSave = async () => {
    if (!title || !authority || !permitNumber) { Alert.alert('خطا', 'لطفاً فیلدها را پر کنید'); return; }
    try {
      await createPermit({
        projectId: 1, type: title, authority: authority, permitNumber: permitNumber,
        issueDate: new Date().toISOString(), expiryDate: expiryDate, status: 'pending'
      });
      setModalVisible(false); setTitle(''); setAuthority(''); setPermitNumber(''); setExpiryDate('');
      loadData();
    } catch (e) { Alert.alert('خطا', 'ثبت ناموفق بود'); }
  };

  const getStatusBadge = (status: string) => {
    if (status === 'valid') return { label: 'معتبر', color: '#3DD68C' };
    if (status === 'expired') return { label: 'منقضی', color: '#F87171' };
    return { label: 'در انتظار', color: darkColors.primary };
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScreenHeader title="مجوزها" />
      <View style={styles.content}>
        {permits.length === 0 ? (
          <EmptyState icon="document-text-outline" title="هنوز مجوزی ثبت نشده است" subtitle="برای افزودن مجوز جدید روی دکمه‌ی زیر ضربه بزنید" />
        ) : (
          <ScrollView contentContainerStyle={{ paddingBottom: 120 }}>
            {permits.map((item) => {
              const badge = getStatusBadge(item.status);
              return (
                <GlassCard key={item.id} style={styles.card}>
<DeleteButton table="permits" id={item.id} onDone={loadData} />
                  <View style={styles.cardHeader}>
                    <Text style={styles.cardTitle}>{item.type}</Text>
                    <View style={[styles.badge, { backgroundColor: badge.color + '20' }]}>
                      <Text style={{ color: badge.color, fontSize: 12, fontWeight: 'bold' }}>{badge.label}</Text>
                    </View>
                  </View>
                  <Text style={styles.cardSubtitle}>{item.authority}</Text>
                  <Text style={styles.cardText}>{item.permitNumber} | {formatJalaliDate(item.expiryDate)}</Text>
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
      <Modal visible={modalVisible} onClose={() => setModalVisible(false)} title="مجوز جدید">
        <View style={{ padding: 4 }}>
          <Input label="عنوان مجوز" value={title} onChangeText={setTitle} />
          <Input label="مرجع صادرکننده" value={authority} onChangeText={setAuthority} />
          <Input label="شماره مجوز" value={permitNumber} onChangeText={setPermitNumber} />
          <Input label="تاریخ انقضا" value={expiryDate} onChangeText={setExpiryDate} />
          <Button title="ذخیره مجوز" onPress={handleSave} style={{ marginTop: 20 }} />
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: darkColors.background },
  content: { flex: 1, paddingHorizontal: 20 },
  card: { marginBottom: 16, padding: 16 },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 },
  cardTitle: { fontSize: 18, color: darkColors.text, fontWeight: 'bold' },
  cardSubtitle: { fontSize: 14, color: darkColors.primary, marginBottom: 12 },
  cardText: { fontSize: 14, color: darkColors.textMuted },
  badge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12 },
  fab: { position: 'absolute', bottom: 30, right: 30, width: 60, height: 60, borderRadius: 30, justifyContent: 'center', alignItems: 'center', elevation: 8 },
  fabInner: { width: '100%', height: '100%', justifyContent: 'center', alignItems: 'center' },
});
