import { login } from "@/api/Auth";
import {
  authenticateWithBiometric,
  enableBiometricLogin,
  getBiometricType,
  getStoredCredentials,
  isBiometricEnrolled,
  isBiometricLoginEnabled,
  isBiometricSupported,
} from "@/api/biometric";
import { setToken } from "@/api/storage";
import CoinButton from "@/components/CoinButton";
import AuthContext from "@/context/AuthContext";
import { useTheme } from "@/context/ThemeContext";
import { useMutation } from "@tanstack/react-query";
import { router } from "expo-router";
import React, { useContext, useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

const Index = () => {
  const { colors } = useTheme();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const { setIsAuthenticated } = useContext(AuthContext);
  const [biometricType, setBiometricType] = useState("Face ID");
  const [checkingBiometric, setCheckingBiometric] = useState(true);
  const [biometricReady, setBiometricReady] = useState(false);
  const [pendingCredentials, setPendingCredentials] = useState<{
    username: string;
    password: string;
  } | null>(null);

  // Check for biometric login on app open
  useEffect(() => {
    checkBiometricLogin();
  }, []);

  const checkBiometricLogin = async () => {
    try {
      console.log("=== CHECKING BIOMETRIC LOGIN ===");
      const supported = await isBiometricSupported();
      const enrolled = await isBiometricEnrolled();
      const enabled = await isBiometricLoginEnabled();

      console.log("Biometric supported:", supported);
      console.log("Biometric enrolled:", enrolled);
      console.log("Biometric enabled:", enabled);

      // Get biometric type for display
      const type = await getBiometricType();
      setBiometricType(type);

      // Set if biometric is ready to use (for showing the button)
      setBiometricReady(supported && enrolled && enabled);

      if (supported && enrolled && enabled) {
        // Try biometric login
        const success = await authenticateWithBiometric();
        console.log("Biometric auth result:", success);

        if (success) {
          const credentials = await getStoredCredentials();
          if (credentials) {
            console.log("Auto-login with stored credentials");
            // Auto-login with stored credentials
            loginMutation.mutate({
              username: credentials.username,
              password: credentials.password,
            });
            return;
          }
        }
      }
    } catch (error) {
      console.log("Biometric check error:", error);
    } finally {
      setCheckingBiometric(false);
    }
  };

  // Manual biometric login trigger
  const handleBiometricLogin = async () => {
    try {
      const success = await authenticateWithBiometric();
      if (success) {
        const credentials = await getStoredCredentials();
        if (credentials) {
          loginMutation.mutate({
            username: credentials.username,
            password: credentials.password,
          });
        }
      }
    } catch (error) {
      console.log("Biometric login error:", error);
      setError("Biometric authentication failed");
    }
  };

  const loginMutation = useMutation({
    mutationKey: ["login"],
    mutationFn: (creds: { username: string; password: string }) =>
      login({ username: creds.username, password: creds.password }),
    onSuccess: async (data, variables) => {
      console.log("=== LOGIN RESPONSE ===", data);
      const token = data?.token || data?.data?.token;
      console.log("=== EXTRACTED TOKEN ===", token);

      if (token) {
        await setToken(token);
        console.log("=== TOKEN SAVED ===");
        setIsAuthenticated(true);

        // Check if should ask to enable biometrics
        const supported = await isBiometricSupported();
        const enrolled = await isBiometricEnrolled();
        const alreadyEnabled = await isBiometricLoginEnabled();

        console.log("=== BIOMETRIC CHECK FOR PROMPT ===");
        console.log("Supported:", supported);
        console.log("Enrolled:", enrolled);
        console.log("Already enabled:", alreadyEnabled);
        console.log("Variables (credentials):", variables);

        if (supported && enrolled && !alreadyEnabled) {
          // Store credentials and show prompt
          setPendingCredentials(variables);
          showBiometricPrompt(variables);
        } else {
          router.push("/(tabs)/home");
        }
      } else {
        setError("Login failed - no token received");
      }
    },
    onError: (err: any) => {
      console.log("=== LOGIN ERROR ===", err?.response?.data);
      setError(err?.response?.data?.message || "Invalid username or password");
    },
  });

  const showBiometricPrompt = (creds: {
    username: string;
    password: string;
  }) => {
    Alert.alert(
      `Enable ${biometricType}?`,
      `Would you like to use ${biometricType} to login next time? Your credentials will be stored securely.`,
      [
        {
          text: "Not Now",
          style: "cancel",
          onPress: () => {
            router.push("/(tabs)/home");
          },
        },
        {
          text: "Enable",
          onPress: async () => {
            await enableBiometricLogin(creds.username, creds.password);
            console.log("Biometric login enabled!");
            Alert.alert("Success", `${biometricType} login has been enabled!`);
            router.push("/(tabs)/home");
          },
        },
      ]
    );
  };

  const handleLogin = () => {
    // Store credentials for potential biometric enable prompt
    setPendingCredentials({ username, password });
    loginMutation.mutate({ username, password });
  };

  // Show loading while checking biometrics
  if (checkingBiometric) {
    return (
      <View style={[styles.container, { backgroundColor: colors.primary }]}>
        <View style={styles.header}>
          <Text style={styles.logo}>🏦</Text>
          <Text style={[styles.appName, { color: colors.gold }]}>G-Bank</Text>
        </View>
        <ActivityIndicator size="large" color={colors.gold} />
        <Text style={[styles.checkingText, { color: colors.text }]}>
          Checking {biometricType}...
        </Text>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      style={{ flex: 1 }}
    >
      <View style={[styles.container, { backgroundColor: colors.primary }]}>
        <View style={styles.header}>
          <Text style={styles.logo}>🏦</Text>
          <Text style={[styles.appName, { color: colors.gold }]}>G-Bank</Text>
          <Text style={[styles.tagline, { color: colors.gold }]}>
            Your Trusted Banking Partner
          </Text>
        </View>

        <View style={[styles.form, { backgroundColor: colors.card }]}>
          <Text style={[styles.title, { color: colors.text }]}>
            Welcome Back!
          </Text>

          <TextInput
            style={[
              styles.input,
              {
                backgroundColor: colors.lightGold,
                borderColor: colors.gold,
                color: colors.text,
              },
            ]}
            placeholder="Username"
            value={username}
            onChangeText={setUsername}
            autoCapitalize="none"
            placeholderTextColor={colors.darkGold}
          />

          <TextInput
            style={[
              styles.input,
              {
                backgroundColor: colors.lightGold,
                borderColor: colors.gold,
                color: colors.text,
              },
            ]}
            placeholder="Password"
            value={password}
            onChangeText={setPassword}
            secureTextEntry
            placeholderTextColor={colors.darkGold}
          />

          {error ? <Text style={styles.error}>{error}</Text> : null}

          <View style={styles.buttonContainer}>
            <CoinButton
              title={loginMutation.isPending ? "..." : "Login"}
              onPress={handleLogin}
              disabled={loginMutation.isPending}
              loading={loginMutation.isPending}
              size="large"
              variant="gold"
            />
          </View>

          <TouchableOpacity
            style={styles.link}
            onPress={() => router.push("/(auth)/register")}
          >
            <Text style={[styles.linkText, { color: colors.text }]}>
              Don't have an account?{" "}
            </Text>
            <Text style={[styles.linkTextBold, { color: colors.darkGold }]}>
              Register
            </Text>
          </TouchableOpacity>

          {/* Face ID / Touch ID Button */}
          {biometricReady && (
            <TouchableOpacity
              style={[styles.biometricButton, { borderColor: colors.gold }]}
              onPress={handleBiometricLogin}
            >
              <Text style={styles.biometricIcon}>
                {biometricType === "Face ID" ? "🔐" : "👆"}
              </Text>
              <Text style={[styles.biometricText, { color: colors.gold }]}>
                Login with {biometricType}
              </Text>
            </TouchableOpacity>
          )}
        </View>
      </View>
    </KeyboardAvoidingView>
  );
};

export default Index;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    justifyContent: "center",
  },
  header: {
    alignItems: "center",
    marginBottom: 40,
  },
  logo: {
    fontSize: 64,
    marginBottom: 10,
  },
  appName: {
    fontSize: 36,
    fontWeight: "bold",
    letterSpacing: 2,
  },
  tagline: {
    fontSize: 14,
    opacity: 0.8,
    marginTop: 5,
  },
  checkingText: {
    marginTop: 20,
    fontSize: 16,
    textAlign: "center",
  },
  form: {
    borderRadius: 25,
    padding: 30,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
    elevation: 10,
  },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    textAlign: "center",
    marginBottom: 25,
  },
  input: {
    padding: 15,
    borderRadius: 15,
    marginTop: 15,
    fontSize: 16,
    borderWidth: 2,
  },
  error: {
    color: "red",
    marginTop: 10,
    textAlign: "center",
    fontWeight: "500",
  },
  buttonContainer: {
    alignItems: "center",
    marginTop: 30,
  },
  link: {
    marginTop: 25,
    flexDirection: "row",
    justifyContent: "center",
  },
  linkText: {
    fontSize: 16,
  },
  linkTextBold: {
    fontSize: 16,
    fontWeight: "bold",
  },
  biometricButton: {
    marginTop: 25,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 15,
    borderWidth: 2,
    borderRadius: 15,
  },
  biometricIcon: {
    fontSize: 24,
    marginRight: 10,
  },
  biometricText: {
    fontSize: 16,
    fontWeight: "600",
  },
});
