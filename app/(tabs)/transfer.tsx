import { getAllUsers, me } from "@/api/Auth";
import { transfer } from "@/api/transactions";
import CoinButton from "@/components/CoinButton";
import { useTheme } from "@/context/ThemeContext";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import React, { useState } from "react";
import {
  Alert,
  FlatList,
  Image,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

export default function Transfer() {
  const { colors } = useTheme();
  const [amount, setAmount] = useState("");
  const [selectedUser, setSelectedUser] = useState<any>(null);
  const [error, setError] = useState("");
  const queryClient = useQueryClient();

  // Silver theme colors
  const silver = "#C0C0C0";
  const darkSilver = "#708090";

  const { data: currentUser } = useQuery({
    queryKey: ["me"],
    queryFn: me,
  });

  const { data: userData } = useQuery({
    queryKey: ["users"],
    queryFn: getAllUsers,
  });

  const currentBalance = currentUser?.data?.balance || 0;
  const users = userData?.data || [];

  const availableRecipients = users.filter(
    (user: any) => user._id !== currentUser?.data?._id
  );

  const { mutate, isPending } = useMutation({
    mutationKey: ["transfer"],
    mutationFn: ({ amount, toUserId }: { amount: number; toUserId: string }) =>
      transfer(amount, toUserId),
    onSuccess: () => {
      setError("");
      Alert.alert(
        "Success",
        `$${amount} transferred to ${selectedUser?.username}!`
      );
      setAmount("");
      setSelectedUser(null);
      queryClient.invalidateQueries({ queryKey: ["me"] });
    },
    onError: (err: any) => {
      setError(err?.response?.data?.message || "Transfer failed");
    },
  });

  const handleTransfer = () => {
    const numAmount = parseFloat(amount);

    if (!selectedUser) {
      setError("Please select a recipient");
      return;
    }

    if (!amount || isNaN(numAmount)) {
      setError("Please enter a valid amount");
      return;
    }

    if (numAmount <= 0) {
      setError("Amount must be greater than $0");
      return;
    }

    if (numAmount > currentBalance) {
      setError(
        `Insufficient funds. Your balance is $${currentBalance.toFixed(2)}`
      );
      return;
    }

    setError("");
    mutate({ amount: numAmount, toUserId: selectedUser.username });
  };

  const renderUser = ({ item }: { item: any }) => (
    <TouchableOpacity
      style={[
        styles.userItem,
        { borderBottomColor: colors.border },
        selectedUser?._id === item._id && { backgroundColor: colors.lightGold },
      ]}
      onPress={() => setSelectedUser(item)}
    >
      {item.image ? (
        <Image source={{ uri: item.image }} style={styles.userImage} />
      ) : (
        <View style={[styles.userImagePlaceholder, { backgroundColor: darkSilver }]}>
          <Text style={styles.userInitial}>
            {item.username?.charAt(0).toUpperCase()}
          </Text>
        </View>
      )}
      <Text style={[styles.userName, { color: colors.text }]}>{item.username}</Text>
      {selectedUser?._id === item._id && (
        <Text style={[styles.checkmark, { color: darkSilver }]}>✓</Text>
      )}
    </TouchableOpacity>
  );

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      style={{ flex: 1 }}
    >
      <View style={[styles.container, { backgroundColor: colors.primary }]}>
        <View style={[styles.balanceCard, { backgroundColor: darkSilver, borderColor: silver }]}>
          <Text style={styles.balanceLabel}>Your Balance</Text>
          <Text style={styles.balanceAmount}>${currentBalance.toFixed(2)}</Text>
        </View>

        <Text style={[styles.sectionTitle, { color: colors.text }]}>Select Recipient</Text>
        <View style={[styles.usersList, { backgroundColor: colors.card }]}>
          <FlatList
            data={availableRecipients}
            renderItem={renderUser}
            keyExtractor={(item) => item._id}
            showsVerticalScrollIndicator={false}
          />
        </View>

        <Text style={[styles.sectionTitle, { color: colors.text }]}>Amount</Text>
        <View style={[styles.inputContainer, { backgroundColor: colors.card, borderColor: silver }]}>
          <Text style={[styles.dollarSign, { color: darkSilver }]}>$</Text>
          <TextInput
            style={[styles.input, { color: colors.text }]}
            placeholder="0.00"
            value={amount}
            onChangeText={setAmount}
            keyboardType="numeric"
            placeholderTextColor={colors.textSecondary}
          />
        </View>

        {error ? <Text style={styles.error}>{error}</Text> : null}

        <View style={styles.buttonContainer}>
          <CoinButton
            title={isPending ? "..." : "Transfer"}
            onPress={handleTransfer}
            disabled={isPending}
            loading={isPending}
            size="large"
            variant="silver"
          />
        </View>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
  },
  balanceCard: {
    borderRadius: 20,
    padding: 20,
    alignItems: "center",
    marginBottom: 20,
    borderWidth: 3,
  },
  balanceLabel: {
    color: "#FFFFFF",
    fontSize: 14,
    opacity: 0.8,
    fontWeight: "600",
  },
  balanceAmount: {
    color: "#FFFFFF",
    fontSize: 32,
    fontWeight: "bold",
    marginTop: 5,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "700",
    marginBottom: 10,
  },
  usersList: {
    borderRadius: 15,
    maxHeight: 180,
    marginBottom: 20,
  },
  userItem: {
    flexDirection: "row",
    alignItems: "center",
    padding: 12,
    borderBottomWidth: 1,
  },
  userImage: {
    width: 40,
    height: 40,
    borderRadius: 20,
    marginRight: 12,
  },
  userImagePlaceholder: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },
  userInitial: {
    color: "#FFFFFF",
    fontSize: 18,
    fontWeight: "bold",
  },
  userName: {
    flex: 1,
    fontSize: 16,
    fontWeight: "500",
  },
  checkmark: {
    fontSize: 20,
    fontWeight: "bold",
  },
  inputContainer: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 15,
    paddingHorizontal: 15,
    marginBottom: 10,
    borderWidth: 2,
  },
  dollarSign: {
    fontSize: 28,
    fontWeight: "bold",
    marginRight: 5,
  },
  input: {
    flex: 1,
    fontSize: 28,
    padding: 15,
    fontWeight: "600",
  },
  error: {
    color: "#FF6B6B",
    marginTop: 10,
    textAlign: "center",
    fontWeight: "600",
  },
  buttonContainer: {
    alignItems: "center",
    marginTop: 20,
  },
});
