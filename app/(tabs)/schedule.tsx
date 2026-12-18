import React, { useState, useCallback } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, SafeAreaView } from 'react-native';
import { useFocusEffect } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { GlassCard, EmptyState } from '../../src/components';
import { darkColors, radius, spacing } from '../../src/theme';
import { formatJalaliDate, formatProgress, toPersianNum } from '../../src/utils/format';
import { getAllProjects, getTasksByProjectId } from '../../src/db/repositories/projectRepository';
import type { Task } from '../../src/db/schema';

const GOLD = '#E9B44C';
const TEXT = '#EEF2F6';
const MUTED = '#8A94A6';
const BG = '#0B0F14';

type TaskStatus = 'pending' | 'in_progress' | 'completed' | 'delayed';

const STATUS_META: Record<TaskStatus, { label: string; color: string; bg: string }> = {
  completed: { label: 'انجام‌شده', color: '#3DD68C', bg: 'rgba(61,214,140,0.14)' },
  in_progress: { label: 'در حال انجام', color: GOLD, bg: 'rgba(233,180,76,0.14)' },
  delayed: { label: 'تأخیر', color: '#F87171', bg: 'rgba(248,113,113,0.14)' },
  pending: { label: 'برنامه‌ریزی‌شده', color: MUTED, bg: 'rgba(138,148,166,0.14)' },
};

interface Group {
  projectId: number;
  projectName: string;
  tasks: Task[];
}

type Row =
  | { kind: 'header'; id: string; projectName: string; taskCount: number }
  | { kind: 'task'; id: string; task: Task };

export default function ScheduleScreen() {
  const [groups, setGroups] = useState<Group[]>([]);
  const [loading, setLoading] = useState(true);

  const loadData = useCallback(async () => {
    try {
      const projects = await getAllProjects();
      const built: Group[] = [];
      for (const p of projects) {
        const tasks = await getTasksByProjectId(p.id);
        if (tasks.length > 0) {
          built.push({ projectId: p.id, projectName: p.name, tasks });
        }
      }
      setGroups(built);
    } catch (err) {
      console.warn('Schedule load error:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [loadData])
  );

  const rows: Row[] = groups.flatMap((g) => [
    { kind: 'header', id: `h-${g.projectId}`, projectName: g.projectName, taskCount: g.tasks.length },
    ...g.tasks.map<Row>((t) => ({ kind: 'task', id: `t-${t.id}`, task: t })),
  ]);

  const renderHeader = ({ item }: { item: Row }) => (
    <View style={styles.sectionHeader}>
      <View style={styles.goldBar} />
      <Text style={styles.sectionTitle} numberOfLines={1}>{item.projectName}</Text>
      <View style={styles.sectionCountPill}>
        <Text style={styles.sectionCount}>{toPersianNum(item.taskCount)} task</Text>
      </View>
    </View>
  );

  const renderTask = ({ item }: { item: Row }) => {
    const t = item.task;
    const meta = STATUS_META[(t.status as TaskStatus) in STATUS_META ? (t.status as TaskStatus) : 'pending'];
    const progress = Math.max(0, Math.min(100, t.progress));
    const range =
      (t.startDate ? formatJalaliDate(t.startDate) : '—') +
      '  •  ' +
      (t.endDate ? formatJalaliDate(t.endDate) : '—');
    return (
      <TouchableOpacity activeOpacity={0.8} style={styles.taskTouch}>
        <GlassCard style={styles.taskCard}>
          <View style={styles.taskTopRow}>
            <View style={styles.titleBlock}>
              <Text style={styles.taskName} numberOfLines={1}>{t.name}</Text>
              <Text style={styles.taskRange}>{range}</Text>
            </View>
            <View style={[styles.badge, { backgroundColor: meta.bg }]}>
              <Text style={[styles.badgeText, { color: meta.color }]}>{meta.label}</Text>
            </View>
          </View>
          <View style={styles.progressRow}>
            <View style={styles.progressTrack}>
              <View style={[styles.progressFill, { width: `${progress}%`, backgroundColor: meta.color }]} />
            </View>
            <Text style={styles.progressText}>{formatProgress(progress)}</Text>
          </View>
        </GlassCard>
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.headerBlock}>
        <View style={styles.titleRow}>
          <View style={styles.goldBar} />
          <View style={styles.titleTextBlock}>
            <Text style={styles.screenTitle}>زمان‌بندی</Text>
            <Text style={styles.screenSubtitle}>
              {toPersianNum(groups.reduce((acc, g) => acc + g.tasks.length, 0))} task in {toPersianNum(groups.length)} project
            </Text>
          </View>
          <Ionicons name="calendar" size={24} color={GOLD} />
        </View>
      </View>
      {groups.length === 0 && !loading ? (
        <EmptyState
          icon="calendar-outline"
          title="No schedule yet"
          subtitle="Register a project and phases to see the task schedule"
        />
      ) : (
        <FlatList
          data={rows}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (item.kind === 'header' ? renderHeader({ item }) : renderTask({ item }))}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <EmptyState icon="hourglass-outline" title="In progress..." subtitle="Loading schedule" />
          }
        />
      )}
    </SafeAreaView>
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
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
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
  listContent: { paddingHorizontal: spacing.lg, paddingBottom: 120, paddingTop: spacing.sm },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginTop: spacing.md,
    marginBottom: spacing.sm,
  },
  sectionTitle: {
    flex: 1,
    fontSize: 15,
    fontWeight: '700',
    color: GOLD,
    textAlign: 'right',
    writingDirection: 'rtl',
  },
  sectionCountPill: {
    backgroundColor: 'rgba(233,180,76,0.12)',
    borderRadius: radius.full,
    paddingHorizontal: spacing.sm,
    paddingVertical: 3,
  },
  sectionCount: { fontSize: 11, color: GOLD, fontWeight: '600' },
  taskTouch: { alignSelf: 'stretch' },
  taskCard: { marginBottom: spacing.sm },
  taskTopRow: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.sm },
  titleBlock: { flex: 1 },
  taskName: {
    fontSize: 15,
    fontWeight: '600',
    color: TEXT,
    textAlign: 'right',
    writingDirection: 'rtl',
  },
  taskRange: {
    fontSize: 11.5,
    color: MUTED,
    marginTop: 4,
    textAlign: 'right',
    writingDirection: 'rtl',
  },
  badge: { borderRadius: radius.full, paddingHorizontal: spacing.sm, paddingVertical: 4 },
  badgeText: { fontSize: 11, fontWeight: '700' },
  progressRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginTop: spacing.sm + 2,
  },
  progressTrack: {
    flex: 1,
    height: 5,
    borderRadius: 3,
    backgroundColor: 'rgba(255,255,255,0.07)',
    overflow: 'hidden',
  },
  progressFill: { height: '100%', borderRadius: 3 },
  progressText: { fontSize: 11, color: MUTED, minWidth: 44, textAlign: 'left' },
});
