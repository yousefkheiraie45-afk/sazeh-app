import React, { useEffect, useState } from 'react';
import { View, Text, ActivityIndicator, StyleSheet, I18nManager } from 'react-native';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { initDatabase } from '../src/db/database';
import { KheiraeiLogo } from '../src/components/KheiraeiLogo';
import { darkColors } from '../src/theme';

I18nManager.allowRTL(true);
I18nManager.forceRTL(true);

export default function RootLayout() {
  const [dbReady, setDbReady] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    initDatabase()
      .then(() => setDbReady(true))
      .catch((err) => setError(err.message));
  }, []);

  if (error) {
    return (
      <View style={styles.loading}>
        <Text style={styles.errorText}>خطا در بارگذاری دیتابیس</Text>
        <Text style={styles.errorSubtext}>{error}</Text>
      </View>
    );
  }

  if (!dbReady) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator size="large" color={darkColors.primary} />
        <KheiraeiLogo size={84} />
        <Text style={styles.loadingText}>سازه</Text>
        <Text style={styles.loadingSubtext}>در حال آماده‌سازی...</Text>
      </View>
    );
  }

  return (
    <>
      <StatusBar style="light" />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: '#0B0F14' },
        }}
      />
    </>
  );
}

const styles = StyleSheet.create({
  loading: {
    flex: 1,
    backgroundColor: darkColors.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  loadingText: {
    fontSize: 24,
    fontWeight: '700',
    color: darkColors.primary,
    marginTop: 16,
  },
  loadingSubtext: {
    fontSize: 14,
    color: darkColors.textSecondary,
    marginTop: 8,
  },
  errorText: {
    fontSize: 18,
    fontWeight: '700',
    color: darkColors.danger,
  },
  errorSubtext: {
    fontSize: 14,
    color: darkColors.textMuted,
    marginTop: 8,
    textAlign: 'center',
    paddingHorizontal: 32,
  },
});
