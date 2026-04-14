import { View, Text, StyleSheet, Pressable, ScrollView, Alert, Modal } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { COLORS, SPACING, RADII } from '../../src/theme';
import { api } from '../../src/api';
import { getUser, clearUser } from '../../src/store';
import { Ionicons } from '@expo/vector-icons';
import { useState, useEffect } from 'react';

export default function ProfileScreen() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);

  useEffect(() => {
    getUser().then(u => {
      if (!u) { router.replace('/'); return; }
      setUser(u);
    });
  }, []);

  const handleSignOut = async () => {
    await clearUser();
    router.replace('/');
  };

  const handleDelete = async () => {
    if (!user) return;
    try {
      await api.deleteUser(user.id);
      await clearUser();
      setShowDeleteModal(false);
      router.replace('/');
    } catch (e) {
      Alert.alert('Error', 'Failed to delete account.');
    }
  };

  const initials = user?.name?.split(' ').map((n: string) => n[0]).join('').toUpperCase() || 'U';
  const planLabel = (user?.plan || 'free').charAt(0).toUpperCase() + (user?.plan || 'free').slice(1);

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        {/* Profile Header */}
        <View style={styles.profileHeader}>
          <View style={styles.avatarLarge}>
            <Text style={styles.avatarText}>{initials}</Text>
          </View>
          <Text style={styles.name}>{user?.name || 'User'}</Text>
          <Text style={styles.email}>{user?.email || ''}</Text>
          <View style={styles.planBadge}>
            <Ionicons name="star" size={12} color={COLORS.background} />
            <Text style={styles.planBadgeText}>{planLabel}</Text>
          </View>
        </View>

        {/* Stats Card */}
        <View style={styles.card}>
          <View style={styles.statRow}>
            <Text style={styles.statLabel}>Tries remaining</Text>
            <Text style={styles.statValue}>{user?.tries_remaining ?? 0}</Text>
          </View>
          <View style={styles.divider} />
          <View style={styles.statRow}>
            <Text style={styles.statLabel}>Renews on</Text>
            <Text style={styles.statValue}>{user?.billing_date || 'N/A'}</Text>
          </View>
        </View>

        {/* Action Buttons */}
        {user?.plan === 'free' || user?.plan === 'starter' || user?.plan === 'basic' ? (
          <Pressable
            testID="upgrade-plan-button"
            style={({ pressed }) => [styles.upgradeBtn, pressed && styles.btnPressed]}
            onPress={() => router.push('/(tabs)/plans')}
          >
            <Ionicons name="arrow-up-circle" size={20} color={COLORS.background} />
            <Text style={styles.upgradeBtnText}>Upgrade Plan</Text>
          </Pressable>
        ) : null}

        <Pressable
          testID="manage-subscription-button"
          style={({ pressed }) => [styles.manageBtn, pressed && styles.btnPressed]}
          onPress={() => router.push('/(tabs)/plans')}
        >
          <Text style={styles.manageBtnText}>Manage Subscription</Text>
        </Pressable>

        {/* Privacy Info */}
        <View style={styles.card}>
          <Ionicons name="shield-checkmark-outline" size={24} color={COLORS.gold} />
          <Text style={styles.privacyText}>
            Your uploaded photos are never stored on our servers. Only your final looks are saved.
          </Text>
        </View>

        {/* Delete Account */}
        <Pressable
          testID="delete-account-button"
          style={styles.deleteBtn}
          onPress={() => setShowDeleteModal(true)}
        >
          <Text style={styles.deleteText}>Delete my account & all data</Text>
        </Pressable>

        {/* Links */}
        <View style={styles.linksRow}>
          <Pressable testID="terms-link"><Text style={styles.linkText}>Terms of Service</Text></Pressable>
          <Text style={styles.linkDivider}>|</Text>
          <Pressable testID="privacy-link"><Text style={styles.linkText}>Privacy Policy</Text></Pressable>
          <Text style={styles.linkDivider}>|</Text>
          <Pressable testID="refund-link"><Text style={styles.linkText}>Refund Policy</Text></Pressable>
        </View>

        {/* Sign Out */}
        <Pressable
          testID="sign-out-button"
          style={styles.signOutBtn}
          onPress={handleSignOut}
        >
          <Text style={styles.signOutText}>Sign Out</Text>
        </Pressable>

        <View style={{ height: 32 }} />
      </ScrollView>

      {/* Delete Confirmation Modal */}
      <Modal visible={showDeleteModal} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Ionicons name="warning" size={40} color={COLORS.error} />
            <Text style={styles.modalTitle}>Delete Account?</Text>
            <Text style={styles.modalDesc}>
              This will permanently delete your account and all your looks. This action cannot be undone.
            </Text>
            <View style={styles.modalActions}>
              <Pressable
                testID="cancel-delete-button"
                style={[styles.modalBtn, styles.modalBtnCancel]}
                onPress={() => setShowDeleteModal(false)}
              >
                <Text style={styles.modalBtnCancelText}>Cancel</Text>
              </Pressable>
              <Pressable
                testID="confirm-delete-button"
                style={[styles.modalBtn, styles.modalBtnDelete]}
                onPress={handleDelete}
              >
                <Text style={styles.modalBtnDeleteText}>Delete</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.background },
  scroll: { paddingHorizontal: SPACING.lg, paddingTop: SPACING.lg },
  profileHeader: {
    alignItems: 'center',
    marginBottom: SPACING.lg,
  },
  avatarLarge: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: COLORS.surfaceHighlight,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.md,
    borderWidth: 2,
    borderColor: COLORS.gold,
  },
  avatarText: {
    fontFamily: 'DMSans_700Bold',
    fontSize: 22,
    color: COLORS.white,
  },
  name: {
    fontFamily: 'PlayfairDisplay_700Bold',
    fontSize: 24,
    color: COLORS.white,
  },
  email: {
    fontFamily: 'DMSans_400Regular',
    fontSize: 14,
    color: COLORS.grey,
    marginTop: SPACING.xs,
  },
  planBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: COLORS.gold,
    borderRadius: RADII.full,
    paddingVertical: 4,
    paddingHorizontal: 14,
    marginTop: SPACING.md,
  },
  planBadgeText: {
    fontFamily: 'DMSans_600SemiBold',
    fontSize: 12,
    color: COLORS.background,
  },
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: RADII.lg,
    padding: SPACING.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: SPACING.md,
    gap: SPACING.sm,
  },
  statRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  statLabel: {
    fontFamily: 'DMSans_400Regular',
    fontSize: 14,
    color: COLORS.grey,
  },
  statValue: {
    fontFamily: 'DMSans_600SemiBold',
    fontSize: 16,
    color: COLORS.white,
  },
  divider: {
    height: 1,
    backgroundColor: COLORS.border,
    marginVertical: SPACING.xs,
  },
  upgradeBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.gold,
    borderRadius: RADII.full,
    paddingVertical: 16,
    gap: 8,
    marginBottom: SPACING.md,
    shadowColor: COLORS.gold,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 8,
  },
  upgradeBtnText: {
    fontFamily: 'DMSans_600SemiBold',
    fontSize: 16,
    color: COLORS.background,
  },
  manageBtn: {
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: COLORS.gold,
    borderRadius: RADII.full,
    paddingVertical: 16,
    marginBottom: SPACING.lg,
  },
  manageBtnText: {
    fontFamily: 'DMSans_600SemiBold',
    fontSize: 16,
    color: COLORS.gold,
  },
  privacyText: {
    fontFamily: 'DMSans_400Regular',
    fontSize: 14,
    color: COLORS.grey,
    lineHeight: 20,
  },
  deleteBtn: {
    alignItems: 'center',
    paddingVertical: SPACING.md,
  },
  deleteText: {
    fontFamily: 'DMSans_500Medium',
    fontSize: 14,
    color: COLORS.error,
  },
  linksRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
    marginTop: SPACING.sm,
  },
  linkText: {
    fontFamily: 'DMSans_400Regular',
    fontSize: 12,
    color: COLORS.grey,
  },
  linkDivider: {
    fontFamily: 'DMSans_400Regular',
    fontSize: 12,
    color: COLORS.border,
  },
  signOutBtn: {
    alignItems: 'center',
    paddingVertical: SPACING.lg,
    marginTop: SPACING.md,
  },
  signOutText: {
    fontFamily: 'DMSans_600SemiBold',
    fontSize: 16,
    color: COLORS.error,
  },
  btnPressed: { transform: [{ scale: 0.97 }], opacity: 0.9 },
  // Modal
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.7)',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: SPACING.xl,
  },
  modalContent: {
    backgroundColor: COLORS.surface,
    borderRadius: RADII.lg,
    padding: SPACING.xl,
    alignItems: 'center',
    width: '100%',
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  modalTitle: {
    fontFamily: 'PlayfairDisplay_700Bold',
    fontSize: 22,
    color: COLORS.white,
    marginTop: SPACING.md,
  },
  modalDesc: {
    fontFamily: 'DMSans_400Regular',
    fontSize: 14,
    color: COLORS.grey,
    textAlign: 'center',
    marginTop: SPACING.sm,
    lineHeight: 20,
  },
  modalActions: {
    flexDirection: 'row',
    gap: SPACING.md,
    marginTop: SPACING.lg,
  },
  modalBtn: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: RADII.full,
    alignItems: 'center',
  },
  modalBtnCancel: {
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  modalBtnCancelText: {
    fontFamily: 'DMSans_600SemiBold',
    fontSize: 15,
    color: COLORS.white,
  },
  modalBtnDelete: {
    backgroundColor: COLORS.error,
  },
  modalBtnDeleteText: {
    fontFamily: 'DMSans_600SemiBold',
    fontSize: 15,
    color: COLORS.white,
  },
});
