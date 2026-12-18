import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, SafeAreaView } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { GlassCard } from '../../src/components';
import { toPersianNum } from '../../src/utils/format';
import { radius, spacing } from '../../src/theme';

const GOLD = '#E9B44C';
const TEXT = '#EEF2F6';
const MUTED = '#8A94A6';
const BG = '#0B0F14';

interface ModuleTile {
  route: string;
  label: string;
  icon: keyof typeof Ionicons.glyphMap;
  tint: string;
}

const MODULES: ModuleTile[] = [
  { route: '/modules/permits', label: 'مجوزها', icon: 'document-text-outline', tint: GOLD },
  { route: '/modules/design', label: 'طراحی معماری', icon: 'color-palette-outline', tint: '#60A5FA' },
  { route: '/modules/structure', label: 'سازه', icon: 'construct-outline', tint: '#F59E0B' },
  { route: '/modules/budget', label: 'بودجه', icon: 'wallet-outline', tint: '#3DD68C' },
  { route: '/modules/team', label: 'تیم پروژه', icon: 'people-outline', tint: '#A78BFA' },
  { route: '/modules/hse', label: 'ایمنی و بهداشت (HSE)', icon: 'shield-checkmark-outline', tint: '#34D399' },
  { route: '/modules/contracts', label: 'قراردادها', icon: 'briefcase-outline', tint: '#F472B6' },
  { route: '/modules/contract-store', label: 'فروشگاه قراردادها', icon: 'ribbon-outline', tint: GOLD },
  { route: '/modules/videos', label: 'ویدیوهای ساختمانی', icon: 'play-circle-outline', tint: '#EF4444' },
  { route: '/modules/calculator', label: 'ماشین‌حساب مصالح', icon: 'calculator-outline', tint: '#38BDF8' },
  { route: '/modules/reports', label: 'گزارش‌ها', icon: 'bar-chart-outline', tint: '#38BDF8' },
  { route: '/modules/assistant', label: 'دستیار هوشمند', icon: 'sparkles-outline', tint: GOLD },
  { route: '/login?logout=1', label: 'خروج از حساب', icon: 'log-out-outline', tint: '#EF4444' },
];

export default function MoreScreen() {
  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <GlassCard style={styles.heroCard} variant="elevated">
          <View style={styles.heroRow}>
            <View style={styles.heroTextBlock}>
              <Text style={styles.heroTitle}>سازه</Text>
              <Text style={styles.heroSubtitle}>نسخه ۱.۰ • کاملاً آفلاین</Text>
              <Text style={styles.heroDesc}>
                سامانه جامع مدیریت پروژه‌های ساختمانی — برنامه‌ریزی، متریال، بودجه و تیم
              </Text>
            </View>
            <View style={styles.heroBadge}>
              <Ionicons name="hammer-outline" size={26} color={GOLD} />
            </View>
          </View>
          <View style={styles.heroDivider} />
          <View style={styles.heroStatsRow}>
            <HeroStat value={toPersianNum(9)} label="ماژول فعال" />
            <HeroStat value={toPersianNum(100)} label="آفلاین" />
            <HeroStat value="v1.0" label="انتشار" />
          </View>
        </GlassCard>

        <View style={styles.grid}>
          {MODULES.map((m) => (
            <TouchableOpacity
              key={m.route}
              activeOpacity={0.75}
              onPress={() => router.push(m.route)}
              style={styles.tileTouch}
            >
              <GlassCard style={styles.tile}>
                <View style={[styles.tileIconWrap, { backgroundColor: `${m.tint}1F` }]}>
                  <Ionicons name={m.icon} size={26} color={m.tint} />
                </View>
                <Text style={styles.tileLabel} numberOfLines={2}>{m.label}</Text>
                <Ionicons name="chevron-back" size={14} color={MUTED} style={styles.tileChevron} />
              </GlassCard>
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

function HeroStat({ value, label }: { value: string; label: string }) {
  return (
    <View style={styles.heroStat}>
      <Text style={styles.heroStatValue}>{value}</Text>
      <Text style={styles.heroStatLabel}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: BG },
  scroll: { padding: spacing.lg, paddingBottom: 120 },
  heroCard: { marginBottom: spacing.lg, overflow: 'hidden' },
  heroRow: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.sm },
  heroTextBlock: { flex: 1 },
  heroTitle: {
    fontSize: 26,
    fontWeight: '800',
    color: TEXT,
    textAlign: 'right',
    writingDirection: 'rtl',
  },
  heroSubtitle: {
    fontSize: 13,
    fontWeight: '600',
    color: GOLD,
    marginTop: 4,
    textAlign: 'right',
    writingDirection: 'rtl',
  },
  heroDesc: {
    fontSize: 12.5,
    color: MUTED,
    marginTop: spacing.sm,
    lineHeight: 20,
    textAlign: 'right',
    writingDirection: 'rtl',
  },
  heroBadge: {
    width: 52,
    height: 52,
    borderRadius: radius.lg,
    backgroundColor: 'rgba(233,180,76,0.12)',
  alignItems: 'center',
  justifyContent: 'center',
  },
  heroDivider: {
    height: 1,
    backgroundColor: 'rgba(233,180,76,0.18)',
    marginVertical: spacing.md,
  },
  heroStatsRow: { flexDirection: 'row', gap: spacing.sm },
  heroStat: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: spacing.sm,
    borderRadius: radius.md,
    backgroundColor: 'rgba(255,255,255,0.03)',
  },
  heroStatValue: { fontSize: 15, fontWeight: '800', color: GOLD , textAlign: 'right' },
  heroStatLabel: { fontSize: 10.5, color: MUTED, marginTop: 2 , textAlign: 'right', writingDirection: 'rtl' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md },
  tileTouch: { width: '47%', flexGrow: 1 },
  tile: { marginBottom: 0, alignItems: 'flex-start', minHeight: 130 },
  tileIconWrap: {
    width: 48,
    height: 48,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.sm,
  },
  tileLabel: {
    fontSize: 13.5,
    fontWeight: '700',
    color: TEXT,
    textAlign: 'right',
    writingDirection: 'rtl',
    alignSelf: 'flex-end',
  },
  tileChevron: { alignSelf: 'flex-end', marginTop: 6 },
});
