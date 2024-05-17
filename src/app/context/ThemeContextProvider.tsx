import React, { createContext, useState, useContext, useEffect } from "react";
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
}

export const ThemeProvider = ({ children }: any) => {
  const userColorScheme = useColorScheme();

  const [theme, setTheme] = useState<Theme>(() => {
    // Use a callback to ensure userColorScheme is available
    return userColorScheme || "light";
  });

  console.log('ThemeContextProvider:'+theme);

  const toggleTheme: ToggleTheme = () => {
    setTheme((prevTheme) => (prevTheme === "light" ? "dark" : "light"));
  };

  // Only render children if userColorScheme is available
  if (userColorScheme) {
    return (
      <ThemeContext.Provider value={theme}>
        <ThemeUpdateContext.Provider value={toggleTheme}>
          {children}
        </ThemeUpdateContext.Provider>
      </ThemeContext.Provider>
    );
  }
};
