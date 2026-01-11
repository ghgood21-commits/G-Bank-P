import { me } from "@/api/Auth";
import { withdrawal } from "@/api/transactions";
import CoinButton from "@/components/CoinButton";
import { useTheme } from "@/context/ThemeContext";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import React, { useState } from "react";
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";

export default function Withdraw() {
  const { colors } = useTheme();
  const [amount, setAmount] = useState("");
  const [error, setError] = useState("");
  const queryClient = useQueryClient();

  const { data: userData } = useQuery({
    queryKey: ["me"],
    queryFn: me,
  });

  const currentBalance = userData?.data?.balance || 0;

  const { mutate, isPending } = useMutation({
    mutationKey: ["withdraw"],
    mutationFn: (withdrawAmount: number) => withdrawal(withdrawAmount),
    onSuccess: () => {
      setError("");
      Alert.alert("Success", `$${amount} withdrawn successfully!`);
      setAmount("");
      queryClient.invalidateQueries({ queryKey: ["me"] });
    },
    onError: (err: any) => {
      setError(err?.response?.data?.message || "Withdrawal failed");
    },
  });

  const handleWithdraw = () => {
    const numAmount = parseFloat(amount);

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
    mutate(numAmount);
  };

  // Bronze colors for withdraw theme
  const bronze = "#CD7F32";
  const darkBronze = "#8B4513";

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      style={{ flex: 1 }}
    >
      <View style={[styles.container, { backgroundColor: colors.primary }]}>
        <View style={[styles.card, { backgroundColor: colors.card }]}>
          <Text style={[styles.title, { color: darkBronze }]}>💸 Withdraw Funds</Text>
          
          <View style={[styles.balanceInfo, { backgroundColor: colors.lightGold, borderColor: bronze }]}>
            <Text style={[styles.balanceLabel, { color: colors.textSecondary }]}>Available Balance</Text>
            <Text style={[styles.balanceAmount, { color: darkBronze }]}>
              ${currentBalance.toFixed(2)}
            </Text>
          </View>

          <Text style={[styles.label, { color: colors.textSecondary }]}>Amount</Text>
          <View style={[styles.inputContainer, { backgroundColor: colors.lightGold, borderColor: bronze }]}>
            <Text style={[styles.dollarSign, { color: darkBronze }]}>$</Text>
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
              title={isPending ? "..." : "Withdraw"}
              onPress={handleWithdraw}
              disabled={isPending}
              loading={isPending}
              size="large"
              variant="bronze"
            />
          </View>
        </View>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    justifyContent: "center",
  },
  card: {
    borderRadius: 20,
    padding: 30,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 12,
    elevation: 8,
  },
  title: {
    fontSize: 28,
    fontWeight: "bold",
    textAlign: "center",
    marginBottom: 20,
  },
  balanceInfo: {
    padding: 15,
    borderRadius: 15,
    alignItems: "center",
    marginBottom: 20,
    borderWidth: 2,
  },
  balanceLabel: {
    fontSize: 12,
    fontWeight: "600",
  },
  balanceAmount: {
    fontSize: 28,
    fontWeight: "bold",
    marginTop: 5,
  },
  label: {
    fontSize: 14,
    marginBottom: 8,
    fontWeight: "600",
  },
  inputContainer: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 15,
    paddingHorizontal: 15,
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
    color: "red",
    marginTop: 10,
    textAlign: "center",
  },
  buttonContainer: {
    alignItems: "center",
    marginTop: 30,
  },
});
