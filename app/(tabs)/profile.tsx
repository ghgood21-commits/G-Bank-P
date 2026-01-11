import { me } from "@/api/Auth";
import {
  disableBiometricLogin,
  getBiometricType,
  isBiometricEnrolled,
  isBiometricLoginEnabled,
  isBiometricSupported,
} from "@/api/biometric";
import { deleteToken } from "@/api/storage";
import AuthContext from "@/context/AuthContext";
import { darkColors, lightColors, useTheme } from "@/context/ThemeContext";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useQuery } from "@tanstack/react-query";
import { router } from "expo-router";
import React, { useContext, useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Image,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

export default function Profile() {
  const { setIsAuthenticated } = useContext(AuthContext);
  const themeContext = useTheme();

  // Local state to force re-render when theme changes
  const [localDark, setLocalDark] = useState(themeContext.isDark);

  // Biometric states
  const [biometricEnabled, setBiometricEnabled] = useState(false);
  const [biometricAvailable, setBiometricAvailable] = useState(false);
  const [biometricType, setBiometricType] = useState("Face ID");

  // Sync with context
  useEffect(() => {
    setLocalDark(themeContext.isDark);
  }, [themeContext.isDark]);

  // Check biometric status on load
  useEffect(() => {
    checkBiometricStatus();
  }, []);

  const checkBiometricStatus = async () => {
    try {
      const supported = await isBiometricSupported();
      const enrolled = await isBiometricEnrolled();
      const enabled = await isBiometricLoginEnabled();
      const type = await getBiometricType();

      setBiometricAvailable(supported && enrolled);
      setBiometricEnabled(enabled);
      setBiometricType(type);
    } catch (error) {
      console.log("Error checking biometric status:", error);
    }
  };

  const isDark = localDark;
  const colors = isDark ? darkColors : lightColors;

  const handleToggleTheme = async () => {
    console.log("=== HANDLE TOGGLE THEME ===");
    console.log("Current localDark:", localDark);

    const newDark = !localDark;
    setLocalDark(newDark);

    // Save to AsyncStorage
    try {
      await AsyncStorage.setItem("theme", newDark ? "dark" : "light");
      console.log("Theme saved:", newDark ? "dark" : "light");
    } catch (error) {
      console.log("Error saving theme:", error);
    }

    // Also call context toggle
    themeContext.toggleTheme();
  };

  const handleToggleBiometric = async () => {
    if (biometricEnabled) {
      // Disable biometric
      Alert.alert(
        `Disable ${biometricType}?`,
        `You will need to enter your password to login next time.`,
        [
          { text: "Cancel", style: "cancel" },
          {
            text: "Disable",
            style: "destructive",
            onPress: async () => {
              await disableBiometricLogin();
              setBiometricEnabled(false);
              Alert.alert("Done", `${biometricType} login has been disabled.`);
            },
          },
        ]
      );
    } else {
      // Can't enable from here - need to login again
      Alert.alert(
        `Enable ${biometricType}`,
        `To enable ${biometricType} login, please logout and login again. You'll be prompted to enable it after successful login.`,
        [{ text: "OK" }]
      );
    }
  };

  const { data, isLoading, error, refetch, isRefetching } = useQuery({
    queryKey: ["me"],
    queryFn: me,
  });

  const formatBalance = (balance: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
    }).format(balance);
  };

  const handleLogout = () => {
    Alert.alert("Logout", "Are you sure you want to logout?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Logout",
        style: "destructive",
        onPress: async () => {
          await deleteToken();
          setIsAuthenticated(false);
          router.replace("/");
        },
      },
    ]);
  };

  if (isLoading) {
    return (
      <View style={[styles.centered, { backgroundColor: colors.primary }]}>
        <View
          style={[
            styles.loadingCoin,
            { backgroundColor: colors.lightGold, borderColor: colors.gold },
          ]}
        >
          <ActivityIndicator size="large" color={colors.darkGold} />
        </View>
        <Text style={[styles.loadingText, { color: colors.gold }]}>
          Loading profile...
        </Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={[styles.centered, { backgroundColor: colors.primary }]}>
        <Text style={styles.errorIcon}>⚠️</Text>
        <Text style={styles.errorText}>Failed to load profile</Text>
      </View>
    );
  }

  const user = data?.data;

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
      {/* Profile Card */}
      <View style={[styles.profileCard, { backgroundColor: colors.card }]}>
        <View
          style={[
            styles.coinFrame,
            { backgroundColor: colors.gold, borderColor: colors.darkGold },
          ]}
        >
          {user?.imagePath ? (
            <Image
              source={{
                uri: `https://bank-app-be-eapi-btf5b.ondigitalocean.app/${user.imagePath}`,
              }}
              style={styles.profileImage}
            />
          ) : (
            <View
              style={[
                styles.placeholderImage,
                { backgroundColor: colors.lightGold },
              ]}
            >
              <Text
                style={[styles.placeholderText, { color: colors.darkGold }]}
              >
                {user?.username?.charAt(0).toUpperCase() || "?"}
              </Text>
            </View>
          )}
        </View>

        <Text style={[styles.username, { color: colors.text }]}>
          {user?.username}
        </Text>
        <Text style={[styles.memberBadge, { color: colors.darkGold }]}>
          🪙 G-Bank Member
        </Text>
      </View>

      {/* Balance Card */}
      <View
        style={[
          styles.balanceCard,
          { backgroundColor: colors.gold, borderColor: colors.darkGold },
        ]}
      >
        <Text style={styles.balanceLabel}>💰 Current Balance</Text>
        <Text style={styles.balanceAmount}>
          {formatBalance(user?.balance || 0)}
        </Text>
        <View style={styles.coinDecoration}>
          <Text style={styles.coinDecorationText}>🪙</Text>
        </View>
      </View>

      {/* Quick Stats */}
      <View style={[styles.statsContainer, { backgroundColor: colors.card }]}>
        <View style={styles.statItem}>
          <Text style={styles.statIcon}>🏦</Text>
          <Text style={[styles.statLabel, { color: colors.textSecondary }]}>
            Account
          </Text>
          <Text style={[styles.statValue, { color: colors.text }]}>Active</Text>
        </View>
        <View
          style={[styles.statDivider, { backgroundColor: colors.border }]}
        />
        <View style={styles.statItem}>
          <Text style={styles.statIcon}>⭐</Text>
          <Text style={[styles.statLabel, { color: colors.textSecondary }]}>
            Status
          </Text>
          <Text style={[styles.statValue, { color: colors.text }]}>Gold</Text>
        </View>
        <View
          style={[styles.statDivider, { backgroundColor: colors.border }]}
        />
        <View style={styles.statItem}>
          <Text style={styles.statIcon}>🔒</Text>
          <Text style={[styles.statLabel, { color: colors.textSecondary }]}>
            Security
          </Text>
          <Text style={[styles.statValue, { color: colors.text }]}>
            Secured
          </Text>
        </View>
      </View>

      {/* Dark Mode Toggle */}
      <TouchableOpacity
        style={[styles.settingCard, { backgroundColor: colors.card }]}
        onPress={handleToggleTheme}
        activeOpacity={0.7}
      >
        <View style={styles.settingRow}>
          <Text style={styles.settingIcon}>{isDark ? "🌙" : "☀️"}</Text>
          <Text style={[styles.settingLabel, { color: colors.text }]}>
            {isDark ? "Dark Mode" : "Light Mode"}
          </Text>
          <View
            style={[
              styles.toggleTrack,
              { backgroundColor: isDark ? colors.gold : "#767577" },
            ]}
          >
            <View
              style={[
                styles.toggleThumb,
                {
                  backgroundColor: isDark ? colors.darkGold : "#f4f3f4",
                  transform: [{ translateX: isDark ? 20 : 0 }],
                },
              ]}
            />
          </View>
        </View>
      </TouchableOpacity>

      {/* Biometric Toggle */}
      {biometricAvailable && (
        <TouchableOpacity
          style={[styles.settingCard, { backgroundColor: colors.card }]}
          onPress={handleToggleBiometric}
          activeOpacity={0.7}
        >
          <View style={styles.settingRow}>
            <Text style={styles.settingIcon}>
              {biometricType === "Face ID" ? "🔐" : "👆"}
            </Text>
            <Text style={[styles.settingLabel, { color: colors.text }]}>
              {biometricType} Login
            </Text>
            <View
              style={[
                styles.toggleTrack,
                { backgroundColor: biometricEnabled ? colors.green : "#767577" },
              ]}
            >
              <View
                style={[
                  styles.toggleThumb,
                  {
                    backgroundColor: biometricEnabled ? "#FFFFFF" : "#f4f3f4",
                    transform: [{ translateX: biometricEnabled ? 20 : 0 }],
                  },
                ]}
              />
            </View>
          </View>
        </TouchableOpacity>
      )}

      {/* Logout Button */}
      <TouchableOpacity
        style={[styles.logoutButton, { backgroundColor: colors.card }]}
        onPress={handleLogout}
      >
        <Text style={styles.logoutText}>🚪 Logout</Text>
      </TouchableOpacity>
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
  loadingText: {
    marginTop: 15,
    fontSize: 16,
    fontWeight: "600",
  },
  errorIcon: {
    fontSize: 48,
    marginBottom: 10,
  },
  errorText: {
    color: "#FF6B6B",
    fontSize: 16,
    fontWeight: "600",
  },
  profileCard: {
    borderRadius: 25,
    padding: 30,
    alignItems: "center",
    marginBottom: 20,
    shadowColor: "#FFD700",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
    elevation: 8,
  },
  coinFrame: {
    width: 130,
    height: 130,
    borderRadius: 65,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 4,
    marginBottom: 20,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 6,
    elevation: 6,
  },
  profileImage: {
    width: 118,
    height: 118,
    borderRadius: 59,
  },
  placeholderImage: {
    width: 118,
    height: 118,
    borderRadius: 59,
    justifyContent: "center",
    alignItems: "center",
  },
  placeholderText: {
    fontSize: 48,
    fontWeight: "bold",
  },
  username: {
    fontSize: 28,
    fontWeight: "bold",
    marginBottom: 8,
  },
  memberBadge: {
    fontSize: 14,
    fontWeight: "600",
  },
  balanceCard: {
    borderRadius: 20,
    padding: 25,
    alignItems: "center",
    marginBottom: 20,
    borderWidth: 3,
    position: "relative",
    overflow: "hidden",
  },
  balanceLabel: {
    fontSize: 14,
    color: "#1a365d",
    fontWeight: "600",
    marginBottom: 8,
  },
  balanceAmount: {
    fontSize: 36,
    fontWeight: "bold",
    color: "#1a365d",
  },
  coinDecoration: {
    position: "absolute",
    right: -10,
    bottom: -10,
    opacity: 0.3,
  },
  coinDecorationText: {
    fontSize: 80,
  },
  statsContainer: {
    borderRadius: 20,
    padding: 20,
    flexDirection: "row",
    justifyContent: "space-around",
    marginBottom: 20,
  },
  statItem: {
    alignItems: "center",
    flex: 1,
  },
  statIcon: {
    fontSize: 24,
    marginBottom: 8,
  },
  statLabel: {
    fontSize: 12,
    marginBottom: 4,
  },
  statValue: {
    fontSize: 14,
    fontWeight: "bold",
  },
  statDivider: {
    width: 1,
    marginVertical: 5,
  },
  settingCard: {
    borderRadius: 15,
    padding: 5,
    marginBottom: 20,
  },
  settingRow: {
    flexDirection: "row",
    alignItems: "center",
    padding: 15,
  },
  settingIcon: {
    fontSize: 24,
    marginRight: 12,
  },
  settingLabel: {
    flex: 1,
    fontSize: 16,
    fontWeight: "600",
  },
  toggleTrack: {
    width: 50,
    height: 30,
    borderRadius: 15,
    justifyContent: "center",
    paddingHorizontal: 3,
  },
  toggleThumb: {
    width: 24,
    height: 24,
    borderRadius: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 2,
    elevation: 2,
  },
  logoutButton: {
    borderRadius: 15,
    padding: 18,
    alignItems: "center",
    borderWidth: 2,
    borderColor: "#FF6B6B",
  },
  logoutText: {
    color: "#FF6B6B",
    fontSize: 16,
    fontWeight: "bold",
  },
});
