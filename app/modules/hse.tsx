import { DeleteButton } from '../../src/components/DeleteButton';
import React, { useState, useCallback } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ScrollView, SafeAreaView, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useFocusEffect } from '@react-navigation/native';
import { GlassCard, Modal, Input, Button, EmptyState, ScreenHeader } from '../../src/components';
import { darkColors } from '../../src/theme';
import { formatJalaliDate } from '../../src/utils/format';
import { getAllIncidents, createIncident } from '../../src/db/repositories/hseRepository';
import type { HseIncident } from '../../src/db/schema';

export default function HSNScreen() {
  const [incidents, setIncidents] = useState<HseIncident[]>([]);
  const [modalVisible, setModalVisible] = useState(false);
  const [type, setType] = useState('accident');
  const [severity, setSeverity] = useState('medium');
  const [description, setDescription] = useState('');

  const loadData = useCallback(async () => {
    try { setIncidents(await getAllIncidents()); } catch (e) { console.error(e); }
  }, []);

  useFocusEffect(useCallback(() => { loadData(); }, [loadData]));

  const handleSave = async () => {
    if (!description) { Alert.alert('خطا', 'لطفاً توضیحات را وارد کنید'); return; }
    try {
      await createIncident({
        projectId: 1, type: type, description: description,
        date: new Date().toISOString(), severity: severity,
        reportedBy: '', status: 'open'
      });
      setModalVisible(false); setDescription(''); setType('accident'); setSeverity('medium');
      loadData();
    } catch (e) { Alert.alert('خطا', 'ثبت ناموفق بود'); }
  };

  const getTypeLabel = (type: string) => {
    if (type === 'accident') return 'حادثه';
    if (type === 'near_miss') return 'نزدیک به حادثه';
    if (type === 'violation') return 'تخلف';
    if (type === 'inspection') return 'بازرسی';
    return type;
  };

  const getSeverityBadge = (severity: string) => {
    if (severity === 'low') return { label: 'کم', color: '#3DD68C' };
    if (severity === 'high') return { label: 'زیاد', color: '#F87171' };
    if (severity === 'critical') return { label: 'بحرانی', color: '#F87171' };
    return { label: 'متوسط', color: darkColors.primary };
  };

  const typeChips = [
    { key: 'accident', label: 'حادثه' },
    { key: 'near_miss', label: 'نزدیک به حادثه' },
    { key: 'violation', label: 'تخلف' },
    { key: 'inspection', label: 'بازرسی' }
  ];

  const severityChips = [
    { key: 'low', label: 'کم' },
    { key: 'medium', label: 'متوسط' },
    { key: 'high', label: 'زیاد' },
    { key: 'critical', label: 'بحرانی' }
  ];

  return (
    <SafeAreaView style={styles.container}>
      <ScreenHeader title="ایمنی، بهداشت و محیط‌زیست" />
      <View style={styles.content}>
        {incidents.length === 0 ? (
          <EmptyState icon="shield-outline" title="هیچ رخدادی ثبت نشده است" subtitle="رخدادها و گزارش‌های ایمنی را برای پایش HSE ثبت کنید" />
        ) : (
          <ScrollView contentContainerStyle={{ paddingBottom: 120 }}>
            {incidents.map((item) => {
              const badge = getSeverityBadge(item.severity);
              return (
                <GlassCard key={item.id} style={styles.card}>
<DeleteButton table="hse_incidents" id={item.id} onDone={loadData} />
                  <View style={styles.cardHeader}>
                    <Text style={styles.cardTitle}>{getTypeLabel(item.type)}</Text>
                    <View style={[styles.badge, { backgroundColor: badge.color + '20' }]}>
                      <Text style={{ color: badge.color, fontSize: 12, fontWeight: 'bold' }}>{badge.label}</Text>
                    </View>
                  </View>
                  <Text style={styles.cardText} numberOfLines={2}>{item.description}</Text>
                  <Text style={styles.cardDate}>{formatJalaliDate(item.date)}</Text>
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
      <Modal visible={modalVisible} onClose={() => setModalVisible(false)} title="رخداد جدید">
        <View style={{ padding: 4 }}>
          <View style={styles.chipContainer}>
            <Text style={styles.chipLabel}>نوع رخداد:</Text>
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
          <View style={styles.chipContainer}>
            <Text style={styles.chipLabel}>شدت:</Text>
            <View style={styles.chipRow}>
              {severityChips.map(chip => (
                <TouchableOpacity
                  key={chip.key}
                  style={[styles.chip, severity === chip.key && styles.chipActive]}
                  onPress={() => setSeverity(chip.key)}
                >
                  <Text style={[styles.chipText, severity === chip.key && styles.chipTextActive]}>{chip.label}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
          <Input label="توضیحات" value={description} onChangeText={setDescription} multiline />
          <Button title="ثبت رخداد" onPress={handleSave} style={{ marginTop: 20 }} />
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
  cardText: { fontSize: 14, color: darkColors.textMuted, marginBottom: 8 },
  cardDate: { fontSize: 12, color: darkColors.textMuted },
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
