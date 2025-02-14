import { StyleSheet } from "react-native";
import Constants from "expo-constants";

export const indexStyles = () => {
  return StyleSheet.create({
    page: {
      paddingTop: Constants.statusBarHeight,
      flex: 1,
    },
    buttonToolbar: {
      paddingTop: 0,
      minHeight: 80,
      flex: 1,
    },
    title: {
      fontSize: 30,
      fontFamily: "InterSemi",
      letterSpacing: 3.0,
      paddingTop: 5,
    },
    header: {
      flexDirection: "row",
      backgroundColor: "transparent",
      marginTop: 5,
      marginBottom: 5,
      alignItems: "center",
      justifyContent: "center",
    },
    banner: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      padding: 10,
    },
    buttonsRow: {
      marginTop: "auto",
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      paddingHorizontal: 10,
    },
    buttonContainer: {
      flex: 1,
      alignItems: "center",
      justifyContent: "center",
    },
    toolbar: {
      borderRadius: 55,
      marginBottom: 10,
    },
    containerInput: {
      flex: 1,
      position: "relative",
      flexDirection: "column",
      borderRadius: 10,
      marginBottom: 10,
      marginLeft: 10,
      marginRight: 10,
    },
    toolbarRow: {
      flexDirection: "row",
      justifyContent: "center",
      alignItems: "center",
      gap: 20,
      borderRadius: 10,
      backgroundColor: "rgba(150, 211, 211, 0.1)",
      paddingVertical: 10,
    },
    textInputWrapper: {
      flex: 1,
      justifyContent: "flex-start",
      paddingBottom: 50,
    },
    textMovedDown: {
      marginTop: 3, // Moves text down when toolbar is visible
    },
    textInput: {
      flex: 1, // ✅ Allows TextInput to grow dynamically
      fontSize: 15,
      fontFamily: "InterSemi",
      textAlignVertical: "top",
      borderRadius: 10,
      paddingHorizontal: 10,
      paddingVertical: 10,
    },
    rightColumn: {
      position: "absolute",
      right: 0,
      bottom: 0,
    },
    rightTopColumn: {
      position: "absolute",
      right: 0, // Adjust as needed
      top: 0, // Adjust to make room for the row of buttons
      // Style the column
    },
    bottomColumn: {
      position: "absolute",
      top: 0,
      left: 0,
      right: 0,
      flexDirection: "row",
      justifyContent: "center",
      alignItems: "center",
      gap: 20,
      borderRadius: 10,
    },
    simplifyButtonContainer: {
      position: "absolute",
      bottom: 0,
      left: 0,
      right: 0,
      flexDirection: "row",
      justifyContent: "space-evenly",
      alignItems: "center",
      padding: 5,
      backgroundColor: "rgba(150, 211, 211, 0.1)",
      borderRadius: 10,
    },
    buttonWithInfo: {
      position: "relative",
      alignItems: "center",
    },
    infoIcon: {
      position: "absolute",
      top: -5, // Adjust for alignment
      right: -5, // Adjust for alignment
    },
    buttonsAIRow: {
      flexDirection: "row",
      justifyContent: "space-evenly",
      bottom: 0,
      left: 0,
      right: 0,
      paddingTop: 10,
      borderRadius: 20,
    },
    buttonTextContainer: {
      alignItems: "center",
    },
    buttonAIText: {
      fontSize: 14,
      paddingTop: 0,
      fontFamily: "InterSemi",
      textAlign: "center",
      color: "white",
    },
    activityIndicatorStyle: {
      position: "absolute",
      left: 0,
      right: 0,
      top: 0,
      bottom: 0,
      alignItems: "center",
      justifyContent: "center",
    },
    modalContent: {
      backgroundColor: "white",
      padding: 20,
      borderTopLeftRadius: 20,
      borderTopRightRadius: 20,
    },
    modalText: {
      fontSize: 18,
      textAlign: "center",
      marginBottom: 10,
    },
    modalButton: {
      backgroundColor: "#48cee1",
      padding: 15,
      marginTop: 10,
      borderRadius: 10,
      alignItems: "center",
    },
    modalButtonText: {
      color: "white",
      fontSize: 16,
    },
    flagIcon: {
      width: 30,
      height: 30,
      marginLeft: 10,
      borderRadius: 15,
      overflow: "hidden",
    },
    pdf: {
      width: "100%",
      height: 370,
      opacity: 0.99,
    },
    activityIndicatorContainer: {
      position: "absolute",
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      justifyContent: "center",
      alignItems: "center",
      backgroundColor: "rgba(0,0,0,0.2)", // Slightly darkens the background for emphasis
    },
    
    
  });
};
