import * as LocalAuthentication from "expo-local-authentication";
import * as SecureStore from "expo-secure-store";

// Keys for SecureStore
const BIOMETRIC_ENABLED_KEY = "biometric_enabled";
const STORED_USERNAME_KEY = "stored_username";
const STORED_PASSWORD_KEY = "stored_password";

// Check if device supports biometrics
export const isBiometricSupported = async (): Promise<boolean> => {
  const compatible = await LocalAuthentication.hasHardwareAsync();
  return compatible;
};

// Check if user has enrolled biometrics (Face ID / fingerprint set up)
export const isBiometricEnrolled = async (): Promise<boolean> => {
  const enrolled = await LocalAuthentication.isEnrolledAsync();
  return enrolled;
};

// Get the type of biometric available (Face ID, Touch ID, etc.)
export const getBiometricType = async (): Promise<string> => {
  const types = await LocalAuthentication.supportedAuthenticationTypesAsync();
  if (types.includes(LocalAuthentication.AuthenticationType.FACIAL_RECOGNITION)) {
    return "Face ID";
  } else if (types.includes(LocalAuthentication.AuthenticationType.FINGERPRINT)) {
    return "Touch ID";
  }
  return "Biometric";
};

// Prompt user for biometric authentication
export const authenticateWithBiometric = async (): Promise<boolean> => {
  const result = await LocalAuthentication.authenticateAsync({
    promptMessage: "Login to G-Bank",
    fallbackLabel: "Use Password",
    cancelLabel: "Cancel",
  });
  return result.success;
};

// Check if biometric login is enabled
export const isBiometricLoginEnabled = async (): Promise<boolean> => {
  const enabled = await SecureStore.getItemAsync(BIOMETRIC_ENABLED_KEY);
  return enabled === "true";
};

// Enable biometric login and store credentials
export const enableBiometricLogin = async (
  username: string,
  password: string
): Promise<void> => {
  await SecureStore.setItemAsync(BIOMETRIC_ENABLED_KEY, "true");
  await SecureStore.setItemAsync(STORED_USERNAME_KEY, username);
  await SecureStore.setItemAsync(STORED_PASSWORD_KEY, password);
};

// Disable biometric login and remove stored credentials
export const disableBiometricLogin = async (): Promise<void> => {
  await SecureStore.deleteItemAsync(BIOMETRIC_ENABLED_KEY);
  await SecureStore.deleteItemAsync(STORED_USERNAME_KEY);
  await SecureStore.deleteItemAsync(STORED_PASSWORD_KEY);
};

// Get stored credentials for auto-login
export const getStoredCredentials = async (): Promise<{
  username: string;
  password: string;
} | null> => {
  const username = await SecureStore.getItemAsync(STORED_USERNAME_KEY);
  const password = await SecureStore.getItemAsync(STORED_PASSWORD_KEY);
  
  if (username && password) {
    return { username, password };
  }
  return null;
};