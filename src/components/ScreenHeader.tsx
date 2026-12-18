import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { darkColors, spacing } from '../theme';

interface ScreenHeaderProps {
  title: string;
  showBack?: boolean;
  actionIcon?: keyof typeof Ionicons.glyphMap;
  onActionPress?: () => void;
}

export function ScreenHeader({ title, showBack = false, actionIcon, onActionPress }: ScreenHeaderProps) {
  return (
    <View style={styles.container}>
      {showBack && (
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="arrow-forward" size={24} color={darkColors.text} />
        </TouchableOpacity>
      )}
      <Text style={styles.title} numberOfLines={1}>{title}</Text>
      {actionIcon && onActionPress && (
        <TouchableOpacity onPress={onActionPress} style={styles.actionButton}>
          <Ionicons name={actionIcon} size={24} color={darkColors.primary} />
        </TouchableOpacity>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    backgroundColor: darkColors.background,
    borderBottomWidth: 1,
    borderBottomColor: darkColors.cardBorder,
  },
  backButton: {
    padding: spacing.sm,
  },
  title: {
    flex: 1,
    fontSize: 20,
    fontWeight: '700',
    color: darkColors.text,
    textAlign: 'center',
  },
  actionButton: {
    padding: spacing.sm,
  },
});
