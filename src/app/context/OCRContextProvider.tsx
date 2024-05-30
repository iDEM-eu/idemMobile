import React, { PropsWithChildren, createContext, useContext } from 'react';
import { useCameraOCR } from '@hooks/useCameraOCR'; // adjust import as necessary

interface OCRContextType {
  cameraRef: any;
  backCamera: any;
  showCamera: boolean;
  // Include other methods and properties as needed
}

const OCRContext = createContext<OCRContextType | undefined>(undefined);

export const OCRContextProvider = ({ children }: PropsWithChildren<{}>) => {
    const camera = useCameraOCR();

    return (
      <OCRContext.Provider value={camera}>
        {children}
      </OCRContext.Provider>
    );
};

export const useCamera = () => {
    const context = useContext(OCRContext);
    if (!context) {
      throw new Error('useCamera must be used within an OCRContextProvider');
    }
    return context;
};
