import { useTheme } from "@/context/ThemeContext";
import { Tabs } from "expo-router";
import { StyleSheet, Text, View } from "react-native";

// Custom coin-shaped tab icon component
const CoinTabIcon = ({
  emoji,
  focused,
  activeColor,
  inactiveColor,
}: {
  emoji: string;
  focused: boolean;
  activeColor: string;
  inactiveColor: string;
}) => (
  <View
    style={[
      styles.coinIcon,
      focused
        ? [styles.coinIconActive, { backgroundColor: activeColor, borderColor: "#B8860B" }]
        : [styles.coinIconInactive, { borderColor: inactiveColor }],
    ]}
  >
    <Text style={styles.coinEmoji}>{emoji}</Text>
  </View>
);

export default function TabsLayout() {
  const { colors } = useTheme();

  return (
    <Tabs
      screenOptions={{
        tabBarStyle: [styles.tabBar, { backgroundColor: colors.primary }],
        tabBarActiveTintColor: colors.gold,
        tabBarInactiveTintColor: colors.textSecondary,
        tabBarLabelStyle: styles.tabLabel,
        headerStyle: [styles.header, { backgroundColor: colors.primary }],
        headerTintColor: colors.gold,
        headerTitleStyle: styles.headerTitle,
      }}
    >
      <Tabs.Screen
        name="home"
        options={{
          title: "Home",
          headerTitle: "🏦 G-Bank",
          tabBarIcon: ({ focused }) => (
            <CoinTabIcon
              emoji="🏠"
              focused={focused}
              activeColor={colors.gold}
              inactiveColor={colors.textSecondary}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="deposit"
        options={{
          title: "Deposit",
          headerTitle: "💰 Deposit",
          tabBarIcon: ({ focused }) => (
            <CoinTabIcon
              emoji="💰"
              focused={focused}
              activeColor={colors.gold}
              inactiveColor={colors.textSecondary}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="withdraw"
        options={{
          title: "Withdraw",
          headerTitle: "💸 Withdraw",
          tabBarIcon: ({ focused }) => (
            <CoinTabIcon
              emoji="💸"
              focused={focused}
              activeColor={colors.gold}
              inactiveColor={colors.textSecondary}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="transfer"
        options={{
          title: "Transfer",
          headerTitle: "💳 Transfer",
          tabBarIcon: ({ focused }) => (
            <CoinTabIcon
              emoji="💳"
              focused={focused}
              activeColor={colors.gold}
              inactiveColor={colors.textSecondary}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="transactions"
        options={{
          title: "History",
          headerTitle: "📜 History",
          tabBarIcon: ({ focused }) => (
            <CoinTabIcon
              emoji="📜"
              focused={focused}
              activeColor={colors.gold}
              inactiveColor={colors.textSecondary}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="users"
        options={{
          title: "Users",
          headerTitle: "👥 Users",
          tabBarIcon: ({ focused }) => (
            <CoinTabIcon
              emoji="👥"
              focused={focused}
              activeColor={colors.gold}
              inactiveColor={colors.textSecondary}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: "Profile",
          headerTitle: "👤 Profile",
          tabBarIcon: ({ focused }) => (
            <CoinTabIcon
              emoji="👤"
              focused={focused}
              activeColor={colors.gold}
              inactiveColor={colors.textSecondary}
            />
          ),
        }}
      />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    borderTopWidth: 0,
    height: 70,
    paddingBottom: 10,
    paddingTop: 5,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 10,
  },
  tabLabel: {
    fontSize: 10,
    fontWeight: "600",
    marginTop: 2,
  },
  header: {
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 5,
  },
  headerTitle: {
    fontWeight: "bold",
    fontSize: 18,
  },
  coinIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 2,
  },
  coinIconActive: {
    shadowColor: "#FFD700",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.5,
    shadowRadius: 4,
    elevation: 5,
  },
  coinIconInactive: {
    backgroundColor: "transparent",
  },
  coinEmoji: {
    fontSize: 18,
  },
});
