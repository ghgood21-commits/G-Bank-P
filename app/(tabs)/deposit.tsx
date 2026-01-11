import { deposit } from "@/api/transactions";
import CoinButton from "@/components/CoinButton";
import { useTheme } from "@/context/ThemeContext";
import { useMutation, useQueryClient } from "@tanstack/react-query";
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

export default function Deposit() {
  const { colors } = useTheme();
  const [amount, setAmount] = useState("");
  const [error, setError] = useState("");
  const queryClient = useQueryClient();

  const { mutate, isPending } = useMutation({
    mutationKey: ["deposit"],
    mutationFn: (depositAmount: number) => deposit(depositAmount),
    onSuccess: (data) => {
      console.log("=== DEPOSIT SUCCESS ===", data);
      setError("");
      Alert.alert("Success", `$${amount} deposited successfully!`);
      setAmount("");
      queryClient.invalidateQueries({ queryKey: ["me"] });
    },
    onError: (err: any) => {
      console.log("=== DEPOSIT ERROR ===");
      console.log("Response data:", err?.response?.data);
      setError(
        err?.response?.data?.msg ||
          err?.response?.data.message ||
          "Deposit failed"
      );
    },
  });

  const handleDeposit = () => {
    console.log("=== HANDLE DEPOSIT CALLED ===");
    const numAmount = parseFloat(amount);

    if (!amount || isNaN(numAmount)) {
      setError("Please enter a valid amount");
      return;
    }

    if (numAmount <= 0) {
      setError("Amount must be greater than $0");
      return;
    }

    setError("");
    console.log("=== CALLING DEPOSIT MUTATION ===", numAmount);
    mutate(numAmount);
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      style={{ flex: 1 }}
    >
      <View style={[styles.container, { backgroundColor: colors.primary }]}>
        <View style={[styles.card, { backgroundColor: colors.card }]}>
          <Text style={[styles.title, { color: colors.darkGold }]}>💰 Deposit Funds</Text>

          <Text style={[styles.label, { color: colors.textSecondary }]}>Amount</Text>
          <View style={[styles.inputContainer, { backgroundColor: colors.lightGold, borderColor: colors.gold }]}>
            <Text style={[styles.dollarSign, { color: colors.darkGold }]}>$</Text>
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
              title={isPending ? "..." : "Deposit"}
              onPress={handleDeposit}
              disabled={isPending}
              loading={isPending}
              size="large"
              variant="gold"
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
    marginBottom: 30,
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
