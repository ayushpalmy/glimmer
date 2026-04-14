import { View, Text, StyleSheet, Pressable, ScrollView, Image, Animated, Share, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { COLORS, SPACING, RADII } from '../src/theme';
import { Ionicons } from '@expo/vector-icons';
import { useState, useEffect, useRef, useCallback } from 'react';

const LOADING_MESSAGES = [
  'Analyzing your features...',
  'Applying your look...',
  'Adding finishing touches...',
  'Almost ready... ✨',
];

export default function ResultScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{
    lookId: string;
    styleName: string;
    beforeImage: string;
    afterImage: string;
    plan: string;
  }>();

  const [loading, setLoading] = useState(true);
  const [msgIndex, setMsgIndex] = useState(0);
  const [sliderPos, setSliderPos] = useState(0.5);
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const isFree = params.plan === 'free';

  // Loading simulation
  useEffect(() => {
    const interval = setInterval(() => {
      setMsgIndex(prev => {
        if (prev >= LOADING_MESSAGES.length - 1) {
          clearInterval(interval);
          setTimeout(() => setLoading(false), 800);
          return prev;
        }
        return prev + 1;
      });
    }, 1500);

    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (!loading) {
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 400,
        useNativeDriver: true,
      }).start();
    }
  }, [loading]);

  const handleShare = useCallback(async () => {
    try {
      await Share.share({
        message: `Check out my ${params.styleName} look on Glimmer! ✨`,
      });
    } catch (e) {
      console.error(e);
    }
  }, [params.styleName]);

  const handleDownload = useCallback(() => {
    if (isFree) return;
    // Mock download
  }, [isFree]);

  if (loading) {
    return (
      <SafeAreaView style={styles.safe}>
        <View style={styles.loadingContainer}>
          <View style={styles.loadingSpinner}>
            <Ionicons name="sparkles" size={40} color={COLORS.gold} />
          </View>
          <Text style={styles.loadingMsg}>{LOADING_MESSAGES[msgIndex]}</Text>
          <View style={styles.progressBar}>
            <View style={[styles.progressFill, { width: `${((msgIndex + 1) / LOADING_MESSAGES.length) * 100}%` }]} />
          </View>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safe}>
      <Animated.ScrollView
        style={{ opacity: fadeAnim }}
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
      >
        {/* Back button */}
        <Pressable
          testID="result-back-button"
          style={styles.backBtn}
          onPress={() => router.back()}
        >
          <Ionicons name="arrow-back" size={24} color={COLORS.white} />
        </Pressable>

        {/* Before/After Slider */}
        <View style={styles.sliderContainer}>
          <Image
            source={{ uri: params.beforeImage }}
            style={styles.sliderImage}
            resizeMode="cover"
          />
          <View style={[styles.afterOverlay, { width: `${sliderPos * 100}%` }]}>
            <Image
              source={{ uri: params.afterImage }}
              style={[styles.sliderImage, styles.afterImage]}
              resizeMode="cover"
            />
          </View>

          {/* Divider line */}
          <View style={[styles.dividerLine, { left: `${sliderPos * 100}%` }]}>
            <View style={styles.dividerHandle}>
              <Ionicons name="swap-horizontal" size={16} color={COLORS.background} />
            </View>
          </View>

          {/* Labels */}
          <View style={styles.labelBefore}>
            <Text style={styles.labelText}>Before</Text>
          </View>
          <View style={styles.labelAfter}>
            <Text style={styles.labelText}>After</Text>
          </View>

          {/* Touch area for slider */}
          <Pressable
            style={StyleSheet.absoluteFill}
            onPress={(e) => {
              const x = (e as any).nativeEvent?.locationX;
              if (x !== undefined) {
                setSliderPos(Math.max(0.05, Math.min(0.95, x / 350)));
              }
            }}
          />

          {/* Free user blur overlay */}
          {isFree && (
            <View style={styles.blurOverlay}>
              <Ionicons name="lock-closed" size={32} color={COLORS.gold} />
              <Text style={styles.blurTitle}>Unlock this look</Text>
              <Text style={styles.blurSubtitle}>Upgrade to Starter</Text>
              <Pressable
                testID="upgrade-from-result"
                style={({ pressed }) => [styles.unlockBtn, pressed && styles.btnPressed]}
                onPress={() => router.push('/(tabs)/plans')}
              >
                <Text style={styles.unlockBtnText}>See your result clearly → View Plans</Text>
              </Pressable>
            </View>
          )}
        </View>

        {/* Style Info */}
        <View style={styles.infoSection}>
          <Text style={styles.styleName}>{params.styleName}</Text>
          <Text style={styles.aiLabel}>AI Generated</Text>
        </View>

        {/* Action Buttons */}
        <View style={styles.actions}>
          <Pressable
            testID="download-button"
            style={({ pressed }) => [
              styles.actionBtn,
              styles.downloadBtn,
              pressed && styles.btnPressed,
              isFree && styles.btnDisabled,
            ]}
            onPress={handleDownload}
            disabled={isFree}
          >
            <Ionicons name="download-outline" size={20} color={isFree ? COLORS.grey : COLORS.background} />
            <Text style={[styles.downloadBtnText, isFree && { color: COLORS.grey }]}>
              {isFree ? 'Paid Only' : 'Download'}
            </Text>
          </Pressable>

          <Pressable
            testID="share-button"
            style={({ pressed }) => [styles.actionBtn, styles.shareBtn, pressed && styles.btnPressed]}
            onPress={handleShare}
          >
            <Ionicons name="share-outline" size={20} color={COLORS.gold} />
            <Text style={styles.shareBtnText}>Share</Text>
          </Pressable>
        </View>

        <Pressable
          testID="try-another-button"
          style={({ pressed }) => [styles.tryAnotherBtn, pressed && styles.btnPressed]}
          onPress={() => router.push('/(tabs)/home')}
        >
          <Text style={styles.tryAnotherText}>Try Another Look</Text>
        </Pressable>

        <Pressable testID="report-button" style={styles.reportBtn}>
          <Text style={styles.reportText}>Report</Text>
        </Pressable>

        <View style={{ height: 32 }} />
      </Animated.ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.background },
  scroll: { paddingHorizontal: SPACING.lg },
  loadingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: SPACING.xl,
  },
  loadingSpinner: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: 'rgba(201,168,76,0.1)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.lg,
  },
  loadingMsg: {
    fontFamily: 'DMSans_500Medium',
    fontSize: 16,
    color: COLORS.white,
    textAlign: 'center',
  },
  progressBar: {
    width: '60%',
    height: 3,
    backgroundColor: COLORS.surface,
    borderRadius: 2,
    marginTop: SPACING.lg,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: COLORS.gold,
    borderRadius: 2,
  },
  backBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: COLORS.surface,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: SPACING.sm,
    marginBottom: SPACING.md,
  },
  sliderContainer: {
    height: 380,
    borderRadius: RADII.lg,
    overflow: 'hidden',
    position: 'relative',
    backgroundColor: COLORS.surface,
  },
  sliderImage: {
    width: '100%',
    height: '100%',
  },
  afterOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    bottom: 0,
    overflow: 'hidden',
  },
  afterImage: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: 400,
    height: '100%',
  },
  dividerLine: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    width: 3,
    backgroundColor: COLORS.white,
    marginLeft: -1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dividerHandle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: COLORS.gold,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 4,
  },
  labelBefore: {
    position: 'absolute',
    bottom: 12,
    left: 12,
    backgroundColor: 'rgba(0,0,0,0.6)',
    borderRadius: RADII.sm,
    paddingVertical: 4,
    paddingHorizontal: 10,
  },
  labelAfter: {
    position: 'absolute',
    bottom: 12,
    right: 12,
    backgroundColor: 'rgba(0,0,0,0.6)',
    borderRadius: RADII.sm,
    paddingVertical: 4,
    paddingHorizontal: 10,
  },
  labelText: {
    fontFamily: 'DMSans_500Medium',
    fontSize: 12,
    color: COLORS.white,
  },
  blurOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(13,13,13,0.85)',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: SPACING.xl,
  },
  blurTitle: {
    fontFamily: 'PlayfairDisplay_700Bold',
    fontSize: 22,
    color: COLORS.white,
    marginTop: SPACING.md,
  },
  blurSubtitle: {
    fontFamily: 'DMSans_400Regular',
    fontSize: 14,
    color: COLORS.grey,
    marginTop: SPACING.xs,
  },
  unlockBtn: {
    backgroundColor: COLORS.gold,
    borderRadius: RADII.full,
    paddingVertical: 14,
    paddingHorizontal: 24,
    marginTop: SPACING.lg,
    shadowColor: COLORS.gold,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 8,
  },
  unlockBtnText: {
    fontFamily: 'DMSans_600SemiBold',
    fontSize: 13,
    color: COLORS.background,
    textAlign: 'center',
  },
  infoSection: {
    marginTop: SPACING.lg,
  },
  styleName: {
    fontFamily: 'PlayfairDisplay_700Bold',
    fontSize: 24,
    color: COLORS.gold,
  },
  aiLabel: {
    fontFamily: 'DMSans_400Regular',
    fontSize: 12,
    color: COLORS.grey,
    marginTop: SPACING.xs,
  },
  actions: {
    flexDirection: 'row',
    gap: SPACING.md,
    marginTop: SPACING.lg,
  },
  actionBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    borderRadius: RADII.full,
    gap: 8,
  },
  downloadBtn: {
    backgroundColor: COLORS.gold,
  },
  downloadBtnText: {
    fontFamily: 'DMSans_600SemiBold',
    fontSize: 15,
    color: COLORS.background,
  },
  shareBtn: {
    borderWidth: 1,
    borderColor: COLORS.gold,
  },
  shareBtnText: {
    fontFamily: 'DMSans_600SemiBold',
    fontSize: 15,
    color: COLORS.gold,
  },
  tryAnotherBtn: {
    borderWidth: 1,
    borderColor: COLORS.white,
    borderRadius: RADII.full,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: SPACING.md,
  },
  tryAnotherText: {
    fontFamily: 'DMSans_600SemiBold',
    fontSize: 15,
    color: COLORS.white,
  },
  reportBtn: {
    alignItems: 'center',
    paddingVertical: SPACING.md,
    marginTop: SPACING.sm,
  },
  reportText: {
    fontFamily: 'DMSans_400Regular',
    fontSize: 13,
    color: COLORS.error,
  },
  btnPressed: { transform: [{ scale: 0.97 }], opacity: 0.9 },
  btnDisabled: { opacity: 0.5 },
});
