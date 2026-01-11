import { me } from "@/api/Auth";
import { ActionCoinButton } from "@/components/CoinButton";
import { useTheme } from "@/context/ThemeContext";
import { useQuery } from "@tanstack/react-query";
import { router } from "expo-router";
import React from "react";
import {
  ActivityIndicator,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";

export default function Home() {
  const { colors } = useTheme();
  
  const { data, isLoading, refetch, isRefetching } = useQuery({
    queryKey: ["me"],
    queryFn: me,
  });

  const user = data?.data;

  const formatBalance = (balance: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
    }).format(balance);
  };

  if (isLoading) {
    return (
      <View style={[styles.centered, { backgroundColor: colors.primary }]}>
        <View style={[styles.loadingCoin, { backgroundColor: colors.lightGold, borderColor: colors.gold }]}>
          <ActivityIndicator size="large" color={colors.darkGold} />
        </View>
      </View>
    );
  }

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.primary }]}
      contentContainerStyle={styles.scrollContent}
      refreshControl={
        <RefreshControl
          refreshing={isRefetching}
          onRefresh={refetch}
          colors={[colors.gold]}
          tintColor={colors.gold}
        />
      }
    >
      {/* Welcome Section */}
      <View style={styles.welcomeSection}>
        <Text style={[styles.welcomeText, { color: colors.text, opacity: 0.8 }]}>Welcome back,</Text>
        <Text style={[styles.userName, { color: colors.gold }]}>{user?.username || "User"} 👋</Text>
      </View>

      {/* Balance Card */}
      <View style={[styles.balanceCard, { backgroundColor: colors.gold, borderColor: colors.darkGold }]}>
        <View style={styles.balanceHeader}>
          <Text style={styles.balanceLabel}>Total Balance</Text>
          <Text style={styles.coinIcon}>🪙</Text>
        </View>
        <Text style={styles.balanceAmount}>
          {formatBalance(user?.balance || 0)}
        </Text>
        <View style={styles.balanceDecoration}>
          <Text style={styles.decorationCoins}>💰💰💰</Text>
        </View>
      </View>

      {/* Quick Actions */}
      <Text style={[styles.sectionTitle, { color: colors.gold }]}>Quick Actions</Text>
      <View style={styles.actionsContainer}>
        <View style={styles.actionItem}>
          <ActionCoinButton
            title="Deposit"
            icon="💰"
            onPress={() => router.push("/(tabs)/deposit")}
            variant="gold"
          />
        </View>
        <View style={styles.actionItem}>
          <ActionCoinButton
            title="Withdraw"
            icon="💸"
            onPress={() => router.push("/(tabs)/withdraw")}
            variant="bronze"
          />
        </View>
        <View style={styles.actionItem}>
          <ActionCoinButton
            title="Transfer"
            icon="💳"
            onPress={() => router.push("/(tabs)/transfer")}
            variant="silver"
          />
        </View>
      </View>

      {/* Info Cards */}
      <View style={styles.infoCards}>
        <View style={[styles.infoCard, { backgroundColor: colors.card }]}>
          <Text style={styles.infoIcon}>📊</Text>
          <Text style={[styles.infoTitle, { color: colors.text }]}>Track Spending</Text>
          <Text style={[styles.infoText, { color: colors.textSecondary }]}>View your transaction history</Text>
        </View>
        <View style={[styles.infoCard, { backgroundColor: colors.card }]}>
          <Text style={styles.infoIcon}>🔒</Text>
          <Text style={[styles.infoTitle, { color: colors.text }]}>Secure Banking</Text>
          <Text style={[styles.infoText, { color: colors.textSecondary }]}>Your money is safe with us</Text>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 40,
  },
  centered: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  loadingCoin: {
    width: 80,
    height: 80,
    borderRadius: 40,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 4,
  },
  welcomeSection: {
    marginBottom: 25,
  },
  welcomeText: {
    fontSize: 16,
  },
  userName: {
    fontSize: 28,
    fontWeight: "bold",
    marginTop: 5,
  },
  balanceCard: {
    borderRadius: 25,
    padding: 25,
    marginBottom: 30,
    borderWidth: 3,
    shadowColor: "#FFD700",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 10,
    elevation: 8,
    overflow: "hidden",
  },
  balanceHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 10,
  },
  balanceLabel: {
    fontSize: 14,
    color: "#1a365d",
    fontWeight: "600",
  },
  coinIcon: {
    fontSize: 24,
  },
  balanceAmount: {
    fontSize: 42,
    fontWeight: "bold",
    color: "#1a365d",
  },
  balanceDecoration: {
    position: "absolute",
    right: 10,
    bottom: -5,
    opacity: 0.3,
  },
  decorationCoins: {
    fontSize: 40,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "bold",
    marginBottom: 20,
  },
  actionsContainer: {
    flexDirection: "row",
    justifyContent: "space-around",
    marginBottom: 30,
  },
  actionItem: {
    alignItems: "center",
  },
  infoCards: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  infoCard: {
    flex: 1,
    borderRadius: 20,
    padding: 20,
    marginHorizontal: 5,
    alignItems: "center",
  },
  infoIcon: {
    fontSize: 32,
    marginBottom: 10,
  },
  infoTitle: {
    fontSize: 14,
    fontWeight: "bold",
    marginBottom: 5,
    textAlign: "center",
  },
  infoText: {
    fontSize: 12,
    textAlign: "center",
  },
});
