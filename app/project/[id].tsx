import React, { useState, useCallback } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, SafeAreaView } from 'react-native';
import { useLocalSearchParams, useRouter, useFocusEffect } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import Svg, { Rect, Defs, LinearGradient, Stop, Text as SvgText } from 'react-native-svg';
import { GlassCard, EmptyState } from '../../src/components';
import { getProjectById, getTasksByProjectId } from '../../src/db/repositories/projectRepository';
import { toPersianNum, formatCurrency } from '../../src/utils/format';
import type { Project, Task } from '../../src/db/schema';

const GOLD = '#E9B44C', BG = '#0B0F14', TEXT = '#EEF2F6', MUTED = '#8A94A6';

const PROJECT_STATUS: Record<string, { label: string; color: string; bg: string }> = {
  active: { label: 'در حال اجرا', color: '#3DD68C', bg: 'rgba(61,214,140,0.14)' },
  paused: { label: 'متوقف', color: '#F87171', bg: 'rgba(248,113,113,0.14)' },
  completed: { label: 'تکمیل شده', color: GOLD, bg: 'rgba(233,180,76,0.14)' },
  planned: { label: 'در برنامه‌ریزی', color: MUTED, bg: 'rgba(138,148,166,0.14)' },
};

const TASK_STATUS: Record<string, { label: string; color: string; bg: string }> = {
  completed: { label: 'انجام‌شده', color: '#3DD68C', bg: 'rgba(61,214,140,0.14)' },
  in_progress: { label: 'در حال انجام', color: GOLD, bg: 'rgba(233,180,76,0.14)' },
  delayed: { label: 'تأخیر', color: '#F87171', bg: 'rgba(248,113,113,0.14)' },
  pending: { label: 'برنامه‌ریزی‌شده', color: MUTED, bg: 'rgba(138,148,166,0.14)' },
};

function FloorColumn({ filledCount, total, label, filled, showLabels }: {
  filledCount: number; total: number; label: string; filled: boolean; showLabels: boolean;
}) {
  const rH = 18, gap = 4, svgW = 60, svgH = total * (rH + gap) + 12;
  return (
    <View style={colStyles.wrap}>
      <Svg width={svgW} height={svgH}>
        <Defs>
          <LinearGradient id="gg" x1="0%" y1="0%" x2="100%" y2="100%">
            <Stop offset="0%" stopColor="#F7D58B" />
            <Stop offset="50%" stopColor="#E9B44C" />
            <Stop offset="100%" stopColor="#C8922E" />
          </LinearGradient>
        </Defs>
        {Array.from({ length: total }).map((_, i) => {
          const idx = total - 1 - i, y = i * (rH + gap) + 6;
          const isFilled = filled ? idx < filledCount : false;
          return (
            <Rect key={i} x={showLabels ? 18 : 0} y={y} width={svgW - (showLabels ? 18 : 0)}
              height={rH} rx={4} ry={4}
              fill={filled ? (isFilled ? 'url(#gg)' : '#1B2230') : 'rgba(233,180,76,0.06)'}
              stroke={filled ? (isFilled ? 'transparent' : 'rgba(233,180,76,0.18)') : 'rgba(233,180,76,0.45)'}
              strokeWidth={1} />
          );
        })}
        {showLabels && Array.from({ length: total }).map((_, i) => (
          <SvgText key={`l${i}`} x={4} y={i * (rH + gap) + 6 + rH / 2 + 4} fontSize={9}
            fill={MUTED} textAnchor="middle">{toPersianNum(total - i)}</SvgText>
        ))}
      </Svg>
      <Text style={colStyles.lbl}>{label}</Text>
    </View>
  );
}

const colStyles = StyleSheet.create({
  wrap: { alignItems: 'center', marginHorizontal: 12 },
  lbl: { marginTop: 6, fontSize: 12, color: MUTED, textAlign: 'center' },
});

export default function ProjectDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const [project, setProject] = useState<Project | null>(null);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);

  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      const p = await getProjectById(Number(id));
      setProject(p);
      setTasks(p ? await getTasksByProjectId(Number(id)) : []);
    } catch { setProject(null); }
    finally { setLoading(false); }
  }, [id]);

  useFocusEffect(useCallback(() => { loadData(); }, [loadData]));

  if (loading) return (
    <SafeAreaView style={s.safe}>
      <View style={s.center}><Text style={{ color: MUTED, fontSize: 16 }}>در حال بارگذاری...</Text></View>
    </SafeAreaView>
  );

  if (!project) return (
    <SafeAreaView style={s.safe}>
      <EmptyState icon="alert-circle-outline" title="پروژه یافت نشد"
        subtitle="این پروژه در دسترس نیست" actionLabel="بازگشت" onActionPress={() => router.back()} />
    </SafeAreaView>
  );

  const statusMeta = PROJECT_STATUS[project.status] || PROJECT_STATUS['active'];
  const floors = project.floors || 6;
  const progress = project.progress || 0;
  const filledCount = Math.round((progress / 100) * floors);
  const remaining = project.budget - project.spent;

  return (
    <SafeAreaView style={s.safe}>
      <ScrollView style={{ flex: 1 }} contentContainerStyle={s.content} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={s.header}>
          <TouchableOpacity onPress={() => router.back()} style={{ padding: 4 }}>
            <Ionicons name="arrow-forward" size={22} color={GOLD} />
          </TouchableOpacity>
          <Text style={s.headerTitle}>جزئیات پروژه</Text>
          <View style={{ width: 30 }} />
        </View>
        <View style={s.goldBar} />

        {/* Hero */}
        <GlassCard style={s.hero}>
          <View style={s.heroTop}>
            <View style={{ flex: 1 }}>
              <Text style={s.projName}>{project.name}</Text>
              <Text style={s.projAddr}>{project.address}</Text>
            </View>
            <View style={[s.badge, { backgroundColor: statusMeta.bg }]}>
              <Text style={[s.badgeText, { color: statusMeta.color }]}>{statusMeta.label}</Text>
            </View>
          </View>
          <View style={s.progressRow}>
            <Text style={s.progLabel}>پیشرفت</Text>
            <Text style={s.progValue}>{toPersianNum(progress)}٪</Text>
          </View>
          <View style={s.progBg}><View style={[s.progFill, { width: `${progress}%` }]} /></View>
          <Text style={s.floorsText}>{toPersianNum(floors)} طبقه</Text>
        </GlassCard>

        {/* Floor Chart */}
        <Text style={s.sectionTitle}>نمودار اجرای طبقات</Text>
        <GlassCard style={s.chartCard}>
          <View style={s.chartRow}>
            <FloorColumn filledCount={filledCount} total={floors} label="اجرا شده" filled showLabels />
            <FloorColumn filledCount={floors} total={floors} label="برنامه" filled={false} showLabels={false} />
          </View>
          <View style={s.legendRow}>
            <View style={s.legItem}><View style={[s.swatch, { backgroundColor: GOLD }]} /><Text style={s.legText}>اجرا شده</Text></View>
            <View style={s.legItem}><View style={[s.swatch, { backgroundColor: 'transparent', borderWidth: 1, borderColor: 'rgba(233,180,76,0.45)' }]} /><Text style={s.legText}>برنامه</Text></View>
            <Text style={s.legTotal}>{toPersianNum(floors)} طبقه</Text>
          </View>
        </GlassCard>

        {/* Tasks */}
        <Text style={s.sectionTitle}>فازها و وظایف</Text>
        {tasks.length === 0
          ? <Text style={s.emptyText}>وظیفه‌ای ثبت نشده است</Text>
          : tasks.map((task) => {
              const tMeta = TASK_STATUS[task.status] || TASK_STATUS['pending'];
              return (
                <GlassCard key={String(task.id)} style={s.taskCard}>
                  <View style={s.taskTop}>
                    <Text style={s.taskName}>{task.name}</Text>
                    <View style={[s.badge, { backgroundColor: tMeta.bg }]}>
                      <Text style={[s.badgeText, { color: tMeta.color }]}>{tMeta.label}</Text>
                    </View>
                  </View>
                  <View style={s.progBg}>
                    <View style={[s.progFill, { width: `${task.progress}%`, backgroundColor: tMeta.color }]} />
                  </View>
                </GlassCard>
              );
            })}

        {/* Budget */}
        <Text style={s.sectionTitle}>خلاصه هزینه</Text>
        <GlassCard style={s.budgetCard}>
          <View style={s.budgetRow}>
            <Text style={s.budgetLabel}>بودجه کل</Text>
            <Text style={s.budgetValue}>{formatCurrency(project.budget)}</Text>
          </View>
          <View style={s.budgetRow}>
            <Text style={s.budgetLabel}>هزینه شده</Text>
            <Text style={s.budgetValue}>{formatCurrency(project.spent)}</Text>
          </View>
          <View style={[s.budgetRow, { borderBottomWidth: 0 }]}>
            <Text style={[s.budgetLabel, { color: GOLD }]}>باقیمانده</Text>
            <Text style={[s.budgetValue, { color: GOLD }]}>{formatCurrency(remaining)}</Text>
          </View>
        </GlassCard>
      </ScrollView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: BG },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  content: { padding: 16, paddingBottom: 48 },
  header: { flexDirection: 'row', alignItems: 'center', marginBottom: 8 },
  headerTitle: { flex: 1, fontSize: 20, fontWeight: '700', color: GOLD, textAlign: 'right', writingDirection: 'rtl' },
  goldBar: { height: 2, backgroundColor: GOLD, borderRadius: 1, marginBottom: 16, opacity: 0.5 },
  hero: { marginBottom: 16 },
  heroTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 },
  projName: { fontSize: 18, fontWeight: '700', color: TEXT, textAlign: 'right', writingDirection: 'rtl', marginBottom: 4 },
  projAddr: { fontSize: 13, color: MUTED, textAlign: 'right', writingDirection: 'rtl' },
  badge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12, marginLeft: 8 },
  badgeText: { fontSize: 12, fontWeight: '600' },
  progressRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 6 },
  progLabel: { color: MUTED, fontSize: 13, writingDirection: 'rtl' },
  progValue: { color: GOLD, fontSize: 14, fontWeight: '600' },
  progBg: { height: 8, backgroundColor: '#1B2230', borderRadius: 4, overflow: 'hidden', marginBottom: 8 },
  progFill: { height: '100%', backgroundColor: GOLD, borderRadius: 4 },
  floorsText: { color: MUTED, fontSize: 12, textAlign: 'right', writingDirection: 'rtl' },
  sectionTitle: { fontSize: 16, fontWeight: '700', color: TEXT, textAlign: 'right', writingDirection: 'rtl', marginBottom: 8, marginTop: 8 },
  chartCard: { alignItems: 'center' },
  chartRow: { flexDirection: 'row', justifyContent: 'center', marginBottom: 12 },
  legendRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 16 },
  legItem: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  swatch: { width: 12, height: 12, borderRadius: 3 },
  legText: { color: MUTED, fontSize: 12, writingDirection: 'rtl' },
  legTotal: { color: GOLD, fontSize: 12, fontWeight: '600' },
  emptyText: { color: MUTED, fontSize: 14, textAlign: 'center', writingDirection: 'rtl', marginVertical: 12 },
  taskCard: { marginBottom: 8 },
  taskTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  taskName: { flex: 1, fontSize: 14, fontWeight: '600', color: TEXT, textAlign: 'right', writingDirection: 'rtl' },
  progBg: { height: 5, backgroundColor: '#1B2230', borderRadius: 3, overflow: 'hidden' },
  progFill: { height: '100%', borderRadius: 3 },
  budgetCard: { marginBottom: 8 },
  budgetRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 8, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: 'rgba(233,180,76,0.1)' },
  budgetLabel: { fontSize: 14, color: MUTED, writingDirection: 'rtl' },
  budgetValue: { fontSize: 14, fontWeight: '600', color: TEXT },
});
