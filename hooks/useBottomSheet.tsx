import React from "react";

// Bottom Sheet
import { BottomSheetBackdrop } from "@gorhom/bottom-sheet";

// React Hooks
import { useCallback, useMemo, useRef, useState } from "react";


// Bottom Sheet Custom Hooks
export const useBottomSheet = (forwardedRef: any) => {
    
    const sheetRef = forwardedRef || useRef(null);
    const [isOpen, setIsOpen] = useState(false);

    const snapPoints = useMemo(() => ['85%','90%', '100%'], []); //enable pan down to close

    // Handle the state of the Bottom Sheet
    const handleOpenPress = () => sheetRef.current?.expand();
    const handleClosePress = () => sheetRef.current?.close();

    const renderBackdrop = useCallback(
        (props: any) => <BottomSheetBackdrop appearsOnIndex={0} disappearsOnIndex={-1} {...props} />,
        []
    );

    return{
        sheetRef,
        isOpen,
        setIsOpen,
        snapPoints,
        handleOpenPress,
        handleClosePress,
        renderBackdrop,
    }
}