import { DeleteButton } from '../../src/components/DeleteButton';
import React, { useState, useCallback } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ScrollView, SafeAreaView, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useFocusEffect } from '@react-navigation/native';
import { GlassCard, Modal, Input, Button, EmptyState, ScreenHeader } from '../../src/components';
import { darkColors } from '../../src/theme';
import { toPersianNum } from '../../src/utils/format';
import { getAllStructuralItems, createStructuralItem } from '../../src/db/repositories/structuralRepository';
import type { StructuralItem } from '../../src/db/schema';

export default function StructureScreen() {
  const [items, setItems] = useState<StructuralItem[]>([]);
  const [modalVisible, setModalVisible] = useState(false);
  const [title, setTitle] = useState('');
  const [materialType, setMaterialType] = useState('');
  const [progressPercent, setProgressPercent] = useState('');

  const loadData = useCallback(async () => {
    try { setItems(await getAllStructuralItems()); } catch (e) { console.error(e); }
  }, []);

  useFocusEffect(useCallback(() => { loadData(); }, [loadData]));

  const handleSave = async () => {
    if (!title || !materialType || !progressPercent) { Alert.alert('خطا', 'لطفاً فیلدها را پر کنید'); return; }
    try {
      await createStructuralItem({
        projectId: 1, title: title, materialType: materialType,
        progressPercent: parseFloat(progressPercent),
        status: 'pending',
        createdAt: new Date().toISOString()
      });
      setModalVisible(false); setTitle(''); setMaterialType(''); setProgressPercent('');
      loadData();
    } catch (e) { Alert.alert('خطا', 'ثبت ناموفق بود'); }
  };

  const getStatusBadge = (status: string) => {
    if (status === 'completed') return { label: 'تکمیل شده', color: '#3DD68C' };
    if (status === 'in_progress') return { label: 'در حال اجرا', color: darkColors.primary };
    if (status === 'delayed') return { label: 'با تأخیر', color: '#F87171' };
    return { label: 'در انتظار', color: darkColors.textMuted };
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScreenHeader title="سازه" />
      <View style={styles.content}>
        {items.length === 0 ? (
          <EmptyState icon="construct-outline" title="هنوز موردی برای سازه ثبت نشده است" subtitle="اولین مرحله سازه‌ای پروژه را ثبت کنید" />
        ) : (
          <ScrollView contentContainerStyle={{ paddingBottom: 120 }}>
            {items.map((item) => {
              const badge = getStatusBadge(item.status);
              return (
                <GlassCard key={item.id} style={styles.card}>
<DeleteButton table="structural_items" id={item.id} onDone={loadData} />
                  <View style={styles.cardHeader}>
                    <Text style={styles.cardTitle}>{item.title}</Text>
                    <View style={[styles.badge, { backgroundColor: badge.color + '20' }]}>
                      <Text style={{ color: badge.color, fontSize: 12, fontWeight: 'bold' }}>{badge.label}</Text>
                    </View>
                  </View>
                  <Text style={styles.cardSubtitle}>{item.materialType}</Text>
                  <View style={styles.progressContainer}>
                    <View style={styles.progressBar}>
                      <View style={[styles.progressFill, { width: `${item.progressPercent}%` }]} />
                    </View>
                    <Text style={styles.progressText}>{toPersianNum(item.progressPercent)}٪</Text>
                  </View>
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
      <Modal visible={modalVisible} onClose={() => setModalVisible(false)} title="مرحله سازه‌ای جدید">
        <View style={{ padding: 4 }}>
          <Input label="عنوان مرحله سازه‌ای" value={title} onChangeText={setTitle} />
          <Input label="نوع مصالح" value={materialType} onChangeText={setMaterialType} />
          <Input label="درصد پیشرفت" value={progressPercent} onChangeText={setProgressPercent} keyboardType="numeric" />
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
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 },
  cardTitle: { fontSize: 18, color: darkColors.text, fontWeight: 'bold', flex: 1 },
  cardSubtitle: { fontSize: 14, color: darkColors.primary, marginBottom: 12 },
  badge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12 },
  fab: { position: 'absolute', bottom: 30, right: 30, width: 60, height: 60, borderRadius: 30, justifyContent: 'center', alignItems: 'center', elevation: 8 },
  fabInner: { width: '100%', height: '100%', justifyContent: 'center', alignItems: 'center' },
  progressContainer: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  progressBar: { flex: 1, height: 8, backgroundColor: darkColors.surfaceAlt, borderRadius: 4, overflow: 'hidden' },
  progressFill: { height: '100%', backgroundColor: darkColors.primary },
  progressText: { fontSize: 14, color: darkColors.textSecondary, minWidth: 50, textAlign: 'right' }
});
