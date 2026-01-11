import { darkColors, lightColors } from "@/context/ThemeContext";
import React from "react";
import { StyleSheet, Text, View } from "react-native";

export interface TransactionData {
  _id: string;
  type: "deposit" | "withdraw" | "transfer";
  amount: number;
  createdAt: string;
  from?: { username: string };
  to?: { username: string };
  balance?: number;
}

interface ReceiptProps {
  transaction: TransactionData;
  isDark?: boolean;
}

const Receipt = ({ transaction, isDark = false }: ReceiptProps) => {
  const colors = isDark ? darkColors : lightColors;

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  const formatTime = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    });
  };

  const formatAmount = (amount: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
    }).format(amount);
  };

  const getTypeIcon = () => {
    switch (transaction.type) {
      case "deposit":
        return "💰";
      case "withdraw":
        return "💸";
      case "transfer":
        return "💳";
      default:
        return "🪙";
    }
  };

  const getTypeColor = () => {
    switch (transaction.type) {
      case "deposit":
        return colors.green;
      case "withdraw":
        return colors.red;
      case "transfer":
        return colors.orange;
      default:
        return colors.textSecondary;
    }
  };

  const getTypeLabel = () => {
    switch (transaction.type) {
      case "deposit":
        return "DEPOSIT";
      case "withdraw":
        return "WITHDRAWAL";
      case "transfer":
        return "TRANSFER";
      default:
        return "TRANSACTION";
    }
  };

  const truncateId = (id: string) => {
    if (id.length > 12) {
      return `${id.slice(0, 6)}...${id.slice(-6)}`;
    }
    return id;
  };

  return (
    <View style={[styles.receipt, { backgroundColor: "#FFFFFF" }]}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.bankLogo}>🏦</Text>
        <Text style={styles.bankName}>G-Bank</Text>
        <Text style={styles.bankTagline}>Your Trusted Digital Bank</Text>
      </View>

      {/* Decorative Line */}
      <View style={styles.decorativeLine}>
        <Text style={styles.decorativeText}>
          ════════════════════════════════
        </Text>
      </View>

      {/* Transaction Type Badge */}
      <View
        style={[styles.typeBadge, { backgroundColor: getTypeColor() + "20" }]}
      >
        <Text style={styles.typeIcon}>{getTypeIcon()}</Text>
        <Text style={[styles.typeLabel, { color: getTypeColor() }]}>
          {getTypeLabel()}
        </Text>
      </View>

      {/* Transaction Details */}
      <View style={styles.detailsSection}>
        {/* Transaction ID */}
        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>Transaction ID</Text>
          <Text style={styles.detailValue}>{truncateId(transaction._id)}</Text>
        </View>

        {/* Dotted Line */}
        <Text style={styles.dottedLine}>
          · · · · · · · · · · · · · · · · · · · · · · · · · · · ·
        </Text>

        {/* Date */}
        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>Date</Text>
          <Text style={styles.detailValue}>
            {formatDate(transaction.createdAt)}
          </Text>
        </View>

        {/* Time */}
        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>Time</Text>
          <Text style={styles.detailValue}>
            {formatTime(transaction.createdAt)}
          </Text>
        </View>

        {/* Dotted Line */}
        <Text style={styles.dottedLine}>
          · · · · · · · · · · · · · · · · · · · · · · · · · · · ·
        </Text>

        {/* Transfer Details */}
        {transaction.type === "transfer" && (
          <>
            {transaction.from && (
              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>From</Text>
                <Text style={styles.detailValue}>
                  {transaction.from.username}
                </Text>
              </View>
            )}
            {transaction.to && (
              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>To</Text>
                <Text style={styles.detailValue}>
                  {transaction.to.username}
                </Text>
              </View>
            )}
            <Text style={styles.dottedLine}>
              · · · · · · · · · · · · · · · · · · · · · · · · · · · ·
            </Text>
          </>
        )}

        {/* Amount */}
        <View style={styles.amountSection}>
          <Text style={styles.amountLabel}>AMOUNT</Text>
          <Text style={[styles.amountValue, { color: getTypeColor() }]}>
            {transaction.type === "deposit" ? "+" : "-"}
            {formatAmount(transaction.amount)}
          </Text>
        </View>

        {/* Balance (if available) */}
        {transaction.balance !== undefined && (
          <View style={styles.balanceSection}>
            <Text style={styles.balanceLabel}>New Balance</Text>
            <Text style={styles.balanceValue}>
              {formatAmount(transaction.balance)}
            </Text>
          </View>
        )}
      </View>

      {/* Decorative Line */}
      <View style={styles.decorativeLine}>
        <Text style={styles.decorativeText}>
          ════════════════════════════════
        </Text>
      </View>

      {/* Footer */}
      <View style={styles.footer}>
        <Text style={styles.footerText}>Thank you for banking with us!</Text>
        <Text style={styles.footerSubtext}>
          Keep this receipt for your records
        </Text>
        <View style={styles.footerCoins}>
          <Text style={styles.footerCoinText}>🪙 🪙 🪙</Text>
        </View>
      </View>

      {/* Timestamp */}
      <Text style={styles.timestamp}>
        Generated: {new Date().toLocaleString()}
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  receipt: {
    padding: 25,
    borderRadius: 15,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 10,
    elevation: 8,
  },
  header: {
    alignItems: "center",
    marginBottom: 15,
  },
  bankLogo: {
    fontSize: 48,
    marginBottom: 5,
  },
  bankName: {
    fontSize: 28,
    fontWeight: "bold",
    color: "#1a365d",
    letterSpacing: 2,
  },
  bankTagline: {
    fontSize: 12,
    color: "#666",
    marginTop: 2,
  },
  decorativeLine: {
    alignItems: "center",
    marginVertical: 10,
  },
  decorativeText: {
    color: "#B8860B",
    fontSize: 10,
    letterSpacing: -1,
  },
  typeBadge: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 25,
    marginVertical: 15,
    alignSelf: "center",
  },
  typeIcon: {
    fontSize: 24,
    marginRight: 10,
  },
  typeLabel: {
    fontSize: 18,
    fontWeight: "bold",
    letterSpacing: 2,
  },
  detailsSection: {
    marginVertical: 10,
  },
  detailRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 8,
  },
  detailLabel: {
    fontSize: 14,
    color: "#666",
    fontWeight: "500",
  },
  detailValue: {
    fontSize: 14,
    color: "#1a365d",
    fontWeight: "600",
    textAlign: "right",
    flex: 1,
    marginLeft: 20,
  },
  dottedLine: {
    color: "#ccc",
    fontSize: 10,
    textAlign: "center",
    marginVertical: 8,
    letterSpacing: -1,
  },
  amountSection: {
    alignItems: "center",
    marginVertical: 20,
    paddingVertical: 15,
    backgroundColor: "#f8f8f8",
    borderRadius: 15,
  },
  amountLabel: {
    fontSize: 12,
    color: "#666",
    fontWeight: "600",
    letterSpacing: 2,
    marginBottom: 5,
  },
  amountValue: {
    fontSize: 36,
    fontWeight: "bold",
  },
  balanceSection: {
    alignItems: "center",
    marginTop: 10,
  },
  balanceLabel: {
    fontSize: 12,
    color: "#666",
  },
  balanceValue: {
    fontSize: 18,
    fontWeight: "600",
    color: "#1a365d",
  },
  footer: {
    alignItems: "center",
    marginTop: 15,
  },
  footerText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#1a365d",
  },
  footerSubtext: {
    fontSize: 11,
    color: "#999",
    marginTop: 3,
  },
  footerCoins: {
    marginTop: 10,
  },
  footerCoinText: {
    fontSize: 20,
  },
  timestamp: {
    fontSize: 9,
    color: "#bbb",
    textAlign: "center",
    marginTop: 15,
  },
});

export default Receipt;
