import { StyleSheet } from "react-native";
import Constants from "expo-constants";


export const participatoryItemStyles = () => {
  return StyleSheet.create({
    container: {
      flex: 1,

    },
    header: {
      flexDirection: "row",
      alignItems: "center",
      paddingHorizontal: 10,
      paddingTop: 20,
      justifyContent: "space-between", // Ensures space distribution between elements
    },
    backButton: {
      width: 36,
      marginLeft: 10,
    },
    headerTextContainer: {
      flex: 1,
      alignItems: "center",
      justifyContent: "center",
    },
    headerTitle: {
      fontSize: 20,
      fontWeight: "bold",
    },
    listContainer: {
      paddingVertical: 10,
    },
    activityIndicatorOverlay: {
      position: "absolute",
      left: 0,
      right: 0,
      top: 0,
      bottom: 0,
      alignItems: "center",
      justifyContent: "center",
      backgroundColor: "rgba(255,255,255,0.8)",
    },
    itemContainer: {
      padding: 15,
      marginVertical: 8,
      borderRadius: 5,
      shadowColor: "#000",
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
      flex: 1, // Ensure title text does not overflow
    },
    flagIcon: {
      width: 24,
      height: 24,
      marginLeft: 10
    },
    itemDescription: {
      fontSize: 14,
     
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
    divider: {
      borderBottomWidth: 1,
      borderBottomColor: "#ccc",
      marginVertical: 10,
    },
    footerContainer: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
      marginTop: 10,
    },
    commentButton: {
      color: "blue",
      fontSize: 16,
    },
    publishButton: {
      backgroundColor: "blue",
      paddingVertical: 8,
      paddingHorizontal: 16,
      borderRadius: 5,
    },
    publishButtonText: {
      color: "white",
      fontSize: 16,
    },
  });
};
