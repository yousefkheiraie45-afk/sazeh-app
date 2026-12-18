import { DeleteButton } from '../../src/components/DeleteButton';
import React, { useState, useCallback } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ScrollView, SafeAreaView, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useFocusEffect } from '@react-navigation/native';
import { GlassCard, Modal, Input, Button, EmptyState, ScreenHeader } from '../../src/components';
import { darkColors } from '../../src/theme';
import { formatJalaliDate, toPersianNum } from '../../src/utils/format';
import { getAllDesignAssets, createDesignAsset } from '../../src/db/repositories/designRepository';
import type { DesignAsset } from '../../src/db/schema';

export default function DesignScreen() {
  const [designs, setDesigns] = useState<DesignAsset[]>([]);
  const [modalVisible, setModalVisible] = useState(false);
  const [title, setTitle] = useState('');
  const [type, setType] = useState('architectural');
  const [version, setVersion] = useState('');

  const loadData = useCallback(async () => {
    try { setDesigns(await getAllDesignAssets()); } catch (e) { console.error(e); }
  }, []);

  useFocusEffect(useCallback(() => { loadData(); }, [loadData]));

  const handleSave = async () => {
    if (!title || !version) { Alert.alert('خطا', 'لطفاً فیلدها را پر کنید'); return; }
    try {
      await createDesignAsset({
        projectId: 1, name: title, type: type, version: version,
        uploadDate: new Date().toISOString(), fileUrl: '', status: 'pending'
      });
      setModalVisible(false); setTitle(''); setVersion(''); setType('architectural');
      loadData();
    } catch (e) { Alert.alert('خطا', 'ثبت ناموفق بود'); }
  };

  const getTypeLabel = (type: string) => {
    if (type === 'architectural') return 'معماری';
    if (type === 'structural') return 'سازه';
    if (type === 'electrical') return 'برقی';
    if (type === 'mechanical') return 'مکانیکی';
    return type;
  };

  const getStatusBadge = (status: string) => {
    if (status === 'approved') return { label: 'تأیید شده', color: '#3DD68C' };
    if (status === 'rejected') return { label: 'رد شده', color: '#F87171' };
    return { label: 'در بررسی', color: darkColors.primary };
  };

  const typeChips = [
    { key: 'architectural', label: 'معماری' },
    { key: 'structural', label: 'سازه' },
    { key: 'electrical', label: 'برقی' },
    { key: 'mechanical', label: 'مکانیکی' }
  ];

  return (
    <SafeAreaView style={styles.container}>
      <ScreenHeader title="طراحی و معماری" />
      <View style={styles.content}>
        {designs.length === 0 ? (
          <EmptyState icon="layers-outline" title="هنوز نقشه‌ای ثبت نشده است" subtitle="نقشه‌ها و مدارک طراحی پروژه را بارگذاری کنید" />
        ) : (
          <ScrollView contentContainerStyle={{ paddingBottom: 120 }}>
            {designs.map((item) => {
              const badge = getStatusBadge(item.status);
              return (
                <GlassCard key={item.id} style={styles.card}>
<DeleteButton table="design_assets" id={item.id} onDone={loadData} />
                  <View style={styles.cardHeader}>
                    <Text style={styles.cardTitle}>{item.name}</Text>
                    <View style={styles.badgeRow}>
                      <View style={[styles.badge, { backgroundColor: darkColors.primary + '20' }]}>
                        <Text style={{ color: darkColors.primary, fontSize: 12, fontWeight: 'bold' }}>{getTypeLabel(item.type)}</Text>
                      </View>
                      <View style={[styles.badge, { backgroundColor: badge.color + '20' }]}>
                        <Text style={{ color: badge.color, fontSize: 12, fontWeight: 'bold' }}>{badge.label}</Text>
                      </View>
                    </View>
                  </View>
                  <Text style={styles.cardText}>نسخه: {toPersianNum(item.version)} | {formatJalaliDate(item.uploadDate)}</Text>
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
      <Modal visible={modalVisible} onClose={() => setModalVisible(false)} title="نقشه جدید">
        <View style={{ padding: 4 }}>
          <Input label="عنوان نقشه" value={title} onChangeText={setTitle} />
          <View style={styles.chipContainer}>
            <Text style={styles.chipLabel}>رشته:</Text>
            <View style={styles.chipRow}>
              {typeChips.map(chip => (
                <TouchableOpacity
                  key={chip.key}
                  style={[styles.chip, type === chip.key && styles.chipActive]}
                  onPress={() => setType(chip.key)}
                >
                  <Text style={[styles.chipText, type === chip.key && styles.chipTextActive]}>{chip.label}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
          <Input label="نسخه" value={version} onChangeText={setVersion} />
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
  cardText: { fontSize: 14, color: darkColors.textMuted },
  badgeRow: { flexDirection: 'row', gap: 8 },
  badge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12 },
  fab: { position: 'absolute', bottom: 30, right: 30, width: 60, height: 60, borderRadius: 30, justifyContent: 'center', alignItems: 'center', elevation: 8 },
  fabInner: { width: '100%', height: '100%', justifyContent: 'center', alignItems: 'center' },
  chipContainer: { marginBottom: 16 },
  chipLabel: { fontSize: 14, color: darkColors.textSecondary, marginBottom: 8 },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20, backgroundColor: darkColors.surfaceAlt, borderWidth: 1, borderColor: darkColors.surfaceAlt },
  chipActive: { backgroundColor: darkColors.primary + '20', borderColor: darkColors.primary },
  chipText: { fontSize: 14, color: darkColors.textMuted },
  chipTextActive: { color: darkColors.primary, fontWeight: 'bold' }
});
