import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  SafeAreaView,
} from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { GlassCard, EmptyState, Input, Button, Modal } from '../../src/components';
import { darkColors, radius, spacing, shadow } from '../../src/theme';
import { formatCurrency, formatProgress, toPersianNum } from '../../src/utils/format';
import { getAllProjects, createProject } from '../../src/db/repositories/projectRepository';
import type { Project } from '../../src/db/schema';

export default function ProjectsScreen() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [modalVisible, setModalVisible] = useState(false);
  const [formName, setFormName] = useState('');
  const [formAddress, setFormAddress] = useState('');
  const [formFloors, setFormFloors] = useState('');
  const [formBudget, setFormBudget] = useState('');
  const [saving, setSaving] = useState(false);

  const loadProjects = useCallback(async () => {
    try {
      const data = await getAllProjects();
      setProjects(data);
    } catch (err) {
      console.warn('Projects load error:', err);
    }
  }, []);

  const handleCreateProject = async () => {
    if (!formName.trim()) return;
    setSaving(true);
    try {
      await createProject({
        name: formName.trim(),
        address: formAddress.trim(),
        clientName: '',
        startDate: new Date().toISOString().split('T')[0],
        endDate: '',
        budget: parseInt(formBudget) || 0,
        spent: 0,
        progress: 0,
        status: 'active',
        floors: parseInt(formFloors) || 0,
        area: 0,
      });
      setModalVisible(false);
      setFormName('');
      setFormAddress('');
      setFormFloors('');
      setFormBudget('');
      loadProjects();
    } catch (err) {
      console.warn('Create project error:', err);
    } finally {
      setSaving(false);
    }
  };

  const renderItem = ({ item }: { item: Project }) => (
    <TouchableOpacity
      style={styles.projectCard}
      onPress={() => router.push(`/project/${item.id}`)}
      activeOpacity={0.7}
    >
      <GlassCard style={styles.cardInner}>
        <View style={styles.cardHeader}>
          <View style={styles.cardTitleBlock}>
            <Text style={styles.projectName} numberOfLines={1}>
              {item.name}
            </Text>
            <Text style={styles.projectLocation} numberOfLines={1}>
              {item.address}
            </Text>
          </View>
          <View
            style={[
              styles.statusBadge,
              {
                backgroundColor:
                  item.status === 'active'
                    ? 'rgba(34,197,94,0.15)'
                    : item.status === 'paused'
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
                    item.status === 'active'
                      ? darkColors.success
                      : item.status === 'paused'
                      ? darkColors.warning
                      : darkColors.info,
                },
              ]}
            >
              {item.status === 'active' ? 'فعال' : item.status === 'paused' ? 'متوقف' : 'تکمیل'}
            </Text>
          </View>
        </View>

        <View style={styles.progressSection}>
          <View style={styles.progressTrack}>
            <View
              style={[
                styles.progressFill,
                { width: `${Math.min(item.progress, 100)}%` },
              ]}
            />
          </View>
          <Text style={styles.progressLabel}>{formatProgress(item.progress)}</Text>
        </View>

        <View style={styles.cardFooter}>
          <View style={styles.footerItem}>
            <Ionicons name="layers-outline" size={14} color={darkColors.textMuted} />
            <Text style={styles.footerText}>
              {toPersianNum(item.floors)} طبقه
            </Text>
          </View>
          <View style={styles.footerItem}>
            <Ionicons name="cash-outline" size={14} color={darkColors.textMuted} />
            <Text style={styles.footerText}>
              {formatCurrency(item.budget)}
            </Text>
          </View>
        </View>
      </GlassCard>
    </TouchableOpacity>
  );

  const ListEmpty = () => (
    <View style={styles.emptyContainer}>
      <EmptyState
        icon="business-outline"
        title="هنوز پروژه‌ای ثبت نشده"
        subtitle="برای شروع، روی دکمه + بزنید"
        actionLabel="افزودن پروژه"
        onActionPress={() => setModalVisible(true)}
      />
    </View>
  );

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>پروژه‌ها</Text>
        <Text style={styles.headerCount}>
          {toPersianNum(projects.length)} مورد
        </Text>
      </View>

      <FlatList
        data={projects}
        keyExtractor={(item) => String(item.id)}
        renderItem={renderItem}
        ListEmptyComponent={ListEmpty}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
      />

      {/* FAB Button */}
      <TouchableOpacity
        style={styles.fab}
        onPress={() => setModalVisible(true)}
        activeOpacity={0.8}
      >
        <Ionicons name="add" size={28} color={darkColors.background} />
      </TouchableOpacity>

      {/* Add Project Modal */}
      <Modal
        visible={modalVisible}
        onClose={() => setModalVisible(false)}
        title="افزودن پروژه جدید"
      >
        <View style={styles.modalContent}>
          <Input
            label="نام پروژه"
            placeholder="مثلاً: بازسازی خانه الف"
            value={formName}
            onChangeText={setFormName}
            icon="business-outline"
          />
          <Input
            label="موقعیت"
            placeholder="آدرس پروژه"
            value={formAddress}
            onChangeText={setFormAddress}
            icon="location-outline"
          />
          <Input
            label="تعداد طبقات"
            placeholder="0"
            value={formFloors}
            onChangeText={setFormFloors}
            icon="layers-outline"
            keyboardType="numeric"
          />
          <Input
            label="بودجه"
            placeholder="0"
            value={formBudget}
            onChangeText={setFormBudget}
            icon="cash-outline"
            keyboardType="numeric"
          />

          <Button
            title={saving ? 'در حال ذخیره...' : 'ذخیره پروژه'}
            onPress={handleCreateProject}
            variant="primary"
            size="large"
            disabled={saving || !formName.trim()}
            style={styles.saveButton}
          />
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#0B0F14',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: darkColors.cardBorder,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: darkColors.text,
    writingDirection: 'rtl' as const,
    textAlign: 'right',
  },
  headerCount: {
    fontSize: 13,
    color: darkColors.textSecondary,
  },
  listContent: {
    paddingHorizontal: spacing.lg,
    paddingBottom: 110,
  },
  cardInner: {
    marginBottom: spacing.sm,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: spacing.sm,
  },
  cardTitleBlock: {
    flex: 1,
    paddingLeft: spacing.sm,
  },
  projectName: {
    fontSize: 16,
    fontWeight: '700',
    color: darkColors.text,
    writingDirection: 'rtl' as const,
    textAlign: 'right',
  },
  projectLocation: {
    fontSize: 12,
    color: darkColors.textMuted,
    marginTop: 4,
    writingDirection: 'rtl' as const,
    textAlign: 'right',
  },
  statusBadge: {
    paddingHorizontal: spacing.sm,
    paddingVertical: 4,
    borderRadius: radius.full,
  },
  statusText: {
    fontSize: 11,
    fontWeight: '700',
    writingDirection: 'rtl' as const,
  },
  progressSection: {
    marginTop: spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  progressTrack: {
    flex: 1,
    height: 6,
    backgroundColor: darkColors.surfaceAlt,
    borderRadius: 3,
    overflow: 'hidden',
  },
  progressFill: {
    height: 6,
    backgroundColor: darkColors.primary,
    borderRadius: 3,
  },
  progressLabel: {
    fontSize: 12,
    color: darkColors.textSecondary,
    fontWeight: '600',
    minWidth: 40,
    textAlign: 'right',
  },
  modalContent: {
    paddingBottom: spacing.lg,
  },
  saveButton: {
    marginTop: spacing.lg,
  },
  fab: {
    position: 'absolute',
    bottom: 100,
    right: spacing.lg,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: darkColors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    ...shadow.glow,
  },
});
