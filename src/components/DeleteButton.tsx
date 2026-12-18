import React from 'react';
import { Alert, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { deleteRow } from '../db/repositories/deleteRepository';
import { darkColors } from '../theme';

export function DeleteButton({ table, id, onDone }: { table: string; id: number; onDone: () => void }) {
  const ask = () => Alert.alert('حذف', 'این مورد حذف شود؟ این کار قابل بازگشت نیست.', [
    { text: 'انصراف', style: 'cancel' },
    { text: 'حذف', style: 'destructive', onPress: async () => {
      try { await deleteRow(table, id); onDone(); } catch { Alert.alert('خطا', 'حذف ناموفق بود.'); }
    } },
  ]);
  return (
    <TouchableOpacity accessibilityLabel="حذف" onPress={ask} hitSlop={12} style={{ position: 'absolute', top: 8, left: 8, zIndex: 2, padding: 6 }}>
      <Ionicons name="trash-outline" size={18} color={darkColors.danger} />
    </TouchableOpacity>
  );
}
