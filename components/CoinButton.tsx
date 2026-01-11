import React from "react";
import {
  ActivityIndicator,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

interface CoinButtonProps {
  title: string;
  onPress: () => void;
  disabled?: boolean;
  loading?: boolean;
  size?: "small" | "medium" | "large";
  variant?: "gold" | "silver" | "bronze";
}

const sizeMap = {
  small: 70,
  medium: 100,
  large: 130,
};

const variantColors = {
  gold: {
    edge: "#B8860B",
    face: "#FFD700",
    border: "#DAA520",
    text: "#5C4033",
  },
  silver: {
    edge: "#708090",
    face: "#C0C0C0",
    border: "#A9A9A9",
    text: "#2F4F4F",
  },
  bronze: {
    edge: "#8B4513",
    face: "#CD7F32",
    border: "#A0522D",
    text: "#3E2723",
  },
};

const CoinButton = ({
  title,
  onPress,
  disabled = false,
  loading = false,
  size = "medium",
  variant = "gold",
}: CoinButtonProps) => {
  const coinSize = sizeMap[size];
  const colors = variantColors[variant];

  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={disabled || loading}
      style={[
        styles.coinButton,
        {
          width: coinSize,
          height: coinSize,
          borderRadius: coinSize / 2,
          backgroundColor: colors.edge,
        },
        (disabled || loading) && styles.coinDisabled,
      ]}
      activeOpacity={0.8}
    >
      <View
        style={[
          styles.coinInner,
          {
            borderRadius: (coinSize - 8) / 2,
            backgroundColor: colors.face,
            borderColor: colors.border,
          },
        ]}
      >
        {loading ? (
          <ActivityIndicator size="small" color={colors.text} />
        ) : (
          <Text
            style={[
              styles.coinText,
              { fontSize: coinSize / 7, color: colors.text },
            ]}
            numberOfLines={2}
          >
            {title}
          </Text>
        )}
      </View>
    </TouchableOpacity>
  );
};

// Action Coin Button - larger with icon
interface ActionCoinButtonProps {
  title: string;
  icon: string;
  onPress: () => void;
  disabled?: boolean;
  loading?: boolean;
  variant?: "gold" | "silver" | "bronze";
}

export const ActionCoinButton = ({
  title,
  icon,
  onPress,
  disabled = false,
  loading = false,
  variant = "gold",
}: ActionCoinButtonProps) => {
  const colors = variantColors[variant];

  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={disabled || loading}
      style={[
        styles.actionCoin,
        { backgroundColor: colors.edge },
        (disabled || loading) && styles.coinDisabled,
      ]}
      activeOpacity={0.8}
    >
      <View
        style={[
          styles.actionCoinFace,
          {
            backgroundColor: colors.face,
            borderColor: colors.border,
          },
        ]}
      >
        {loading ? (
          <ActivityIndicator size="large" color={colors.text} />
        ) : (
          <>
            <Text style={styles.actionIcon}>{icon}</Text>
            <Text style={[styles.actionLabel, { color: colors.text }]}>
              {title}
            </Text>
          </>
        )}
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  coinButton: {
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 5,
    elevation: 8,
  },
  coinInner: {
    width: "90%",
    height: "90%",
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 3,
  },
  coinText: {
    fontWeight: "bold",
    textAlign: "center",
    paddingHorizontal: 5,
  },
  coinDisabled: {
    opacity: 0.5,
  },
  actionCoin: {
    width: 120,
    height: 120,
    borderRadius: 60,
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.35,
    shadowRadius: 8,
    elevation: 10,
  },
  actionCoinFace: {
    width: 108,
    height: 108,
    borderRadius: 54,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 3,
  },
  actionIcon: {
    fontSize: 32,
    marginBottom: 4,
  },
  actionLabel: {
    fontSize: 14,
    fontWeight: "bold",
  },
});

export default CoinButton;
