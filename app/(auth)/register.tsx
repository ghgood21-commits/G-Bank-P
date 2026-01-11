import { register } from "@/api/Auth";
import CoinButton from "@/components/CoinButton";
import AuthContext from "@/context/AuthContext";
import { useTheme } from "@/context/ThemeContext";
import { useMutation } from "@tanstack/react-query";
import * as ImagePicker from "expo-image-picker";
import { router } from "expo-router";
import React, { useContext, useState } from "react";
import {
  Alert,
  Image,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

export default function Register() {
  const { colors } = useTheme();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [image, setImage] = useState("");
  const [error, setError] = useState("");
  const { setIsAuthenticated } = useContext(AuthContext);

  const { mutate, isPending } = useMutation({
    mutationKey: ["register"],
    mutationFn: () =>
      register({ username, password, image: image || undefined }),
    onSuccess: async (data) => {
      setError("");
      console.log("Registration response:", data);

      Alert.alert("Success!", "Account created! Please log in.", [
        { text: "OK", onPress: () => router.replace("/") },
      ]);
    },

    onError: (err: any) => {
      console.log("=== REGISTRATION ERROR ===");
      console.log("Full error:", JSON.stringify(err, null, 2));
      console.log("Response data:", err?.response?.data);
      console.log("Status:", err?.response?.Status);
      setError(err?.response?.data?.message || "Registration failed");
    },
  });

  const pickImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.5,
    });

    if (!result.canceled) {
      setImage(result.assets[0].uri);
    }
  };

  const handleRegister = () => {
    if (!username || !password) {
      setError("Username and password are required");
      return;
    }
    if (password.length < 6) {
      setError("Password must be at least 6 characters");
      return;
    }
    if (!image) {
      setError("Please select a profile picture");
      return;
    }
    mutate();
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      style={{ flex: 1 }}
    >
      <View style={[styles.container, { backgroundColor: colors.primary }]}>
        <View style={styles.header}>
          <Text style={styles.logo}>🏦</Text>
          <Text style={[styles.appName, { color: colors.gold }]}>G-Bank</Text>
        </View>

        <View style={[styles.form, { backgroundColor: colors.card }]}>
          <Text style={[styles.title, { color: colors.text }]}>Create Account</Text>

          <TouchableOpacity 
            style={[styles.imagePicker, { backgroundColor: colors.lightGold, borderColor: colors.gold }]} 
            onPress={pickImage}
          >
            {image ? (
              <Image source={{ uri: image }} style={styles.profileImage} />
            ) : (
              <View style={styles.imagePickerInner}>
                <Text style={styles.imagePickerIcon}>📷</Text>
                <Text style={[styles.imagePickerText, { color: colors.darkGold }]}>Add Photo</Text>
              </View>
            )}
          </TouchableOpacity>

          <TextInput
            style={[styles.input, { backgroundColor: colors.lightGold, borderColor: colors.gold, color: colors.text }]}
            placeholder="Username"
            value={username}
            onChangeText={setUsername}
            autoCapitalize="none"
            placeholderTextColor={colors.darkGold}
          />

          <TextInput
            style={[styles.input, { backgroundColor: colors.lightGold, borderColor: colors.gold, color: colors.text }]}
            placeholder="Password"
            value={password}
            onChangeText={setPassword}
            secureTextEntry
            placeholderTextColor={colors.darkGold}
          />

          {error ? <Text style={styles.error}>{error}</Text> : null}

          <View style={styles.buttonContainer}>
            <CoinButton
              title={isPending ? "..." : "Register"}
              onPress={handleRegister}
              disabled={isPending}
              loading={isPending}
              size="large"
              variant="gold"
            />
          </View>

          <TouchableOpacity style={styles.link} onPress={() => router.back()}>
            <Text style={[styles.linkText, { color: colors.text }]}>Already have an account? </Text>
            <Text style={[styles.linkTextBold, { color: colors.darkGold }]}>Login</Text>
          </TouchableOpacity>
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
  header: {
    alignItems: "center",
    marginBottom: 30,
  },
  logo: {
    fontSize: 48,
    marginBottom: 5,
  },
  appName: {
    fontSize: 28,
    fontWeight: "bold",
    letterSpacing: 2,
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
    marginBottom: 20,
  },
  imagePicker: {
    width: 100,
    height: 100,
    borderRadius: 50,
    justifyContent: "center",
    alignItems: "center",
    alignSelf: "center",
    marginBottom: 20,
    borderWidth: 3,
    overflow: "hidden",
  },
  imagePickerInner: {
    alignItems: "center",
  },
  imagePickerIcon: {
    fontSize: 28,
  },
  imagePickerText: {
    fontSize: 12,
    fontWeight: "600",
    marginTop: 2,
  },
  profileImage: {
    width: 100,
    height: 100,
    borderRadius: 50,
  },
  input: {
    padding: 15,
    borderRadius: 15,
    marginTop: 12,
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
    marginTop: 25,
  },
  link: {
    marginTop: 20,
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
});
