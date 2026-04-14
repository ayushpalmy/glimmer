import { View, Text, StyleSheet, Pressable, ScrollView, Image, FlatList, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { COLORS, SPACING, RADII } from '../../src/theme';
import { api } from '../../src/api';
import { getUser } from '../../src/store';
import { Ionicons } from '@expo/vector-icons';
import { useState, useEffect, useCallback } from 'react';

export default function LooksScreen() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [looks, setLooks] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchLooks = useCallback(async () => {
    const u = await getUser();
    if (!u) { router.replace('/'); return; }
    setUser(u);
    setLoading(true);
    try {
      const data = await api.getLooks(u.id);
      setLooks(Array.isArray(data) ? data : []);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchLooks(); }, []);

  const isFree = user?.plan === 'free';

  const renderLook = ({ item }: { item: any }) => (
    <Pressable
      testID={`look-card-${item.id}`}
      style={({ pressed }) => [styles.lookCard, pressed && styles.btnPressed]}
      onPress={() => {
        router.push({
          pathname: '/result',
          params: {
            lookId: item.id,
            styleName: item.style_name,
            beforeImage: item.before_image,
            afterImage: item.after_image,
            plan: user?.plan || 'free',
          },
        });
      }}
    >
      <View style={styles.imageContainer}>
        <Image source={{ uri: item.after_image }} style={styles.lookImage} resizeMode="cover" />
        {isFree && (
          <View style={styles.blurOverlay}>
            <Ionicons name="lock-closed" size={24} color={COLORS.gold} />
            <Text style={styles.upgradeText}>Upgrade</Text>
          </View>
        )}
      </View>
      <View style={styles.lookInfo}>
        <Text style={styles.lookName} numberOfLines={1}>{item.style_name}</Text>
        <View style={styles.lookMeta}>
          <Text style={styles.lookDate}>{new Date(item.created_at).toLocaleDateString()}</Text>
          {!isFree && (
            <Ionicons name="download-outline" size={16} color={COLORS.gold} />
          )}
        </View>
      </View>
    </Pressable>
  );

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.heading}>My Looks</Text>
      </View>

      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color={COLORS.gold} />
        </View>
      ) : looks.length === 0 ? (
        <View style={styles.center}>
          <Ionicons name="images-outline" size={64} color={COLORS.border} />
          <Text style={styles.emptyTitle}>Your looks will appear here</Text>
          <Pressable
            testID="first-look-button"
            style={({ pressed }) => [styles.ctaBtn, pressed && styles.btnPressed]}
            onPress={() => router.push('/(tabs)/home')}
          >
            <Text style={styles.ctaBtnText}>Generate your first look →</Text>
          </Pressable>
        </View>
      ) : (
        <FlatList
          data={looks}
          renderItem={renderLook}
          keyExtractor={item => item.id}
          numColumns={2}
          contentContainerStyle={styles.grid}
          columnWrapperStyle={styles.row}
          showsVerticalScrollIndicator={false}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.background },
  header: {
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.md,
  },
  heading: {
    fontFamily: 'PlayfairDisplay_700Bold',
    fontSize: 28,
    color: COLORS.white,
  },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: SPACING.xl,
  },
  emptyTitle: {
    fontFamily: 'DMSans_500Medium',
    fontSize: 16,
    color: COLORS.grey,
    marginTop: SPACING.lg,
    marginBottom: SPACING.lg,
  },
  ctaBtn: {
    backgroundColor: COLORS.gold,
    borderRadius: RADII.full,
    paddingVertical: 14,
    paddingHorizontal: SPACING.xl,
    shadowColor: COLORS.gold,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 8,
  },
  ctaBtnText: {
    fontFamily: 'DMSans_600SemiBold',
    fontSize: 15,
    color: COLORS.background,
  },
  grid: {
    paddingHorizontal: SPACING.lg,
    paddingBottom: SPACING.xl,
  },
  row: {
    justifyContent: 'space-between',
    marginBottom: SPACING.md,
  },
  lookCard: {
    width: '48%',
    backgroundColor: COLORS.surface,
    borderRadius: RADII.md,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  imageContainer: {
    height: 160,
    position: 'relative',
  },
  lookImage: {
    width: '100%',
    height: '100%',
  },
  blurOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(13,13,13,0.8)',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  upgradeText: {
    fontFamily: 'DMSans_600SemiBold',
    fontSize: 12,
    color: COLORS.gold,
  },
  lookInfo: {
    padding: SPACING.sm,
  },
  lookName: {
    fontFamily: 'DMSans_500Medium',
    fontSize: 13,
    color: COLORS.white,
  },
  lookMeta: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 4,
  },
  lookDate: {
    fontFamily: 'DMSans_400Regular',
    fontSize: 11,
    color: COLORS.grey,
  },
  btnPressed: { transform: [{ scale: 0.97 }], opacity: 0.9 },
});
