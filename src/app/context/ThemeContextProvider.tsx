import React, { createContext, useState, useContext } from "react";
import { useColorScheme } from "react-native";

type Theme = "light" | "dark";
type ToggleTheme = () => void;

const ThemeContext = createContext<Theme>("light");
const ThemeUpdateContext = createContext<ToggleTheme>(() => {});

export const useThemeContext = () => {
  return useContext(ThemeContext);
};

export const useThemeUpdate = () => {
  return useContext(ThemeUpdateContext);
};

export const ThemeProvider = ({ children }: any) => {
  const userColorScheme = useColorScheme();
  const initialTheme: Theme = userColorScheme || "light"; 

  const [theme, setTheme] = useState<Theme>(initialTheme);

  const toggleTheme: ToggleTheme = () => {
    setTheme((prevTheme) => (prevTheme === "light" ? "dark" : "light"));
  };

  return (
    <ThemeContext.Provider value={theme}>
      <ThemeUpdateContext.Provider value={toggleTheme}>
        {children}
      </ThemeUpdateContext.Provider>
    </ThemeContext.Provider>
  );
};
