// CameraContext.js
import React, { MutableRefObject, PropsWithChildren, createContext, useContext } from 'react';
import { useCameraOCR } from '@hooks/useCameraOCR'; // adjust import as necessary
const OCRContext = createContext(null);

interface OCRContextType 
{
    cameraRef:any;
    backCamera: any;
    showCamera:boolean;
    // Include other methods and properties as needed
}

export const OCRContextProvider =  ({ children }: PropsWithChildren) => {
    const camera = useCameraOCR();
    console.log('OCRContextProvider');
    
    return (
        <OCRContext.Provider value={camera}>
            {children}
        </OCRContext.Provider>
    );
};

export const useCamera = () => useContext(OCRContext);