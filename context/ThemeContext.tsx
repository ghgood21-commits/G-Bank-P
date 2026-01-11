import AsyncStorage from "@react-native-async-storage/async-storage";
import React, { createContext, useContext, useEffect, useState } from "react";

type Theme = "light" | "dark";

interface ThemeContextType {
  theme: Theme;
  isDark: boolean;
  toggleTheme: () => void;
  colors: typeof lightColors;
}

export const lightColors = {
  primary: "#1a365d",
  background: "#f5f5f5",
  card: "#FFFFFF",
  text: "#000000",
  textSecondary: "#666666",
  gold: "#FFD700",
  darkGold: "#B8860B",
  lightGold: "#FFF8DC",
  green: "#34C759",
  red: "#FF3B30",
  orange: "#FF9500",
  border: "#eee",
};

export const darkColors = {
  primary: "#0d1b2a",
  background: "#1b1b1b",
  card: "#2d2d2d",
  text: "#FFFFFF",
  textSecondary: "#999999",
  gold: "#FFD700",
  darkGold: "#B8860B",
  lightGold: "#3d3520",
  green: "#30D158",
  red: "#FF453A",
  orange: "#FF9F0A",
  border: "#404040",
};

const ThemeContext = createContext<ThemeContextType>({
  theme: "light",
  isDark: false,
  toggleTheme: () => {},
  colors: lightColors,
});

export const useTheme = () => useContext(ThemeContext);

export const ThemeProvider = ({ children }: { children: React.ReactNode }) => {
  const [theme, setTheme] = useState<Theme>("light");

  console.log("=== THEME PROVIDER RENDER ===", { theme });

  useEffect(() => {
    console.log("=== THEME PROVIDER MOUNTED ===");
    loadTheme();
  }, []);

  const loadTheme = async () => {
    try {
      const savedTheme = await AsyncStorage.getItem("theme");
      if (savedTheme === "light" || savedTheme === "dark") {
        setTheme(savedTheme);
      }
    } catch (error) {
      console.log("Error loading theme:", error);
    }
  };

  const toggleTheme = async () => {
    console.log("=== TOGGLE THEME CALLED ===");
    console.log("Current theme:", theme);
    const newTheme = theme === "light" ? "dark" : "light";
    console.log("New theme:", newTheme);
    setTheme(newTheme);
    try {
      await AsyncStorage.setItem("theme", newTheme);
      console.log("Theme saved successfully!");
    } catch (error) {
      console.log("Error saving theme:", error);
    }
  };

  const isDark = theme === "dark";
  const colors = isDark ? darkColors : lightColors;

  return (
    <ThemeContext.Provider value={{ theme, isDark, toggleTheme, colors }}>
      {children}
    </ThemeContext.Provider>
  );
};

export default ThemeContext;
