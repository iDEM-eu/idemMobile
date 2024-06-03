import React, { createContext, useContext } from "react";
import { usePlatform } from "@hooks/usePlatform";

const PlatformContext = createContext();

export const PlatformProvider = ({ children }) => {
  const platformState = usePlatform();

  return (
    <PlatformContext.Provider value={platformState}>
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
