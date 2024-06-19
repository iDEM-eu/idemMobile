import React from "react";

// React Hooks
import { forwardRef } from "react";

// React Native Components
import { View, Text, Pressable, Image } from "react-native";

// Icons
import { Ionicons } from "@expo/vector-icons";

// Bottom Sheet Component
import BottomSheet from "@gorhom/bottom-sheet";

// Custom Components
import Divider from "@components/favsScreen/Divider";
import CustomDatePicker from "@components/favsScreen/DatePicker";

// Custom Hooks
import { useStarFilters } from "@context/StarFiltersContextProvider";
import { useBottomSheet } from "@hooks/useBottomSheet";

// Images
import a1Image from "@iconLang/a1.png";
import a2Image from "@iconLang/a2.png";
import b1Image from "@iconLang/b1.png";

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

const CustomBottomSheet = forwardRef<Ref | null, CustomBottomSheetProps>(
  (props, ref) => {
    // Screen Width for diferent phone sizes
    /* ----------------------------------------- Styles ----------------------------------------- */
    const styles = bottomSheetStyles();
    const themeColors = colorTheme();
    /* ----------------------------------------- Bottom Sheet variables ----------------------------------------- */
    const { setIsOpen, snapPoints, handleClosePress, renderBackdrop } =
      useBottomSheet(ref);

    /* ----------------------------------------- Star Screen Filters ----------------------------------------- */
    const {
      handleButtonPress,
      pressedButtons,
      filterData,
      resetData,
    } = useStarFilters();

    /* -------------------------------------------------------------------------------------------------- */
    const theme = useThemeContext();
    console.log(theme);

    return (
      <BottomSheet
        index={-1}
        ref={ref}
        snapPoints={snapPoints}
        enablePanDownToClose={true}
        onClose={() => setIsOpen(false)}
        backdropComponent={renderBackdrop}
        style={[styles.bottomSheet, { backgroundColor: themeColors.card,borderColor:themeColors.border }]}
        backgroundStyle={[styles.bottomSheet,{ backgroundColor: themeColors.card,borderColor:themeColors.border }]}
        handleIndicatorStyle={[styles.indicator, { backgroundColor: themeColors.border }]}
      >
        {/* Headline Text */}
        <Text style={[styles.bottomSheetHeadline, { color:themeColors.text }]}>{props.title}</Text>

        {/* Close Bottom Sheet Icon */}
        <Pressable onPress={handleClosePress} style={[styles.closeButton, { backgroundColor:themeColors.border }]}
      >
          <Ionicons
            name="close-circle-outline"
            size={35}
            color={themeColors.border}
          />
        </Pressable>

        <Divider />

        {/* ----------------------------------------- Type of Language Section ----------------------------------------- */}

        <Text  style={[styles.bottomSheetText, { color:themeColors.text }]}>{"\n"}Type of language</Text>

        <View style={styles.languageContainer}>
          {["easyRead", "easyLanguage", "simpleLanguage"].map((key) => (
            <Pressable
              onPress={() => handleButtonPress(key)}
              style={() => [
                styles.languageButtons,
                { borderColor: themeColors.border,backgroundColor:themeColors.lvlButton },
                pressedButtons.includes(key) &&  { backgroundColor:themeColors.lvlButtonPress },
              ]}
              key={key}
            >
              <Image
                source={
                  key === "easyRead"
                    ? a1Image
                    : key === "easyLanguage"
                    ? a2Image
                    : b1Image
                }
                style={{ width: 45, height: 45 }}
              />
            </Pressable>
          ))}
        </View>

        {/* ----------------------------------------- Date Section ----------------------------------------- */}

        <Text style={styles.bottomSheetText}>{"\n"}Date</Text>

        <CustomDatePicker />

        <Divider />

        {/* ----------------------------------------- Filter Buttons Section ----------------------------------------- */}
        <View style={styles.buttonsForm}>
          <Pressable
            onPress={resetData}
            style={[styles.buttonFormat, { borderColor: themeColors.border,backgroundColor: Colors.red }]}
          >
            <Text style={[styles.buttonsText, {color: Colors.white }]}>Reset</Text>
          </Pressable>

          <Pressable
            onPress={() => {
              filterData(), handleClosePress();
            }}
            style={[
              styles.buttonFormat,
              { backgroundColor: Colors.lightGreen },
            ]}
          >
            <Text style={styles.buttonsText}>Apply</Text>
          </Pressable>
        </View>
      </BottomSheet>
    );
  }
);

export default CustomBottomSheet;
