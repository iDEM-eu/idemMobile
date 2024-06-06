import { StyleSheet } from "react-native";
import Constants from "expo-constants";
import { colorTheme } from "@styles/ColorTheme";
import Colors from "@styles/Colors";

export const participatoryItemStyles = () => {
  return StyleSheet.create({
    header: {
      flexDirection: "row",
      alignItems: "center",
      paddingHorizontal: 10,
      paddingTop: 20,
      justifyContent: "space-between", // Ensures space distribution between elements
    },
    backButton: {
      width: 36, // Define width similar to the icon size for symmetry
    },
    flagEU: {
      width: 46, // Define width similar to the icon size for symmetry
    },
    headerTextContainer: {
      flex: 1,
      alignItems: "center",
    },
    headerTitle: {
      fontWeight: "bold",
      fontSize: 18,
      color: colorTheme().text,
    },
    headerVersion: {
      fontSize: 12,
    },

    page: {
      paddingTop: Constants.statusBarHeight,
      flex: 1,
      backgroundColor: colorTheme().background,
    },
    container: {
      flex: 1,
      backgroundColor: colorTheme().background,
    },
    itemContainer: {
      backgroundColor: colorTheme().card,
      padding: 15,
      marginVertical: 8,
      borderRadius: 5,
      shadowColor: Colors.black,
      shadowOpacity: 0.1,
      shadowRadius: 5,
      shadowOffset: { width: 0, height: 2 },
      elevation: 3,
    },
    itemHeader: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
      marginBottom: 5,
    },
    itemTitle: {
      fontSize: 18,
      fontWeight: "bold",
      flex: 1,
      color: colorTheme().text,
    },
    daysToGo: {
      fontSize: 14,
      color: Colors.lightBlue,
      marginLeft: 10,
    },
    itemDescription: {
      fontSize: 14,
      color: colorTheme().partText,
    },
    divider: {
      borderBottomWidth: 1,
      borderBottomColor: Colors.grey,
      marginVertical: 10,
    },
    footerContainer: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
      marginTop: 10,
    },
    commentButton: {
      color: Colors.lightBlue,
      fontSize: 16,
    },
    publishButton: {
      backgroundColor: Colors.lightBlue,
      paddingVertical: 8,
      paddingHorizontal: 16,
      borderRadius: 5,
    },
    publishButtonText: {
      color: Colors.white,
      fontSize: 16,
    },
    modalContainer: {
      flex: 1,
      justifyContent: "center",
      alignItems: "center",
      backgroundColor: Colors.tBlack,
    },
    modalContent: {
      width: "100%",
      backgroundColor: colorTheme().pModalBg,
      padding: 20,
      borderRadius: 10,
      alignItems: "center",
      justifyContent: "flex-start",
      position: "relative",
    },
    textInput: {
      fontSize: 12,
      paddingLeft: 15,
      paddingRight: 15,
      fontFamily: "InterSemi",
      width: "100%",
      backgroundColor: colorTheme().pModalBg,
      color: colorTheme().text,
      textAlign: "justify",
      paddingBottom: 50,
    },
    modalFooter: {
      width: "100%",
      flexDirection: "row",
      justifyContent: "space-between",
      paddingHorizontal: 20,
      paddingVertical: 10,
      backgroundColor: colorTheme().pModalBg,
      borderBottomLeftRadius: 10,
      borderBottomRightRadius: 10,
    },
    submitButton: {
      backgroundColor: Colors.lightBlue,
      flex: 1,
      marginLeft: 10,
      paddingVertical: 15,
      borderRadius: 5,
      alignItems: "center",
      justifyContent: "center",
    },
    submitButtonText: {
      color: Colors.white,
      fontSize: 16,
      fontWeight: "bold",
    },
    cancelButton: {
      backgroundColor: "grey",
      flex: 1,
      marginRight: 10,
      paddingVertical: 15,
      borderRadius: 5,
      alignItems: "center",
      justifyContent: "center",
    },
    cancelButtonText: {
      color: Colors.white,
      fontSize: 16,
      fontWeight: "bold",
    },
    listContainer: {
      paddingVertical: 10,
    },
    buttonRow: {
      flexDirection: "row",
      justifyContent: "space-evenly",
      width: "100%",
      paddingTop: 10,
      paddingBottom: 10,
      backgroundColor: "transparent",
    },
    iconButton: {
      alignItems: "center",
      padding: 10,
    },
    buttonGroup: {
      flexDirection: "row",
      position: "relative",
    },
  });
};
