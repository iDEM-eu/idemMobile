import React, { createContext, useContext } from "react";
import { usePlatform } from "@hooks/usePlatform";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Alert } from "react-native";
import Platform from "@customTypes/platform";
import uuid from "react-native-uuid";
export const defaultPlatforms: Platform[] = [
  { id: uuid.v4().toString(), label: 'Decidim Barcelona', url: 'https://www.decidim.barcelona', webview: false },
  { id: uuid.v4().toString(), label: 'Las Rozas Blog', url: 'https://lasrozasinnova.es/blog/', webview: false },
  { id: uuid.v4().toString(), label: 'Bologna Partecipa', url: 'https://www.comune.bologna.it/partecipa', webview: false }
];

const PlatformContext = createContext();

export const PlatformProvider = ({ children }) => {
  const platformState = usePlatform();

  const clearPlatforms = async () => {
    try {
      await AsyncStorage.removeItem("platforms");
      platformState.setPlatforms(defaultPlatforms); // Assuming setPlatforms is a function in platformState
    } catch (e) {
      Alert.alert("Error clearing platforms");
    }
  };
  return (
    <PlatformContext.Provider value={{ ...platformState, clearPlatforms }}>
     {children}
    </PlatformContext.Provider>
  );
};

export const usePlatformContext = () => {
  const context = useContext(PlatformContext);
  if (!context) {
    throw new Error(
      "usePlatformContext must be used within a PlatformProvider"
    );
  }
  return context;
};
