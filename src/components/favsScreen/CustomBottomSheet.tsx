import React, { useContext } from "react";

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
import { I18nContext } from "@app/_layout"; // Assuming you have I18nContext for translations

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
    /* ----------------------------------------- Styles ----------------------------------------- */
    const styles = bottomSheetStyles();
    const themeColors = colorTheme();
    const { i18n } = useContext(I18nContext); // Get the translation function for localization

    /* ----------------------------------------- Bottom Sheet variables ----------------------------------------- */
    const { setIsOpen, snapPoints, handleClosePress, renderBackdrop } = useBottomSheet(ref);

    /* ----------------------------------------- Star Screen Filters ----------------------------------------- */
    const { handleButtonPress, pressedButtons, filterData, resetData } = useStarFilters();

    /* -------------------------------------------------------------------------------------------------- */
    const theme = useThemeContext();

    return (
      <BottomSheet
        index={-1}
        ref={ref}
        snapPoints={snapPoints}
        enablePanDownToClose={true}
        onClose={() => setIsOpen(false)}
        backdropComponent={renderBackdrop}
        style={[styles.bottomSheet, { backgroundColor: themeColors.card, borderColor: themeColors.border }]}
        backgroundStyle={[styles.bottomSheet, { backgroundColor: themeColors.card, borderColor: themeColors.border }]}
        handleIndicatorStyle={[styles.indicator, { backgroundColor: themeColors.border }]}
        accessible
        accessibilityLabel={i18n("bottom_sheet_accessibility_label")} // Accessibility label for the Bottom Sheet
      >
        {/* Headline Text */}
        <Text
          style={[styles.bottomSheetHeadline, { color: themeColors.text }]}
          accessibilityLabel={i18n("bottom_sheet_headline_accessibility_label", { title: props.title })} // Localized headline accessibility label
        >
          {props.title}
        </Text>

        {/* Close Bottom Sheet Icon */}
        <Pressable
          onPress={handleClosePress}
          style={[styles.closeButton, { backgroundColor: themeColors.border }]}
          accessible
          accessibilityLabel={i18n("close_button_accessibility_label")} // Close button accessibility label
        >
          <Ionicons name="close-circle-outline" size={35} color={themeColors.border} />
        </Pressable>

        <Divider />

        {/* ----------------------------------------- Type of Language Section ----------------------------------------- */}
        <Text style={[styles.bottomSheetText, { color: themeColors.text }]} accessible accessibilityLabel={i18n("language_type_accessibility_label")}>
          {"\n"}{i18n("type_of_language")}
        </Text>

        <View style={styles.languageContainer}>
          {["easyRead", "easyLanguage", "simpleLanguage"].map((key) => (
            <Pressable
              onPress={() => handleButtonPress(key)}
              style={() => [
                styles.languageButtons,
                { borderColor: themeColors.border, backgroundColor: themeColors.lvlButton },
                pressedButtons.includes(key) && { backgroundColor: themeColors.lvlButtonPress },
              ]}
              key={key}
              accessible
              accessibilityLabel={i18n(`${key}_accessibility_label`)} // Localized accessibility label for language buttons
            >
              <Image
                source={key === "easyRead" ? a1Image : key === "easyLanguage" ? a2Image : b1Image}
                style={{ width: 45, height: 45 }}
              />
            </Pressable>
          ))}
        </View>

        {/* ----------------------------------------- Date Section ----------------------------------------- */}
        <Text style={styles.bottomSheetText} accessible accessibilityLabel={i18n("date_accessibility_label")}>
          {"\n"}{i18n("date")}
        </Text>

        <CustomDatePicker />

        <Divider />

        {/* ----------------------------------------- Filter Buttons Section ----------------------------------------- */}
        <View style={styles.buttonsForm}>
          <Pressable
            onPress={resetData}
            style={[styles.buttonFormat, { borderColor: themeColors.border, backgroundColor: Colors.red }]}
            accessible
            accessibilityLabel={i18n("reset_button_accessibility_label")} // Reset button accessibility label
          >
            <Text style={[styles.buttonsText, { color: Colors.white }]}>{i18n("reset")}</Text>
          </Pressable>

          <Pressable
            onPress={() => {
              filterData(), handleClosePress();
            }}
            style={[styles.buttonFormat, { backgroundColor: Colors.lightGreen }]}
            accessible
            accessibilityLabel={i18n("apply_button_accessibility_label")} // Apply button accessibility label
          >
            <Text style={styles.buttonsText}>{i18n("apply")}</Text>
          </Pressable>
        </View>
      </BottomSheet>
    );
  }
);

export default CustomBottomSheet;
