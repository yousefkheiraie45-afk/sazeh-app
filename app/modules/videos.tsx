import React, { useCallback, useEffect, useState } from 'react';
import { View, Text, Image, FlatList, StyleSheet, SafeAreaView, TouchableOpacity, RefreshControl, Linking } from 'react-native';
import { GlassCard, ScreenHeader } from '../../src/components';
import { darkColors, radius, spacing } from '../../src/theme';
import { fetchVideos, Video } from '../../src/services/api';

export default function VideosScreen() {
  const [videos, setVideos] = useState<Video[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setLoading(true); setError('');
    try { setVideos(await fetchVideos()); }
    catch (e: any) { setError(e.message === 'NOT_CONFIGURED' ? 'آدرس سرور ویدیو هنوز تنظیم نشده است.' : 'دریافت ویدیوها ممکن نشد. ممکن است یوتیوب نیاز به VPN داشته باشد.'); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { load(); }, [load]);

  return (
    <SafeAreaView style={styles.container}>
      <ScreenHeader title="ویدیوهای ساختمانی" showBack />
      {error ? <Text style={styles.error}>{error}</Text> : null}
      <FlatList
        data={videos}
        keyExtractor={v => v.id}
        contentContainerStyle={styles.content}
        refreshControl={<RefreshControl refreshing={loading} onRefresh={load} tintColor={darkColors.primary} />}
        renderItem={({ item }) => (
          <TouchableOpacity onPress={() => Linking.openURL('https://www.youtube.com/watch?v=' + item.id)}>
            <GlassCard style={styles.card}>
              <Image source={{ uri: item.thumb }} style={styles.thumb} />
              <View style={styles.info}>
                <Text style={styles.title} numberOfLines={2}>{item.title}</Text>
                <Text style={styles.muted}>{item.channel} • {new Date(item.publishedAt).toLocaleDateString('fa-IR')}</Text>
              </View>
            </GlassCard>
          </TouchableOpacity>
        )}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: darkColors.background },
  content: { padding: spacing.lg, gap: spacing.md, paddingBottom: 80 },
  card: { overflow: 'hidden' },
  thumb: { width: '100%', height: 190, backgroundColor: darkColors.surfaceAlt },
  info: { padding: spacing.md, gap: 4 },
  title: { color: darkColors.text, fontWeight: '700', textAlign: 'right' },
  muted: { color: darkColors.textSecondary, fontSize: 12, textAlign: 'right' },
  error: { color: darkColors.warning, textAlign: 'center', padding: spacing.lg },
});
