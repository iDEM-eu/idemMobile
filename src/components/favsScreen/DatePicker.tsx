import React, { useEffect, useState } from "react";

// React Native Components
import { View, Text, Pressable, Image } from "react-native";

// Bottom Sheet Component
import BottomSheet from "@gorhom/bottom-sheet";
import DatePicker from "react-native-date-picker";

// Custom Hooks
import { useStarFilters } from "@context/StarFiltersContextProvider";

// Context
import { useThemeContext } from "@context/ThemeContextProvider";
//Styles
import { bottomSheetStyles } from "@styles/FavsStyles";
import Colors from "@styles/Colors";
import { colorTheme } from "@styles/ColorTheme";
// Custom Bottom Sheet Interface
interface CustomBottomSheetProps {
  title: string;
}

export type Ref = BottomSheet;

const CustomDatePicker = () => {
  // Screen Width for diferent phone sizes
  /* ----------------------------------------- Styles ----------------------------------------- */
  const styles = bottomSheetStyles();
  const themeColors = colorTheme();
  /* ----------------------------------------- Star Screen Filters ----------------------------------------- */
  const { date, handleDateChange } = useStarFilters();

  const theme = useThemeContext();

  const [key, setKey] = useState(0);

  useEffect(() => {
    // Forzar la actualización cada vez que el tema cambia
    setKey((prevKey) => prevKey + 1);
  }, [theme]);

  /* -------------------------------------------------------------------------------------------------- */

  return (
    <View style={[styles.datePickerContainer, { borderColor:themeColors.border,backgroundColor:themeColors.bgDatePicker }]}>
      <DatePicker
        key={key}
        date={date}
        mode="date"
        onDateChange={handleDateChange}
        //minimumDate={minDate}
        //maximumDate={new Date()}
        theme={theme}
      />
    </View>
  );
};

export default CustomDatePicker;
