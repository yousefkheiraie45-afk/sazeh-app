import React, { useState, useCallback, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TextInput,
  TouchableOpacity,
  SafeAreaView,
} from 'react-native';
import { useFocusEffect } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { GlassCard, EmptyState, Input, Button, Modal } from '../../src/components';
import { darkColors, radius, spacing } from '../../src/theme';
import { formatCurrency, toPersianNum } from '../../src/utils/format';
import { getAllMaterials, searchMaterials, createMaterial } from '../../src/db/repositories/materialRepository';
import type { Material } from '../../src/db/schema';

const GOLD = '#E9B44C';
const TEXT = '#EEF2F6';
const MUTED = '#8A94A6';
const BG = '#0B0F14';

export default function MaterialsScreen() {
  const [materials, setMaterials] = useState<Material[]>([]);
  const [query, setQuery] = useState('');
  const [modalVisible, setModalVisible] = useState(false);
  const [saving, setSaving] = useState(false);
  const [formName, setFormName] = useState('');
  const [formCategory, setFormCategory] = useState('');
  const [formUnit, setFormUnit] = useState('');
  const [formPrice, setFormPrice] = useState('');
  const [formStock, setFormStock] = useState('');
  const [formMinStock, setFormMinStock] = useState('');

  const loadMaterials = useCallback(async (q?: string) => {
    try {
      const data =
        q && q.trim() ? await searchMaterials(q.trim()) : await getAllMaterials();
      setMaterials(data);
    } catch (err) {
      console.warn('Materials load error:', err);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadMaterials();
    }, [loadMaterials])
  );

  const handleSearch = (text: string) => {
    setQuery(text);
    loadMaterials(text);
  };

  const resetForm = () => {
    setFormName('');
    setFormCategory('');
    setFormUnit('');
    setFormPrice('');
    setFormStock('');
    setFormMinStock('');
  };

  const handleSave = async () => {
    if (!formName.trim() || saving) return;
    setSaving(true);
    try {
      await createMaterial({
        name: formName.trim(),
        category: formCategory.trim() || 'متفرقه',
        unit: formUnit.trim() || 'عدد',
        price: parseFloat(formPrice) || 0,
        stock: parseFloat(formStock) || 0,
        minStock: parseFloat(formMinStock) || 0,
        supplier: '',
      });
      setModalVisible(false);
      resetForm();
      await loadMaterials(query);
    } catch (err) {
      console.warn('Create material error:', err);
    } finally {
      setSaving(false);
    }
  };

  const renderItem = ({ item }: { item: Material }) => {
    const qty = item.stock || 0;
    const low = qty < (item.minStock || 0);
    const total = qty * (item.price || 0);
    return (
      <GlassCard style={styles.card}>
        <View style={styles.cardTopRow}>
          <View style={styles.topTitleBlock}>
            <Text style={styles.matName} numberOfLines={1}>{item.name}</Text>
            {item.category ? (
              <Text style={styles.matCategory} numberOfLines={1}>{item.category}</Text>
            ) : null}
          </View>
          {low && (
            <View style={[styles.lowPill, { backgroundColor: qty === 0 ? 'rgba(248,113,113,0.16)' : 'rgba(233,180,76,0.14)' }]}>
              <Text style={[styles.lowPillText, { color: qty === 0 ? '#F87171' : GOLD }]}>
                {qty === 0 ? 'ناموجود' : 'کمبود موجودی'}
              </Text>
            </View>
          )}
        </View>
        <View style={styles.qtyRow}>
          <View style={styles.qtyChip}>
            <Ionicons name="cube-outline" size={13} color={MUTED} />
            <Text style={styles.qtyText}>
              {toPersianNum(qty)} {item.unit || 'عدد'}
            </Text>
          </View>
          <View style={styles.qtyChip}>
            <Ionicons name="alert-circle-outline" size={13} color={MUTED} />
            <Text style={styles.qtyText}>
              هشدار: {toPersianNum(item.minStock || 0)} {item.unit || 'عدد'}
            </Text>
          </View>
        </View>
        <View style={styles.divider} />
        <View style={styles.priceRow}>
          <PriceBlock label="قیمت واحد" value={formatCurrency(item.price || 0)} />
          <PriceBlock label="جمع کل" value={formatCurrency(total)} gold />
        </View>
      </GlassCard>
    );
  };

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.headerBlock}>
        <View style={styles.titleRow}>
          <View style={styles.goldBar} />
          <View style={styles.titleTextBlock}>
            <Text style={styles.screenTitle}>متریال</Text>
            <Text style={styles.screenSubtitle}>
              {toPersianNum(materials.length)} متریال • {toPersianNum(materials.filter((m) => m.stock < m.minStock).length)} کمبود
            </Text>
          </View>
          <Ionicons name="cube" size={24} color={GOLD} />
        </View>
        <View style={styles.searchWrap}>
          <Ionicons name="search" size={18} color={MUTED} style={styles.searchIcon} />
          <TextInput
            style={styles.searchInput}
            placeholder="جستجوی متریال…"
            placeholderTextColor={MUTED}
            value={query}
            onChangeText={handleSearch}
            textAlign="right"
            writingDirection="rtl"
          />
        </View>
      </View>

      {materials.length === 0 ? (
        <EmptyState
          icon="cube-outline"
          title="هنوز متریالی ثبت نشده است"
          subtitle="برای افزودن اولین متریال از دکمه + استفاده کنید"
          actionLabel="+ افزودن متریال"
          onActionPress={() => setModalVisible(true)}
        />
      ) : (
        <FlatList
          data={materials}
          keyExtractor={(item) => String(item.id)}
          renderItem={renderItem}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
        />
      )}

      <TouchableOpacity style={styles.fab} activeOpacity={0.8} onPress={() => setModalVisible(true)}>
        <Ionicons name="add" size={30} color="#14100A" />
      </TouchableOpacity>

      <Modal visible={modalVisible} onClose={() => setModalVisible(false)} title="افزودن متریال">
        <Input
          label="نام متریال"
          icon="cube-outline"
          value={formName}
          onChangeText={setFormName}
          placeholder="مثلاً سیمان نوع ۲"
          placeholderTextColor={MUTED}
        />
        <Input
          label="مقدار"
          icon="layers-outline"
          value={formStock}
          onChangeText={setFormStock}
          keyboardType="numeric"
          placeholder="مقدار در موجودی فعلی"
          placeholderTextColor={MUTED}
        />
        <Input
          label="واحد"
          icon="pricetag-outline"
          value={formUnit}
          onChangeText={setFormUnit}
          placeholder="مثلاً تن، متر مکعب، عدد"
          placeholderTextColor={MUTED}
        />
        <Input
          label="قیمت واحد (تومان)"
          icon="cash-outline"
          value={formPrice}
          onChangeText={setFormPrice}
          keyboardType="numeric"
          placeholder="قیمت واحد"
          placeholderTextColor={MUTED}
        />
        <Input
          label="حد هشدار"
          icon="warning-outline"
          value={formMinStock}
          onChangeText={setFormMinStock}
          keyboardType="numeric"
          placeholder="حد هشدار موجودی کم"
          placeholderTextColor={MUTED}
        />
        <Button title="ذخیره متریال" onPress={handleSave} loading={saving} style={styles.saveBtn} />
      </Modal>
    </SafeAreaView>
  );
}

function PriceBlock({ label, value, gold = false }: { label: string; value: string; gold?: boolean }) {
  return (
    <View style={styles.priceBlock}>
      <Text style={styles.priceLabel}>{label}</Text>
      <Text style={[styles.priceValue, gold && { color: GOLD }]} numberOfLines={1}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: BG },
  headerBlock: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
    paddingBottom: spacing.sm,
    backgroundColor: BG,
  },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, marginBottom: spacing.md },
  goldBar: { width: 4, height: 30, borderRadius: 2, backgroundColor: GOLD },
  titleTextBlock: { flex: 1 },
  screenTitle: {
    fontSize: 24,
    fontWeight: '800',
    color: TEXT,
    textAlign: 'right',
    writingDirection: 'rtl',
  },
  screenSubtitle: {
    fontSize: 12,
    color: MUTED,
    marginTop: 2,
    textAlign: 'right',
    writingDirection: 'rtl',
  },
  searchWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: darkColors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: 'rgba(233,180,76,0.25)',
    paddingHorizontal: spacing.md,
    height: 48,
  },
  searchIcon: { marginEnd: spacing.sm },
  searchInput: { flex: 1, color: TEXT, fontSize: 14, paddingVertical: 0, textAlign: 'right', writingDirection: 'rtl' },
  listContent: { paddingHorizontal: spacing.lg, paddingBottom: 120, paddingTop: spacing.sm },
  card: { marginBottom: spacing.sm },
  cardTopRow: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.sm },
  topTitleBlock: { flex: 1 },
  matName: {
    fontSize: 15,
    fontWeight: '700',
    color: TEXT,
    textAlign: 'right',
    writingDirection: 'rtl',
  },
  matCategory: {
    fontSize: 11.5,
    color: MUTED,
    marginTop: 3,
    textAlign: 'right',
    writingDirection: 'rtl',
  },
  lowPill: { borderRadius: radius.full, paddingHorizontal: spacing.sm, paddingVertical: 4 },
  lowPillText: { fontSize: 10.5, fontWeight: '700' },
  qtyRow: { flexDirection: 'row', gap: spacing.sm, marginTop: spacing.sm + 2 },
  qtyChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderRadius: radius.full,
    paddingHorizontal: spacing.sm,
    paddingVertical: 5,
  },
  qtyText: { fontSize: 11.5, color: TEXT, writingDirection: 'rtl', textAlign: 'right' },
  divider: { height: 1, backgroundColor: 'rgba(233,180,76,0.12)', marginVertical: spacing.sm },
  priceRow: { flexDirection: 'row', gap: spacing.sm },
  priceBlock: { flex: 1 },
  priceLabel: {
    fontSize: 11,
    color: MUTED,
    textAlign: 'right',
    writingDirection: 'rtl',
    marginBottom: 2,
  },
  priceValue: {
    fontSize: 13.5,
    fontWeight: '700',
    color: TEXT,
    textAlign: 'right',
    writingDirection: 'rtl',
  },
  fab: {
    position: 'absolute',
    bottom: 100,
    alignSelf: 'flex-end',
    marginEnd: spacing.lg,
    width: 58,
    height: 58,
    borderRadius: 29,
    backgroundColor: GOLD,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.35,
    shadowRadius: 10,
    elevation: 10,
  },
  saveBtn: { marginTop: spacing.md },
});
