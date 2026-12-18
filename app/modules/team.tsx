
import { DeleteButton } from '../../src/components/DeleteButton';
import React, { useState, useCallback, useMemo } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ScrollView, SafeAreaView, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { useFocusEffect } from '@react-navigation/native';
import { GlassCard, Modal, Input, Button, EmptyState, ScreenHeader } from '../../src/components';
import { darkColors } from '../../src/theme';
import { formatCurrency, formatJalaliDate, formatPhone } from '../../src/utils/format';
import { getDatabase } from '../../src/db/database';

import { getAllTeamMembers, createTeamMember } from '../../src/db/repositories/teamRepository';
import type { TeamMember } from '../../src/db/schema';

export default function TeamScreen() {
  const [members, setMembers] = useState<TeamMember[]>([]);
  const [modalVisible, setModalVisible] = useState(false);
  const [name, setName] = useState('');
  const [role, setRole] = useState('');
  const [phone, setPhone] = useState('');

  const loadData = useCallback(async () => {
    try { setMembers(await getAllTeamMembers()); } catch (e) { console.error(e); }
  }, []);

  useFocusEffect(useCallback(() => { loadData(); }, [loadData]));

  const handleSave = async () => {
    if (!name || !phone) return;
    try {
      await createTeamMember({ projectId: 1, name: name, role: role, phone: phone, salary: 0, status: 'active' });
      setModalVisible(false); setName(''); setRole(''); setPhone(''); loadData();
    } catch (e) { Alert.alert('خطا', 'خطا در ثبت عضو'); }
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScreenHeader title="تیم پروژه" />
      <View style={styles.content}>
        {members.length === 0 ? (
          <EmptyState icon="people-outline" title="عضوی اضافه نشده است" subtitle="اعضای تیم پروژه را برای مدیریت بهتر اضافه کنید" />
        ) : (
          <ScrollView contentContainerStyle={{ paddingBottom: 120 }}>
            {members.map((m) => (
              <GlassCard key={m.id} style={styles.card}>
<DeleteButton table="team_members" id={m.id} onDone={loadData} />
                <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                  <View style={styles.avatar}><Text style={styles.avatarText}>{m.name.charAt(0)}</Text></View>
                  <View>
                    <Text style={styles.cardTitle}>{m.name}</Text>
                    <Text style={styles.cardSub}>{m.role}</Text>
                    <Text style={styles.cardText}>{formatPhone(m.phone)}</Text>
                  </View>
                </View>
              </GlassCard>
            ))}
          </ScrollView>
        )}
      </View>
      <LinearGradient colors={[darkColors.primary, '#D4A03C']} style={styles.fab}>
        <TouchableOpacity style={styles.fabInner} onPress={() => setModalVisible(true)}>
          <Ionicons name="add" size={30} color="#000" />
        </TouchableOpacity>
      </LinearGradient>
      <Modal visible={modalVisible} onClose={() => setModalVisible(false)} title="عضو جدید">
        <View style={{ padding: 4 }}>
          <Input label="نام و نام خانوادگی" value={name} onChangeText={setName} />
          <Input label="نقش" value={role} onChangeText={setRole} />
          <Input label="شماره تماس" value={phone} onChangeText={setPhone} keyboardType="phone-pad" />
          <Button title="افزودن عضو" onPress={handleSave} style={{ marginTop: 20 }} />
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: darkColors.background },
  content: { flex: 1, paddingHorizontal: 20 },
  card: { marginBottom: 16, padding: 16 },
  avatar: { width: 40, height: 40, borderRadius: 20, backgroundColor: darkColors.primary + '20', alignItems: 'center', justifyContent: 'center', marginRight: 12 },
  avatarText: { color: darkColors.primary, fontWeight: 'bold' },
  cardTitle: { color: darkColors.text, fontSize: 16, fontWeight: 'bold' },
  cardSub: { color: darkColors.primary, fontSize: 14 },
  cardText: { color: darkColors.textMuted, fontSize: 12 },
  fab: { position: 'absolute', bottom: 30, right: 30, width: 60, height: 60, borderRadius: 30, justifyContent: 'center', alignItems: 'center', elevation: 8 },
  fabInner: { width: '100%', height: '100%', justifyContent: 'center', alignItems: 'center' },
});
