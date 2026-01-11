import { myTransaction } from "@/api/transactions";
import ReceiptModal from "@/components/ReceiptModal";
import { TransactionData } from "@/components/Receipt";
import { useTheme } from "@/context/ThemeContext";
import { useQuery } from "@tanstack/react-query";
import React, { useMemo, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  RefreshControl,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

type DateFilter = "all" | "today" | "week" | "month";
type TypeFilter = "all" | "deposit" | "withdraw" | "transfer";

export default function Transactions() {
  const { colors, isDark } = useTheme();
  const [amountSearch, setAmountSearch] = useState("");
  const [dateFilter, setDateFilter] = useState<DateFilter>("all");
  const [typeFilter, setTypeFilter] = useState<TypeFilter>("all");
  const [selectedTransaction, setSelectedTransaction] = useState<TransactionData | null>(null);
  const [receiptVisible, setReceiptVisible] = useState(false);

  const openReceipt = (transaction: TransactionData) => {
    setSelectedTransaction(transaction);
    setReceiptVisible(true);
  };

  const closeReceipt = () => {
    setReceiptVisible(false);
    setSelectedTransaction(null);
  };

  const { data, isLoading, error, refetch, isRefetching } = useQuery({
    queryKey: ["transactions"],
    queryFn: myTransaction,
  });

  const transactions = data?.data || [];

  const filteredTransactions = useMemo(() => {
    return transactions.filter((transaction: any) => {
      if (amountSearch) {
        const searchAmount = parseFloat(amountSearch);
        if (!isNaN(searchAmount) && transaction.amount !== searchAmount) {
          return false;
        }
      }

      if (dateFilter !== "all") {
        const transactionDate = new Date(transaction.createdAt);
        const now = new Date();

        if (dateFilter === "today") {
          const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
          const txDate = new Date(
            transactionDate.getFullYear(),
            transactionDate.getMonth(),
            transactionDate.getDate()
          );
          if (txDate.getTime() !== today.getTime()) return false;
        } else if (dateFilter === "week") {
          const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
          if (transactionDate < weekAgo) return false;
        } else if (dateFilter === "month") {
          const monthAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
          if (transactionDate < monthAgo) return false;
        }
      }

      if (typeFilter !== "all") {
        const transactionType = transaction.type?.toLowerCase();
        if (transactionType !== typeFilter) {
          return false;
        }
      }

      return true;
    });
  }, [transactions, amountSearch, dateFilter, typeFilter]);

  const hasActiveFilters =
    amountSearch !== "" || dateFilter !== "all" || typeFilter !== "all";

  const clearFilters = () => {
    setAmountSearch("");
    setDateFilter("all");
    setTypeFilter("all");
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const formatAmount = (amount: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
    }).format(amount);
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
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

  const getTypeColor = (type: string) => {
    switch (type) {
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

  const renderTransaction = ({ item }: { item: any }) => (
    <TouchableOpacity
      style={[styles.transactionItem, { backgroundColor: colors.card }]}
      onPress={() => openReceipt(item as TransactionData)}
      activeOpacity={0.7}
    >
      <View
        style={[
          styles.transactionIcon,
          { backgroundColor: getTypeColor(item.type) + "20" },
        ]}
      >
        <Text style={styles.transactionIconText}>{getTypeIcon(item.type)}</Text>
      </View>
      <View style={styles.transactionInfo}>
        <Text style={[styles.transactionType, { color: colors.text }]}>
          {item.type?.charAt(0).toUpperCase() + item.type?.slice(1)}
        </Text>
        <Text style={[styles.transactionDate, { color: colors.textSecondary }]}>
          {formatDate(item.createdAt)}
        </Text>
      </View>
      <View style={styles.transactionRight}>
        <Text
          style={[styles.transactionAmount, { color: getTypeColor(item.type) }]}
        >
          {item.type === "deposit" ? "+" : "-"}
          {formatAmount(item.amount)}
        </Text>
        <Text style={[styles.tapHint, { color: colors.textSecondary }]}>
          Tap for receipt →
        </Text>
      </View>
    </TouchableOpacity>
  );

  if (isLoading) {
    return (
      <View style={[styles.centered, { backgroundColor: colors.primary }]}>
        <View style={[styles.loadingCoin, { backgroundColor: colors.lightGold, borderColor: colors.gold }]}>
          <ActivityIndicator size="large" color={colors.darkGold} />
        </View>
        <Text style={[styles.loadingText, { color: colors.gold }]}>Loading transactions...</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={[styles.centered, { backgroundColor: colors.primary }]}>
        <Text style={styles.errorIcon}>⚠️</Text>
        <Text style={styles.errorText}>Failed to load transactions</Text>
      </View>
    );
  }

  if (transactions.length === 0) {
    return (
      <View style={[styles.centered, { backgroundColor: colors.primary }]}>
        <Text style={styles.emptyIcon}>📋</Text>
        <Text style={[styles.emptyTitle, { color: colors.gold }]}>No Transactions Yet</Text>
        <Text style={[styles.emptySubtitle, { color: colors.text }]}>
          Your transaction history will appear here
        </Text>
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.primary }]}>
      {/* Filter Section */}
      <View style={[styles.filterSection, { backgroundColor: colors.card }]}>
        {/* Search Input */}
        <View style={[styles.searchContainer, { backgroundColor: colors.lightGold, borderColor: colors.gold }]}>
          <Text style={styles.searchIcon}>🔍</Text>
          <TextInput
            style={[styles.searchInput, { color: colors.text }]}
            placeholder="Search by amount..."
            value={amountSearch}
            onChangeText={setAmountSearch}
            keyboardType="numeric"
            placeholderTextColor={colors.textSecondary}
          />
        </View>

        {/* Date Filters */}
        <View style={styles.filterRow}>
          {(["all", "today", "week", "month"] as DateFilter[]).map((filter) => (
            <TouchableOpacity
              key={filter}
              style={[
                styles.filterChip,
                { backgroundColor: colors.background },
                dateFilter === filter && { backgroundColor: colors.gold },
              ]}
              onPress={() => setDateFilter(filter)}
            >
              <Text
                style={[
                  styles.filterChipText,
                  { color: colors.textSecondary },
                  dateFilter === filter && styles.filterChipTextActive,
                ]}
              >
                {filter === "all"
                  ? "All"
                  : filter.charAt(0).toUpperCase() + filter.slice(1)}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Type Filters */}
        <View style={styles.filterRow}>
          {(["all", "deposit", "withdraw", "transfer"] as TypeFilter[]).map(
            (filter) => (
              <TouchableOpacity
                key={filter}
                style={[
                  styles.typeChip,
                  { backgroundColor: colors.background },
                  typeFilter === filter && {
                    backgroundColor:
                      filter === "all"
                        ? colors.gold
                        : filter === "deposit"
                        ? colors.green
                        : filter === "withdraw"
                        ? colors.red
                        : colors.orange,
                  },
                ]}
                onPress={() => setTypeFilter(filter)}
              >
                <Text
                  style={[
                    styles.typeChipText,
                    typeFilter === filter && styles.typeChipTextActive,
                  ]}
                >
                  {filter === "all"
                    ? "🪙 All"
                    : filter === "deposit"
                    ? "💰"
                    : filter === "withdraw"
                    ? "💸"
                    : "💳"}
                </Text>
              </TouchableOpacity>
            )
          )}
        </View>

        {/* Clear & Results */}
        <View style={styles.filterFooter}>
          {hasActiveFilters && (
            <TouchableOpacity onPress={clearFilters}>
              <Text style={[styles.clearText, { color: colors.red }]}>✕ Clear</Text>
            </TouchableOpacity>
          )}
          <Text style={[styles.resultsText, { color: colors.textSecondary }]}>
            {filteredTransactions.length} of {transactions.length}
          </Text>
        </View>
      </View>

      {/* Transactions List */}
      {filteredTransactions.length === 0 ? (
        <View style={styles.noResults}>
          <Text style={styles.noResultsIcon}>🔍</Text>
          <Text style={[styles.noResultsText, { color: colors.gold }]}>No matching transactions</Text>
        </View>
      ) : (
        <FlatList
          data={filteredTransactions}
          renderItem={renderTransaction}
          keyExtractor={(item) => item._id}
          contentContainerStyle={styles.listContent}
          refreshControl={
            <RefreshControl
              refreshing={isRefetching}
              onRefresh={refetch}
              colors={[colors.gold]}
              tintColor={colors.gold}
            />
          }
          ItemSeparatorComponent={() => <View style={styles.separator} />}
        />
      )}

      {/* Receipt Modal */}
      <ReceiptModal
        visible={receiptVisible}
        onClose={closeReceipt}
        transaction={selectedTransaction}
        isDark={isDark}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  centered: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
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
  emptyIcon: {
    fontSize: 64,
    marginBottom: 15,
  },
  emptyTitle: {
    fontSize: 22,
    fontWeight: "bold",
    marginBottom: 8,
  },
  emptySubtitle: {
    fontSize: 14,
    opacity: 0.7,
  },
  filterSection: {
    padding: 15,
    borderBottomLeftRadius: 25,
    borderBottomRightRadius: 25,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 5,
  },
  searchContainer: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 15,
    paddingHorizontal: 15,
    marginBottom: 12,
    borderWidth: 2,
  },
  searchIcon: {
    fontSize: 18,
    marginRight: 10,
  },
  searchInput: {
    flex: 1,
    paddingVertical: 12,
    fontSize: 16,
  },
  filterRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 10,
  },
  filterChip: {
    flex: 1,
    paddingVertical: 8,
    marginHorizontal: 3,
    borderRadius: 20,
    alignItems: "center",
  },
  filterChipText: {
    fontSize: 12,
    fontWeight: "600",
  },
  filterChipTextActive: {
    color: "#1a365d",
  },
  typeChip: {
    flex: 1,
    paddingVertical: 10,
    marginHorizontal: 3,
    borderRadius: 20,
    alignItems: "center",
  },
  typeChipText: {
    fontSize: 16,
  },
  typeChipTextActive: {
    color: "#FFFFFF",
  },
  filterFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 5,
  },
  clearText: {
    fontSize: 14,
    fontWeight: "600",
  },
  resultsText: {
    fontSize: 12,
  },
  listContent: {
    padding: 15,
  },
  transactionItem: {
    padding: 15,
    borderRadius: 15,
    flexDirection: "row",
    alignItems: "center",
  },
  transactionIcon: {
    width: 45,
    height: 45,
    borderRadius: 22.5,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },
  transactionIconText: {
    fontSize: 22,
  },
  transactionInfo: {
    flex: 1,
  },
  transactionType: {
    fontSize: 16,
    fontWeight: "600",
    marginBottom: 4,
  },
  transactionDate: {
    fontSize: 12,
  },
  transactionRight: {
    alignItems: "flex-end",
  },
  transactionAmount: {
    fontSize: 16,
    fontWeight: "bold",
  },
  tapHint: {
    fontSize: 10,
    marginTop: 4,
  },
  separator: {
    height: 10,
  },
  noResults: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  noResultsIcon: {
    fontSize: 48,
    marginBottom: 10,
  },
  noResultsText: {
    fontSize: 16,
    fontWeight: "600",
  },
});
