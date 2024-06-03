import React from "react";

// React Hooks
import { forwardRef } from "react";

// React Native Components
import { View, Text, Pressable, Image } from "react-native";

// Icons
import { Ionicons } from "@expo/vector-icons";

// Bottom Sheet Component
import BottomSheet from "@gorhom/bottom-sheet";
import DatePicker from "react-native-date-picker";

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
    /* ----------------------------------------- Bottom Sheet variables ----------------------------------------- */
    const { setIsOpen, snapPoints, handleClosePress, renderBackdrop } =
      useBottomSheet(ref);

    /* ----------------------------------------- Star Screen Filters ----------------------------------------- */
    const {
      handleButtonPress,
      pressedButtons,
      date,
      handleDateChange,
      filterData,
      resetData,
    } = useStarFilters();

    /* -------------------------------------------------------------------------------------------------- */
    const theme = useThemeContext();
    console.log(theme);

    const customStyles = {
      // Style properties for various DatePicker elements
      datePickerCon: { backgroundColor: "#eee" }, // Container background
      dateInput: { borderWidth: 1, borderColor: "#ccc" }, // Input border
      dateText: { color: "#333", fontSize: 16 }, // Text color and size
      // ... add more styles for other elements as needed
    };

    return (
      <BottomSheet
        index={-1}
        ref={ref}
        snapPoints={snapPoints}
        enablePanDownToClose={true}
        onClose={() => setIsOpen(false)}
        backdropComponent={renderBackdrop}
        style={styles.bottomSheet}
        backgroundStyle={styles.bottomSheet}
        handleIndicatorStyle={styles.indicator}
      >
        {/* Headline Text */}
        <Text style={styles.bottomSheetHeadline}>{props.title}</Text>

        {/* Close Bottom Sheet Icon */}
        <Pressable onPress={handleClosePress} style={styles.closeButton}>
          <Ionicons
            name="close-circle-outline"
            size={35}
            color={styles.closeButton.color}
          />
        </Pressable>

        <Divider />

        {/* ----------------------------------------- Type of Language Section ----------------------------------------- */}

        <Text style={styles.bottomSheetText}>{"\n"}Type of language</Text>

        <View style={styles.languageContainer}>
          {["easyRead", "easyLanguage", "simpleLanguage"].map((key) => (
            <Pressable
              onPress={() => handleButtonPress(key)}
              style={() => [
                styles.languageButtons,
                pressedButtons.includes(key) && styles.languageButtonsPressed,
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
            style={[styles.buttonFormat, { backgroundColor: Colors.red }]}
          >
            <Text style={styles.buttonsText}>Reset</Text>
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
