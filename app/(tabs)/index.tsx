import React, { useCallback, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  TouchableOpacity,
  Dimensions,
} from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { GlassCard, ProgressRing, KPICard } from '../../src/components';
import { darkColors, radius, spacing, shadow } from '../../src/theme';
import { formatCurrency, formatProgress, formatJalaliDate, toPersianNum } from '../../src/utils/format';
import { getAllProjects } from '../../src/db/repositories/projectRepository';
import { getAllIncidents } from '../../src/db/repositories/hseRepository';
import type { Project, HseIncident } from '../../src/db/schema';

const { width } = Dimensions.get('window');

export default function DashboardScreen() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [incidents, setIncidents] = useState<HseIncident[]>([]);
  const [loading, setLoading] = useState(true);

  const loadData = useCallback(async () => {
    try {
      const [projectsData, incidentsData] = await Promise.all([
        getAllProjects(),
        getAllIncidents(),
      ]);
      setProjects(projectsData);
      setIncidents(incidentsData);
    } catch (err) {
      console.warn('Dashboard load error:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [loadData])
  );

  // Compute overall progress from projects
  const overallProgress = projects.length > 0
    ? projects.reduce((sum, p) => sum + p.progress, 0) / projects.length
    : 0;

  // Total budget spent
  const totalBudget = projects.reduce((sum, p) => sum + p.spent, 0);

  // Remaining tasks (projects not completed)
  const remainingTasks = projects.filter(p => p.status !== 'completed').length;

  // Open alerts (incidents with open status)
  const openAlerts = incidents.filter(i => i.status === 'open');

  const todayDate = new Date().toLocaleDateString('fa-IR');

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.contentContainer}
        showsVerticalScrollIndicator={false}
      >
        {/* Top greeting row */}
        <View style={styles.topRow}>
          <View style={styles.greetingBlock}>
            <Text style={styles.greeting}>سلام، رایان 👋</Text>
            <Text style={styles.subtitle}>مدیریت پروژه‌های ساخت‌وساز شما</Text>
          </View>
          <View style={styles.dateChip}>
            <Ionicons name="calendar-outline" size={14} color={darkColors.primary} />
            <Text style={styles.dateText}>{toPersianNum(todayDate)}</Text>
          </View>
        </View>

        {/* Hero Progress Ring */}
        <GlassCard style={styles.heroCard} variant="elevated">
          <View style={styles.heroRow}>
            <ProgressRing progress={overallProgress} size={110} strokeWidth={10} showLabel />
            <View style={styles.heroInfo}>
              <Text style={styles.heroTitle}>پیشرفت کلی پروژه‌ها</Text>
              <Text style={styles.heroValue}>{formatProgress(overallProgress)}</Text>
              <View style={styles.projectCountRow}>
                <Ionicons name="business-outline" size={16} color={darkColors.primary} />
                <Text style={styles.projectCountText}>
                  {toPersianNum(projects.length)} پروژه فعال
                </Text>
              </View>
            </View>
          </View>
        </GlassCard>

        {/* 2x2 KPI Grid */}
        <View style={styles.kpiGrid}>
          <View style={styles.kpiRow}>
            <KPICard
              title="هزینه کل"
              value={formatCurrency(totalBudget)}
              icon="cash-outline"
              trend="up"
              trendValue="+"
            />
            <KPICard
              title="میانگین پیشرفت"
              value={formatProgress(overallProgress)}
              icon="trending-up-outline"
            />
          </View>
          <View style={styles.kpiRow}>
            <KPICard
              title="تسک‌های باقیمانده"
              value={toPersianNum(remainingTasks)}
              icon="list-outline"
            />
            <KPICard
              title="هشدارها"
              value={toPersianNum(openAlerts.length)}
              icon="alert-circle-outline"
              trend={openAlerts.length > 0 ? 'up' : 'neutral'}
              trendValue={openAlerts.length > 0 ? toPersianNum(openAlerts.length) : undefined}
            />
          </View>
        </View>

        {/* Quick Actions */}
        <Text style={styles.sectionTitle}>دسترسی سریع</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chipsScroll}>
          <View style={styles.chipsRow}>
            <TouchableOpacity
              style={styles.chip}
              onPress={() => router.push('/modules/budget')}
              activeOpacity={0.7}
            >
              <Ionicons name="calculator-outline" size={20} color={darkColors.primary} />
              <Text style={styles.chipText}>بودجه</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.chip}
              onPress={() => router.push('/modules/hse')}
              activeOpacity={0.7}
            >
              <Ionicons name="shield-checkmark-outline" size={20} color={darkColors.primary} />
              <Text style={styles.chipText}>HSE</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.chip}
              onPress={() => router.push('/modules/reports')}
              activeOpacity={0.7}
            >
              <Ionicons name="bar-chart-outline" size={20} color={darkColors.primary} />
              <Text style={styles.chipText}>گزارش‌ها</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.chip}
              onPress={() => router.push('/modules/assistant')}
              activeOpacity={0.7}
            >
              <Ionicons name="chatbubbles-outline" size={20} color={darkColors.primary} />
              <Text style={styles.chipText}>دستیار</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>

        {/* Alerts Section */}
        <Text style={styles.sectionTitle}>هشدارها و اعلان‌ها</Text>
        <GlassCard style={styles.alertsCard}>
          {openAlerts.length === 0 ? (
            <View style={styles.noAlerts}>
              <Ionicons name="checkmark-circle-outline" size={32} color={darkColors.success} />
              <Text style={styles.noAlertsText}>هیچ هشداری وجود ندارد</Text>
            </View>
          ) : (
            openAlerts.slice(0, 5).map((alert, idx) => (
              <TouchableOpacity
                key={alert.id}
                style={[styles.alertRow, idx < openAlerts.length - 1 && styles.alertRowBorder]}
                activeOpacity={0.7}
                onPress={() => router.push('/modules/hse')}
              >
                <View style={styles.alertDot} />
                <View style={styles.alertContent}>
                  <Text style={styles.alertTitle} numberOfLines={1}>
                    {alert.description || alert.type}
                  </Text>
                  <Text style={styles.alertMeta}>
                    {alert.type === 'accident' ? 'حادثه' : alert.type === 'near_miss' ? 'شبه‌حادثه' : alert.type === 'violation' ? 'تخلف' : 'بازرسی'}
                    {' • '}
                    شدت: {alert.severity === 'high' || alert.severity === 'critical' ? 'بالا' : alert.severity === 'medium' ? 'متوسط' : 'کم'}
                  </Text>
                </View>
                <Ionicons name="chevron-back" size={18} color={darkColors.textMuted} />
              </TouchableOpacity>
            ))
          )}
        </GlassCard>

        {/* Projects Overview */}
        <Text style={styles.sectionTitle}>آخرین پروژه‌ها</Text>
        {projects.slice(0, 3).map((project) => (
          <TouchableOpacity
            key={project.id}
            activeOpacity={0.7}
            onPress={() => router.push(`/project/${project.id}`)}
          >
            <GlassCard style={styles.projectCard}>
              <View style={styles.projectHeader}>
                <View style={styles.projectInfo}>
                  <Text style={styles.projectName} numberOfLines={1}>
                    {project.name}
                  </Text>
                  <Text style={styles.projectAddress} numberOfLines={1}>
                    {project.address}
                  </Text>
                </View>
                <View
                  style={[
                    styles.statusBadge,
                    {
                      backgroundColor:
                        project.status === 'active'
                          ? 'rgba(34,197,94,0.15)'
                          : project.status === 'paused'
                          ? 'rgba(245,158,11,0.15)'
                          : 'rgba(59,130,246,0.15)',
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.statusText,
                      {
                        color:
                          project.status === 'active'
                            ? darkColors.success
                            : project.status === 'paused'
                            ? darkColors.warning
                            : darkColors.info,
                      },
                    ]}
                  >
                    {project.status === 'active' ? 'فعال' : project.status === 'paused' ? 'متوقف' : 'تکمیل'}
                  </Text>
                </View>
              </View>
              <View style={styles.progressTrack}>
                <View
                  style={[
                    styles.progressFill,
                    { width: `${Math.min(project.progress, 100)}%` },
                  ]}
                />
              </View>
              <View style={styles.projectFooter}>
                <Text style={styles.projectBudget}>
                  بودجه: {formatCurrency(project.budget)}
                </Text>
                <Text style={styles.projectProgress}>
                  پیشرفت: {formatProgress(project.progress)}
                </Text>
              </View>
            </GlassCard>
          </TouchableOpacity>
        ))}

        {/* Bottom padding for floating tab bar */}
        <View style={{ height: 110 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#0B0F14',
  },
  container: {
    flex: 1,
  },
  contentContainer: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.xl,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: spacing.lg,
  },
  greetingBlock: {
    flex: 1,
  },
  greeting: {
    fontSize: 24,
    fontWeight: '700',
    color: darkColors.text,
    writingDirection: 'rtl' as const,
    textAlign: 'right',
  },
  subtitle: {
    fontSize: 13,
    color: darkColors.textSecondary,
    marginTop: 4,
    writingDirection: 'rtl' as const,
    textAlign: 'right',
  },
  dateChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(233,180,76,0.12)',
    borderRadius: radius.full,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    gap: 6,
    borderWidth: 1,
    borderColor: 'rgba(233,180,76,0.25)',
  },
  dateText: {
    fontSize: 12,
    color: darkColors.primary,
    fontWeight: '600',
  },
  heroCard: {
    marginBottom: spacing.lg,
  },
  heroRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.lg,
  },
  heroInfo: {
    flex: 1,
    gap: 4,
  },
  heroTitle: {
    fontSize: 14,
    color: darkColors.textSecondary,
    writingDirection: 'rtl' as const,
    textAlign: 'right',
  },
  heroValue: {
    fontSize: 28,
    fontWeight: '700',
    color: darkColors.primary,
  },
  projectCountRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 4,
  },
  projectCountText: {
    fontSize: 13,
    color: darkColors.textSecondary,
    writingDirection: 'rtl' as const,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: darkColors.text,
    marginBottom: spacing.md,
    marginTop: spacing.md,
    writingDirection: 'rtl' as const,
    textAlign: 'right',
  },
  kpiGrid: {
    gap: spacing.sm,
    marginBottom: spacing.lg,
  },
  kpiRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  chipsScroll: {
    marginHorizontal: -spacing.lg,
    marginBottom: spacing.lg,
  },
  chipsRow: {
    flexDirection: 'row',
    gap: spacing.sm,
    paddingHorizontal: spacing.lg,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: darkColors.surface,
    borderWidth: 1,
    borderColor: darkColors.cardBorder,
    borderRadius: radius.full,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm + 2,
  },
  chipText: {
    fontSize: 13,
    fontWeight: '600',
    color: darkColors.text,
  },
  alertsCard: {
    padding: 0,
    overflow: 'hidden',
  },
  noAlerts: {
    alignItems: 'center',
    paddingVertical: spacing.xl,
    gap: spacing.sm,
  },
  noAlertsText: {
    fontSize: 14,
    color: darkColors.success,
    writingDirection: 'rtl' as const,
    textAlign: 'right',
  },
  alertRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.md,
    gap: spacing.md,
  },
  alertRowBorder: {
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.06)',
  },
  alertDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: darkColors.primary,
  },
  alertContent: {
    flex: 1,
  },
  alertTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: darkColors.text,
    writingDirection: 'rtl' as const,
    textAlign: 'right',
  },
  alertMeta: {
    fontSize: 12,
    color: darkColors.textMuted,
    marginTop: 2,
    writingDirection: 'rtl' as const,
  },
  projectCard: {
    marginBottom: 0,
  },
  projectHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: spacing.sm,
  },
  projectInfo: {
    flex: 1,
  },
  projectName: {
    fontSize: 15,
    fontWeight: '700',
    color: darkColors.text,
    writingDirection: 'rtl' as const,
    textAlign: 'right',
  },
  projectAddress: {
    fontSize: 12,
    color: darkColors.textMuted,
    marginTop: 2,
    writingDirection: 'rtl' as const,
    textAlign: 'right',
  },
  statusBadge: {
    paddingHorizontal: spacing.sm + 2,
    paddingVertical: 3,
    borderRadius: radius.full,
  },
  statusText: {
    fontSize: 11,
    fontWeight: '700',
  },
  progressTrack: {
    height: 6,
    backgroundColor: darkColors.surfaceAlt,
    borderRadius: 3,
    marginTop: spacing.sm,
    overflow: 'hidden',
  },
  progressFill: {
    height: 6,
    backgroundColor: darkColors.primary,
    borderRadius: 3,
  },
  projectFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: spacing.sm,
  },
  projectBudget: {
    fontSize: 12,
    color: darkColors.textSecondary,
  },
  projectProgress: {
    fontSize: 12,
    color: darkColors.textSecondary,
  },
});
