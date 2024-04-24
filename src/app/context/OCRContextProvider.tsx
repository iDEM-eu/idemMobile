// CameraContext.js
import React, { createContext, useContext } from 'react';
import { useCameraOCR } from '@hooks/useCameraOCR'; // adjust import as necessary

const OCRContext = createContext(null);

export const useCamera = () => useContext(OCRContext);

export const OCRContextProvider = ({ children }) => {
    const camera = useCameraOCR();

    return (
        <OCRContext.Provider value={camera}>
            {children}
        </OCRContext.Provider>
    );
};
