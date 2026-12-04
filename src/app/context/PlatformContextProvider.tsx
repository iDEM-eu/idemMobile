import React, { createContext, useContext } from "react";
import { defaultPlatforms, usePlatform } from "@hooks/usePlatform";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Alert } from "react-native";

const PlatformContext = createContext<any>(null);

export const PlatformProvider = ({ children }) => {
  const platformState = usePlatform();

  const clearPlatforms = async () => {
    try {
      await AsyncStorage.removeItem("platforms");
      await AsyncStorage.removeItem("selectedPlatform");
      platformState.setPlatforms(defaultPlatforms);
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
  const ctx = useContext(PlatformContext);
  if (!ctx) throw new Error("usePlatformContext must be used within a PlatformProvider");
  return ctx;
};
