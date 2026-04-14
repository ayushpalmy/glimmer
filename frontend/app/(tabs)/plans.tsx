import { View, Text, StyleSheet, Pressable, ScrollView, Alert, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { COLORS, SPACING, RADII } from '../../src/theme';
import { api } from '../../src/api';
import { getUser, saveUser } from '../../src/store';
import { Ionicons } from '@expo/vector-icons';
import { useState, useEffect } from 'react';

interface PlanItem {
  name: string;
  price: number;
  tries: number;
  currency: string;
  symbol: string;
}

export default function PlansScreen() {
  const [user, setUser] = useState<any>(null);
  const [region, setRegion] = useState<'india' | 'global'>('global');
  const [plans, setPlans] = useState<{ india: PlanItem[]; global: PlanItem[] }>({ india: [], global: [] });
  const [loading, setLoading] = useState(true);
  const [checkingOut, setCheckingOut] = useState<string | null>(null);
  const [agreed, setAgreed] = useState(false);

  useEffect(() => {
    (async () => {
      const u = await getUser();
      if (u) setUser(u);
      try {
        const p = await api.getPlans();
        setPlans(p);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const currentPlans = plans[region] || [];
  const userPlan = user?.plan?.toLowerCase() || 'free';

  const handleCheckout = async (plan: PlanItem) => {
    if (!user) return;
    if (plan.name.toLowerCase() === 'free') return;
    if (!agreed) {
      Alert.alert('Agreement Required', 'Please agree to the refund policy before proceeding.');
      return;
    }
    setCheckingOut(plan.name);
    try {
      const result = await api.checkout({
        user_id: user.id,
        plan: plan.name.toLowerCase(),
        currency: plan.currency,
      });
      if (result.user) {
        await saveUser(result.user);
        setUser(result.user);
        Alert.alert('Success', `You're now on the ${plan.name} plan!`);
      }
    } catch (e) {
      Alert.alert('Error', 'Checkout failed. Please try again.');
    } finally {
      setCheckingOut(null);
    }
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <Text style={styles.heading}>Choose Your Look Plan</Text>

        {/* Region Toggle */}
        <View style={styles.toggle}>
          <Pressable
            testID="toggle-india"
            style={[styles.toggleBtn, region === 'india' && styles.toggleActive]}
            onPress={() => setRegion('india')}
          >
            <Text style={[styles.toggleText, region === 'india' && styles.toggleTextActive]}>India (₹)</Text>
          </Pressable>
          <Pressable
            testID="toggle-global"
            style={[styles.toggleBtn, region === 'global' && styles.toggleActive]}
            onPress={() => setRegion('global')}
          >
            <Text style={[styles.toggleText, region === 'global' && styles.toggleTextActive]}>Global ($)</Text>
          </Pressable>
        </View>

        {loading ? (
          <ActivityIndicator size="large" color={COLORS.gold} style={{ marginTop: 40 }} />
        ) : (
          <View style={styles.plansContainer}>
            {currentPlans.map((plan, i) => {
              const isCurrent = plan.name.toLowerCase() === userPlan;
              const isPro = plan.name.toLowerCase() === 'pro';
              return (
                <Pressable
                  key={i}
                  testID={`plan-card-${plan.name.toLowerCase()}`}
                  style={[
                    styles.planCard,
                    isCurrent && styles.planCardCurrent,
                    isPro && styles.planCardPro,
                  ]}
                >
                  {isPro && (
                    <View style={styles.popularBadge}>
                      <Text style={styles.popularText}>MOST POPULAR</Text>
                    </View>
                  )}
                  <Text style={styles.planName}>{plan.name}</Text>
                  <View style={styles.priceRow}>
                    <Text style={styles.planSymbol}>{plan.symbol}</Text>
                    <Text style={styles.planPrice}>{plan.price}</Text>
                  </View>
                  <Text style={styles.planTries}>{plan.tries} tries</Text>

                  {isCurrent ? (
                    <View style={styles.currentBadge}>
                      <Ionicons name="checkmark-circle" size={16} color={COLORS.gold} />
                      <Text style={styles.currentText}>Current Plan</Text>
                    </View>
                  ) : plan.name.toLowerCase() !== 'free' ? (
                    <Pressable
                      testID={`checkout-${plan.name.toLowerCase()}`}
                      style={({ pressed }) => [
                        styles.selectBtn,
                        pressed && styles.btnPressed,
                        checkingOut === plan.name && styles.btnDisabled,
                      ]}
                      onPress={() => handleCheckout(plan)}
                      disabled={checkingOut === plan.name}
                    >
                      <Text style={styles.selectBtnText}>
                        {checkingOut === plan.name ? 'Processing...' : 'Select Plan'}
                      </Text>
                    </Pressable>
                  ) : null}
                </Pressable>
              );
            })}
          </View>
        )}

        {/* Refund Policy */}
        <Pressable
          testID="refund-agree-checkbox"
          style={styles.agreeRow}
          onPress={() => setAgreed(!agreed)}
        >
          <Ionicons
            name={agreed ? 'checkbox' : 'square-outline'}
            size={20}
            color={agreed ? COLORS.gold : COLORS.grey}
          />
          <Text style={styles.agreeText}>
            No refunds after 24 hours. You may cancel anytime.
          </Text>
        </Pressable>

        <View style={{ height: 32 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.background },
  scroll: { paddingHorizontal: SPACING.lg, paddingTop: SPACING.md },
  heading: {
    fontFamily: 'PlayfairDisplay_700Bold',
    fontSize: 28,
    color: COLORS.white,
    textAlign: 'center',
  },
  toggle: {
    flexDirection: 'row',
    backgroundColor: COLORS.surface,
    borderRadius: RADII.full,
    padding: 4,
    marginTop: SPACING.lg,
    alignSelf: 'center',
  },
  toggleBtn: {
    paddingVertical: 10,
    paddingHorizontal: 24,
    borderRadius: RADII.full,
  },
  toggleActive: {
    backgroundColor: COLORS.gold,
  },
  toggleText: {
    fontFamily: 'DMSans_600SemiBold',
    fontSize: 14,
    color: COLORS.grey,
  },
  toggleTextActive: {
    color: COLORS.background,
  },
  plansContainer: {
    marginTop: SPACING.lg,
    gap: SPACING.md,
  },
  planCard: {
    backgroundColor: COLORS.surface,
    borderRadius: RADII.lg,
    padding: SPACING.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
  },
  planCardCurrent: {
    borderColor: COLORS.gold,
    shadowColor: COLORS.gold,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 4,
  },
  planCardPro: {
    borderColor: COLORS.gold,
    backgroundColor: 'rgba(201,168,76,0.06)',
  },
  popularBadge: {
    backgroundColor: COLORS.gold,
    borderRadius: RADII.full,
    paddingVertical: 4,
    paddingHorizontal: 12,
    marginBottom: SPACING.sm,
  },
  popularText: {
    fontFamily: 'DMSans_700Bold',
    fontSize: 10,
    color: COLORS.background,
    letterSpacing: 1,
  },
  planName: {
    fontFamily: 'PlayfairDisplay_700Bold',
    fontSize: 22,
    color: COLORS.white,
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginTop: SPACING.sm,
  },
  planSymbol: {
    fontFamily: 'DMSans_600SemiBold',
    fontSize: 18,
    color: COLORS.gold,
    marginTop: 4,
  },
  planPrice: {
    fontFamily: 'PlayfairDisplay_700Bold',
    fontSize: 40,
    color: COLORS.gold,
  },
  planTries: {
    fontFamily: 'DMSans_400Regular',
    fontSize: 14,
    color: COLORS.grey,
    marginTop: SPACING.xs,
  },
  currentBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: SPACING.md,
    paddingVertical: 8,
    paddingHorizontal: 16,
    backgroundColor: 'rgba(201,168,76,0.1)',
    borderRadius: RADII.full,
  },
  currentText: {
    fontFamily: 'DMSans_600SemiBold',
    fontSize: 13,
    color: COLORS.gold,
  },
  selectBtn: {
    backgroundColor: COLORS.gold,
    borderRadius: RADII.full,
    paddingVertical: 14,
    paddingHorizontal: 32,
    marginTop: SPACING.md,
    shadowColor: COLORS.gold,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 8,
  },
  selectBtnText: {
    fontFamily: 'DMSans_600SemiBold',
    fontSize: 15,
    color: COLORS.background,
  },
  btnPressed: { transform: [{ scale: 0.97 }], opacity: 0.9 },
  btnDisabled: { opacity: 0.6 },
  agreeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginTop: SPACING.xl,
    paddingHorizontal: SPACING.sm,
  },
  agreeText: {
    fontFamily: 'DMSans_400Regular',
    fontSize: 13,
    color: COLORS.grey,
    flex: 1,
  },
});
