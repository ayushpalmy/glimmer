import { View, Text, StyleSheet, Pressable, ScrollView, Image, TextInput, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { COLORS, SPACING, RADII } from '../../src/theme';
import { api } from '../../src/api';
import { getUser, saveUser } from '../../src/store';
import { Ionicons } from '@expo/vector-icons';
import { useState, useEffect, useCallback } from 'react';
import * as ImagePicker from 'expo-image-picker';

const QUICK_LOOKS = [
  { label: 'K-Beauty Glam', tag: 'Makeup' },
  { label: 'Old Money Hair', tag: 'Hair' },
  { label: 'Y2K Blonde', tag: 'Hair' },
  { label: 'Retro 90s Waves', tag: 'Hair' },
  { label: 'Cyberpunk Color', tag: 'Hair' },
  { label: 'Full Glamour', tag: 'Makeup' },
  { label: 'Clean Girl Look', tag: 'Makeup' },
  { label: 'Bollywood Bridal', tag: 'Makeup' },
  { label: 'Street Style Fade', tag: "Men's Hair" },
  { label: 'Spiritual Beard', tag: "Men's Beard" },
];

const PHOTO_TIPS = [
  'Front-facing, good lighting',
  'Only you in photo',
  'No sunglasses or hats',
  'Face clearly visible',
];

export default function HomeScreen() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [photo, setPhoto] = useState<string | null>(null);
  const [selectedLook, setSelectedLook] = useState<number | null>(null);
  const [hexColor, setHexColor] = useState('');
  const [refPhoto, setRefPhoto] = useState<string | null>(null);
  const [refConsent, setRefConsent] = useState(false);
  const [generating, setGenerating] = useState(false);

  useEffect(() => {
    getUser().then(u => {
      if (!u) { router.replace('/'); return; }
      setUser(u);
    });
  }, []);

  const pickPhoto = useCallback(async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      quality: 0.7,
      base64: true,
    });
    if (!result.canceled && result.assets[0]) {
      setPhoto(result.assets[0].uri);
    }
  }, []);

  const takeSelfie = useCallback(async () => {
    const perm = await ImagePicker.requestCameraPermissionsAsync();
    if (!perm.granted) {
      Alert.alert('Permission needed', 'Camera access is required to take a selfie.');
      return;
    }
    const result = await ImagePicker.launchCameraAsync({
      quality: 0.7,
      base64: true,
      cameraType: ImagePicker.CameraType.front,
    });
    if (!result.canceled && result.assets[0]) {
      setPhoto(result.assets[0].uri);
    }
  }, []);

  const pickRefPhoto = useCallback(async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      quality: 0.7,
    });
    if (!result.canceled && result.assets[0]) {
      setRefPhoto(result.assets[0].uri);
    }
  }, []);

  const handleGenerate = useCallback(async () => {
    if (!user) return;
    if (!photo) { Alert.alert('Upload a photo', 'Please upload your photo first.'); return; }
    if (selectedLook === null) { Alert.alert('Select a look', 'Please choose a quick look style.'); return; }

    setGenerating(true);
    try {
      const look = QUICK_LOOKS[selectedLook];
      const result = await api.generateLook({
        user_id: user.id,
        style_name: look.label,
        style_tag: look.tag,
        hex_color: hexColor,
      });
      if (result.error) {
        Alert.alert('Error', result.error);
        return;
      }
      const updatedUser = await api.getUser(user.id);
      await saveUser(updatedUser);
      router.push({
        pathname: '/result',
        params: {
          lookId: result.id,
          styleName: result.style_name,
          beforeImage: result.before_image,
          afterImage: result.after_image,
          plan: updatedUser.plan,
        },
      });
    } catch (e) {
      Alert.alert('Error', 'Something went wrong. Please try again.');
    } finally {
      setGenerating(false);
    }
  }, [user, photo, selectedLook, hexColor, router]);

  const initials = user?.name?.split(' ').map((n: string) => n[0]).join('').toUpperCase() || 'U';

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.topBar}>
        <Text style={styles.topLogo}>Glimmer</Text>
        <View style={styles.avatar} testID="user-avatar">
          <Text style={styles.avatarText}>{initials}</Text>
        </View>
      </View>

      <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Photo Upload Zone */}
        <Pressable
          testID="photo-upload-zone"
          style={styles.uploadZone}
          onPress={pickPhoto}
        >
          {photo ? (
            <Image source={{ uri: photo }} style={styles.uploadedPhoto} resizeMode="cover" />
          ) : (
            <View style={styles.uploadPlaceholder}>
              <Ionicons name="cloud-upload-outline" size={40} color={COLORS.gold} />
              <Text style={styles.uploadText}>Tap to upload your photo</Text>
            </View>
          )}
        </Pressable>

        <Pressable
          testID="take-selfie-button"
          style={({ pressed }) => [styles.selfieBtn, pressed && styles.btnPressed]}
          onPress={takeSelfie}
        >
          <Ionicons name="camera-outline" size={18} color={COLORS.gold} />
          <Text style={styles.selfieBtnText}>Take Selfie</Text>
        </Pressable>

        {/* Photo Tips */}
        <View style={styles.tipsContainer}>
          {PHOTO_TIPS.map((tip, i) => (
            <View key={i} style={styles.tipRow}>
              <Ionicons name="checkmark-circle" size={16} color={COLORS.success} />
              <Text style={styles.tipText}>{tip}</Text>
            </View>
          ))}
        </View>

        {/* Quick Looks */}
        <Text style={styles.sectionTitle}>Quick Looks</Text>
        <View style={styles.looksGrid}>
          {QUICK_LOOKS.map((look, i) => (
            <Pressable
              key={i}
              testID={`quick-look-${i}`}
              style={({ pressed }) => [
                styles.lookCard,
                selectedLook === i && styles.lookCardSelected,
                pressed && styles.btnPressed,
              ]}
              onPress={() => setSelectedLook(i)}
            >
              <Text style={[styles.lookLabel, selectedLook === i && styles.lookLabelSelected]}>{look.label}</Text>
              <Text style={styles.lookTag}>{look.tag}</Text>
            </Pressable>
          ))}
        </View>

        {/* Hex Color Picker */}
        <Text style={styles.sectionTitle}>Custom Color</Text>
        <View style={styles.colorRow}>
          <View style={[styles.colorPreview, { backgroundColor: hexColor.startsWith('#') ? hexColor : '#C9A84C' }]} />
          <TextInput
            testID="hex-color-input"
            style={styles.colorInput}
            placeholder="#C9A84C"
            placeholderTextColor={COLORS.grey}
            value={hexColor}
            onChangeText={setHexColor}
            maxLength={7}
            autoCapitalize="characters"
          />
        </View>

        {/* Reference Photo */}
        <Text style={styles.sectionTitle}>Reference Photo</Text>
        <Pressable
          testID="ref-photo-upload"
          style={styles.refUpload}
          onPress={pickRefPhoto}
        >
          {refPhoto ? (
            <Image source={{ uri: refPhoto }} style={styles.refImage} resizeMode="cover" />
          ) : (
            <View style={styles.refPlaceholder}>
              <Ionicons name="image-outline" size={24} color={COLORS.grey} />
              <Text style={styles.refText}>Upload reference</Text>
            </View>
          )}
        </Pressable>

        <Pressable
          testID="ref-consent-checkbox"
          style={styles.checkRow}
          onPress={() => setRefConsent(!refConsent)}
        >
          <Ionicons
            name={refConsent ? 'checkbox' : 'square-outline'}
            size={20}
            color={refConsent ? COLORS.gold : COLORS.grey}
          />
          <Text style={styles.checkText}>I confirm I have the right to use this image.</Text>
        </Pressable>

        {/* Generate CTA */}
        <Pressable
          testID="generate-look-button"
          style={({ pressed }) => [styles.generateBtn, pressed && styles.btnPressed, generating && styles.btnDisabled]}
          onPress={handleGenerate}
          disabled={generating}
        >
          <Text style={styles.generateBtnText}>
            {generating ? 'Generating...' : 'Generate Look →'}
          </Text>
        </Pressable>

        <View style={{ height: 32 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.background },
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.md,
  },
  topLogo: {
    fontFamily: 'PlayfairDisplay_700Bold',
    fontSize: 24,
    color: COLORS.gold,
  },
  avatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: COLORS.surfaceHighlight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    fontFamily: 'DMSans_600SemiBold',
    fontSize: 12,
    color: COLORS.white,
  },
  scroll: { flex: 1 },
  scrollContent: { paddingHorizontal: SPACING.lg },
  uploadZone: {
    borderStyle: 'dashed',
    borderColor: COLORS.gold,
    borderWidth: 2,
    borderRadius: RADII.lg,
    backgroundColor: 'rgba(201,168,76,0.05)',
    height: 200,
    overflow: 'hidden',
  },
  uploadPlaceholder: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  uploadText: {
    fontFamily: 'DMSans_400Regular',
    fontSize: 15,
    color: COLORS.grey,
    marginTop: SPACING.sm,
  },
  uploadedPhoto: {
    width: '100%',
    height: '100%',
  },
  selfieBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: COLORS.gold,
    borderRadius: RADII.full,
    paddingVertical: 12,
    marginTop: SPACING.md,
    gap: 8,
  },
  selfieBtnText: {
    fontFamily: 'DMSans_600SemiBold',
    fontSize: 15,
    color: COLORS.gold,
  },
  btnPressed: { transform: [{ scale: 0.97 }], opacity: 0.9 },
  tipsContainer: {
    marginTop: SPACING.lg,
    backgroundColor: COLORS.surface,
    borderRadius: RADII.md,
    padding: SPACING.md,
    gap: 8,
  },
  tipRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  tipText: { fontFamily: 'DMSans_400Regular', fontSize: 14, color: COLORS.grey },
  sectionTitle: {
    fontFamily: 'PlayfairDisplay_700Bold',
    fontSize: 20,
    color: COLORS.white,
    marginTop: SPACING.lg,
    marginBottom: SPACING.md,
  },
  looksGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  lookCard: {
    width: '48%',
    backgroundColor: COLORS.surface,
    borderRadius: RADII.md,
    padding: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  lookCardSelected: {
    borderColor: COLORS.gold,
    backgroundColor: 'rgba(201,168,76,0.08)',
    shadowColor: COLORS.gold,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 4,
  },
  lookLabel: {
    fontFamily: 'DMSans_600SemiBold',
    fontSize: 14,
    color: COLORS.white,
  },
  lookLabelSelected: { color: COLORS.gold },
  lookTag: {
    fontFamily: 'DMSans_400Regular',
    fontSize: 12,
    color: COLORS.grey,
    marginTop: 4,
  },
  colorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  colorPreview: {
    width: 40,
    height: 40,
    borderRadius: RADII.sm,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  colorInput: {
    flex: 1,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADII.md,
    padding: SPACING.md,
    color: COLORS.white,
    fontFamily: 'DMSans_400Regular',
    fontSize: 16,
  },
  refUpload: {
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADII.md,
    height: 100,
    overflow: 'hidden',
  },
  refPlaceholder: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  refText: {
    fontFamily: 'DMSans_400Regular',
    fontSize: 14,
    color: COLORS.grey,
  },
  refImage: { width: '100%', height: '100%' },
  checkRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginTop: SPACING.md,
  },
  checkText: {
    fontFamily: 'DMSans_400Regular',
    fontSize: 13,
    color: COLORS.grey,
    flex: 1,
  },
  generateBtn: {
    backgroundColor: COLORS.gold,
    borderRadius: RADII.full,
    paddingVertical: 18,
    alignItems: 'center',
    marginTop: SPACING.xl,
    shadowColor: COLORS.gold,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 8,
  },
  btnDisabled: { opacity: 0.6 },
  generateBtnText: {
    fontFamily: 'DMSans_600SemiBold',
    fontSize: 17,
    color: COLORS.background,
    letterSpacing: 0.5,
  },
});
