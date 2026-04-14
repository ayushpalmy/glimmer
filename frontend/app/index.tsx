import { View, Text, StyleSheet, Pressable, SafeAreaView } from 'react-native';
import { useRouter } from 'expo-router';
import { COLORS, SPACING, RADII } from '../src/theme';
import { api } from '../src/api';
import { saveUser } from '../src/store';
import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';

export default function LoginScreen() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const handleGoogleSignIn = async () => {
    setLoading(true);
    try {
      const user = await api.googleAuth({
        name: 'Demo User',
        email: 'demo@glimmer.app',
        avatar: '',
      });
      await saveUser(user);
      router.replace('/(tabs)/home');
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <View style={styles.logoArea}>
          <View style={styles.logoIcon}>
            <Ionicons name="sparkles" size={48} color={COLORS.gold} />
          </View>
          <Text style={styles.logo}>Glimmer</Text>
          <Text style={styles.tagline}>Try on any look. Instantly.</Text>
        </View>

        <View style={styles.bottomArea}>
          <Pressable
            testID="login-google-button"
            style={({ pressed }) => [
              styles.googleBtn,
              pressed && styles.btnPressed,
            ]}
            onPress={handleGoogleSignIn}
            disabled={loading}
          >
            <Ionicons name="logo-google" size={20} color={COLORS.background} />
            <Text style={styles.googleBtnText}>
              {loading ? 'Signing in...' : 'Continue with Google'}
            </Text>
          </Pressable>

          <Text style={styles.privacyText}>
            Your photos are never stored on our servers.
          </Text>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  content: {
    flex: 1,
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.xl,
    paddingTop: 120,
    paddingBottom: 60,
  },
  logoArea: {
    alignItems: 'center',
  },
  logoIcon: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: 'rgba(201,168,76,0.1)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.lg,
  },
  logo: {
    fontFamily: 'PlayfairDisplay_700Bold',
    fontSize: 56,
    color: COLORS.gold,
    letterSpacing: 2,
  },
  tagline: {
    fontFamily: 'DMSans_400Regular',
    fontSize: 18,
    color: COLORS.grey,
    marginTop: SPACING.md,
    textAlign: 'center',
  },
  bottomArea: {
    alignItems: 'center',
  },
  googleBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.gold,
    borderRadius: RADII.full,
    paddingVertical: 18,
    paddingHorizontal: SPACING.xl,
    width: '100%',
    gap: 12,
    shadowColor: COLORS.gold,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 8,
  },
  btnPressed: {
    transform: [{ scale: 0.97 }],
    opacity: 0.9,
  },
  googleBtnText: {
    fontFamily: 'DMSans_600SemiBold',
    fontSize: 17,
    color: COLORS.background,
    letterSpacing: 0.5,
  },
  privacyText: {
    fontFamily: 'DMSans_400Regular',
    fontSize: 13,
    color: COLORS.grey,
    marginTop: SPACING.lg,
    textAlign: 'center',
  },
});
