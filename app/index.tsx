import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Animated, Dimensions, SafeAreaView } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { KheiraeiLogo } from '../src/components/KheiraeiLogo';
import { REQUIRE_LOGIN } from '../src/config';
import { getSession } from '../src/services/session';
import * as LocalAuth from 'expo-local-authentication';
import { TouchableOpacity } from 'react-native';
import { Button } from '../src/components';
import { BlueprintBackground } from '../src/components';
import { darkColors, spacing, radius } from '../src/theme';

const { width, height } = Dimensions.get('window');

export default function LandingScreen() {
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(50)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 800,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 800,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  const [locked, setLocked] = React.useState(false);
  const unlock = React.useCallback(async () => {
    if (!REQUIRE_LOGIN) return;
    const s = await getSession();
    if (!s) { router.replace('/login'); return; }
    const ok = (await LocalAuth.hasHardwareAsync()) && (await LocalAuth.isEnrolledAsync());
    if (!ok) { setLocked(false); return; } // no biometrics on this phone: the SMS login is the gate
    const r = await LocalAuth.authenticateAsync({ promptMessage: 'ورود به سازه', cancelLabel: 'انصراف' });
    setLocked(!r.success);
  }, []);
  useEffect(() => { unlock(); }, [unlock]);

  if (locked) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: 16 }}>
          <KheiraeiLogo size={90} />
          <TouchableOpacity onPress={unlock}><Text style={{ color: darkColors.primary, fontSize: 16 }}>باز کردن قفل</Text></TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <LinearGradient
        colors={['#0B0F14', '#131A24', '#0B0F14']}
        style={styles.gradient}
      >
        <BlueprintBackground />
        <Animated.View
          style={[
            styles.content,
            {
              opacity: fadeAnim,
              transform: [{ translateY: slideAnim }],
            },
          ]}
        >
          <View style={styles.hero}>
            <KheiraeiLogo size={110} />
            <Text style={styles.title}>سازه</Text>
            <Text style={styles.subtitle}>
              مدیریت هوشمند ساخت‌وساز{'\n'}کاملاً آفلاین
            </Text>
          </View>

          <View style={styles.features}>
            <View style={styles.chip}>
              <Ionicons name="analytics" size={20} color={darkColors.primary} />
              <Text style={styles.chipText}>مدیریت پروژه</Text>
            </View>
            <View style={styles.chip}>
              <Ionicons name="cube" size={20} color={darkColors.primary} />
              <Text style={styles.chipText}>مدیریت متریال</Text>
            </View>
            <View style={styles.chip}>
              <Ionicons name="time" size={20} color={darkColors.primary} />
              <Text style={styles.chipText}>زمان‌بندی هوشمند</Text>
            </View>
          </View>

          <Button
            title="ورود به اپلیکیشن"
            onPress={() => router.replace('/(tabs)')}
            variant="primary"
            size="large"
            style={styles.button}
          />
        </Animated.View>
      </LinearGradient>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: darkColors.background,
  },
  gradient: {
    flex: 1,
  },
  content: {
    flex: 1,
    justifyContent: 'space-between',
    padding: spacing.xxl,
  },
  hero: {
    alignItems: 'center',
    marginTop: height * 0.15,
  },
  title: {
    fontSize: 42,
    fontWeight: '700',
    color: darkColors.primary,
    marginBottom: spacing.md,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 16,
    color: darkColors.textSecondary,
    textAlign: 'center',
    lineHeight: 24,
  },
  features: {
    gap: spacing.md,
    marginBottom: spacing.xxl,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: darkColors.glass,
    borderWidth: 1,
    borderColor: darkColors.glassBorder,
    borderRadius: radius.full,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    gap: spacing.sm,
  },
  chipText: {
    fontSize: 14,
    color: darkColors.text,
    fontWeight: '500',
  },
  button: {
    width: '100%',
  },
});
