import { DeleteButton } from '../../src/components/DeleteButton';
import React, { useState, useCallback } from 'react';
import { Text, TouchableOpacity, StyleSheet, ScrollView, SafeAreaView, View, Alert } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { GlassCard, Modal, Input, Button, EmptyState, ScreenHeader } from '../../src/components';
import { darkColors, radius, spacing } from '../../src/theme';
import { getAllReports, getReportsByProjectId, createReport } from '../../src/db/repositories/reportRepository';
import { getAllProjects } from '../../src/db/repositories/projectRepository';
import type { Report, Project } from '../../src/db/schema';

const today = () => new Date().toISOString().slice(0, 10);

export default function ReportsScreen() {
  const [reports, setReports] = useState<Report[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [filter, setFilter] = useState(0);
  const [visible, setVisible] = useState(false);
  const [title, setTitle] = useState('');
  const [summary, setSummary] = useState('');
  const [date, setDate] = useState(today());
  const [projectId, setProjectId] = useState(0);

  const load = useCallback(async () => {
    try {
      setProjects(await getAllProjects());
      setReports(filter ? await getReportsByProjectId(filter) : await getAllReports());
    } catch (e) { console.error(e); }
  }, [filter]);

  useFocusEffect(useCallback(() => { load(); }, [load]));

  const save = async () => {
    if (!title || !summary || !date || !projectId) { Alert.alert('خطا', 'همه‌ی فیلدها و پروژه را وارد کنید'); return; }
    try {
      await createReport({ projectId, title, summary, createdAt: date, reportType: 'weekly' });
      setVisible(false); setTitle(''); setSummary(''); load();
    } catch (e) { Alert.alert('خطا', 'ثبت ناموفق'); }
  };

  const chips = (list: { id: number; name: string }[], value: number, onPick: (id: number) => void) => (
    <View style={styles.chips}>
      {list.map(p => (
        <TouchableOpacity key={p.id} onPress={() => onPick(p.id)} style={[styles.chip, value === p.id && styles.chipOn]}>
          <Text style={styles.text}>{p.name}</Text>
        </TouchableOpacity>
      ))}
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <ScreenHeader title="گزارش‌ها" showBack />
      <ScrollView contentContainerStyle={styles.content}>
        {chips([{ id: 0, name: 'همه' }, ...projects], filter, setFilter)}
        <Button title="ثبت گزارش جدید" onPress={() => setVisible(true)} />
        {reports.length === 0 ? (
          <EmptyState icon="bar-chart-outline" title="گزارشی ثبت نشده است" />
        ) : reports.map(r => (
          <GlassCard key={r.id} style={styles.card}>
<DeleteButton table="reports" id={r.id} onDone={load} />
            <Text style={styles.title}>{r.title}</Text>
            <Text style={styles.muted}>{projects.find(p => p.id === r.projectId)?.name} • {r.createdAt}</Text>
            <Text style={styles.text}>{r.summary}</Text>
          </GlassCard>
        ))}
      </ScrollView>
      <Modal visible={visible} onClose={() => setVisible(false)} title="گزارش جدید">
        <Input label="عنوان" value={title} onChangeText={setTitle} />
        {chips(projects, projectId, setProjectId)}
        <Input label="تاریخ" value={date} onChangeText={setDate} />
        <Input label="شرح" value={summary} onChangeText={setSummary} multiline />
        <Button title="ذخیره" onPress={save} />
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: darkColors.background },
  content: { padding: spacing.lg, paddingBottom: 80 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, marginBottom: spacing.md },
  chip: { padding: spacing.sm, borderRadius: radius.md, borderWidth: 1, borderColor: darkColors.cardBorder },
  chipOn: { backgroundColor: darkColors.primaryDark },
  card: { marginTop: spacing.md, padding: spacing.lg },
  title: { color: darkColors.text, fontWeight: '700', fontSize: 16, textAlign: 'right' },
  muted: { color: darkColors.textSecondary, fontSize: 12, textAlign: 'right' },
  text: { color: darkColors.text, textAlign: 'right' },
});
