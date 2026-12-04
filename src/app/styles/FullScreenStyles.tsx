import { StyleSheet } from "react-native";
import Constants from "expo-constants";


/* ----------------------------- FULL SCREEN STYLES ----------------------------- */

// --------------------------------- Information Screen Styles ---------------------------------
export const fullScreenStyles = () => {
  return StyleSheet.create({
    page: {
      // alignItems: 'center',
      paddingTop: Constants.statusBarHeight + 30,
      justifyContent: "center",
      flex: 1,
    },

    pageContent: {
      flex: 1,
    },

    contentBody: {
      flex: 1,
      paddingHorizontal: 20,
      paddingTop: 20,
    },

    image: {
      alignSelf: "center",
      margin: 20,
      marginTop: 70,
    },

    title: {
      fontSize: 30,
      fontFamily: "InterBlack",
      letterSpacing: 1.1,
      marginVertical: 10,
      paddingBottom: 10,
      textAlign: "center",
      textDecorationLine: "underline", // Adds an underline to the text
    },

    description: {
      letterSpacing: 1.1,
      fontSize: 20,
      fontFamily: "Inter",
      lineHeight: 28,
    },

    footer: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
      width: "100%",
      paddingHorizontal: 22,
      paddingTop: 6,
      paddingBottom: 8,
      marginTop: 4,
      borderTopWidth: StyleSheet.hairlineWidth,
      borderTopColor: "rgba(72, 206, 225, 0.18)",
    },

    buttonsRow: {
      flexDirection: "row", // Align children in a row
      justifyContent: "space-between", // Space out the children evenly
      alignItems: "center", // Align items vertically in the center
      flex: 1, // Take up the full flex container
    },

    button: {
      backgroundColor: "white",
      borderRadius: 50,
      alignItems: "center",
      justifyContent: "center", // Center the icon inside the button
      padding: 10,
      // Limit the size of the button to not push other elements too far
      flex: 1, // Allow it to grow
    },

    buttonText: {
      color: "orange",
      fontFamily: "InterSemi",
      fontSize: 20,
      padding: 10,
      paddingHorizontal: 25,
      flex: 2, // Allow the text to take more space and center properly
      textAlign: "center", // Ensure text is centered within its flex space
    },

    // steps
    stepIndicatorContainer: {
      flexDirection: "row",
      gap: 8,
      marginHorizontal: 15,
    },

    stepIndicator: {
      flex: 1,
      height: 5,
      backgroundColor: "white",
      borderRadius: 10,
    },

    scrollView: {
      backgroundColor: "transparent",
      flex: 1,
    },

    scrollContent: {
      flexGrow: 1,
      paddingBottom: 12,
    },

    baseText: {
      fontSize: 16, // Example base font size
      color: "black", // Default text color
    },
  });
};
