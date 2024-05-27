import React, { createContext, useContext, useState, ReactNode } from 'react';
import Platform from '@customTypes/platform';

interface PlatformContextProps {
  selectedPlatform: Platform | null;
  setSelectedPlatform: (platform: Platform) => void;
}

const PlatformContext = createContext<PlatformContextProps | undefined>(undefined);

export const PlatformProvider: React.FC<React.PropsWithChildren<{}>> = ({ children }) => {
  const [selectedPlatform, setSelectedPlatform] = useState<Platform | null>(null);

  return (
    <PlatformContext.Provider value={{ selectedPlatform, setSelectedPlatform }}>
      {children}
    </PlatformContext.Provider>
  );
};

export const usePlatformContext = () => {
  const context = useContext(PlatformContext);
  if (!context) {
    throw new Error('usePlatformContext must be used within a PlatformProvider');
  }
  return context;
};
