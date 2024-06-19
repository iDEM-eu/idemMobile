import { StyleSheet } from "react-native";
import Constants from "expo-constants";


/* ----------------------------- MAIN PAGE FOR SETTINGS STYLES ----------------------------- */

// --------------------------------- Settings Styles ---------------------------------
export const indexStyles = () => {
  return StyleSheet.create({
    page: {
      // alignItems: 'center',
      // justifyContent: 'center',
      paddingTop: Constants.statusBarHeight,
      flex: 1,
    },

    buttonToolbar: {
      // alignItems: 'center',
      // justifyContent: 'center',
      paddingTop: 0,
      minHeight: 1000,
      flex: 1,

    },


    title: {
      fontSize: 30,
      fontFamily: "InterSemi",
      letterSpacing: 3.0,
      paddingTop: 5,
    },

    header: {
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
      alignItems: "center", // Ensure the items are vertically centered
      justifyContent: "space-between",
      paddingHorizontal: 10, // Adjust as necessary for spacing from screen edges
    },

    buttonContainer: {
      flex: 1, // Flex applied to ensure equal spacing
      alignItems: "center", // Center horizontally in container
      justifyContent: "center", // Center vertically in container
    },

    // middleButtonContainer: {
    // // Adjust this if you want to explicitly set the height similar to the middle icon
    // // to ensure other icons align based on this height.
    // },

    // iconAlignCenter: {
    // // Additional styling for aligning icons if needed
    // },

    toolbar: {
      // Styles for your Pressable components, if needed
      borderRadius: 55,
      marginBottom: 10,
    },

    // toolbarai: {
    //     backgroundColor: Colors.lightBlue, // Example color
    //     width: 100, // Uniform width for all buttons
    //     height: 90, // Height adjusted to accommodate both image and text
    //     borderRadius: 800, // Rounded corners
    //     justifyContent: 'center', // Centers the content vertically
    //     alignItems: 'center', // Centers the content horizontally
    //     margin: 5, // Margin around each button to avoid clutter
    // },

    // buttonText: {
    //     color: colorTheme().text,
    //     fontFamily: 'InterSemi',
    //     fontSize: 16,
    //     padding: 15,
    //     paddingHorizontal: 25,
    // },

    containerInput: {
      position: "relative", // Needed for absolute positioning of children
      flexDirection: "row",
      borderRadius: 10,
      marginLeft: 10,
      marginRight: 10,
    },

    overlay: {
      position: "absolute",
      width: "100%",
      height: "100%",
      zIndex: 5, // Ensure this overlays the TextInput
      backgroundColor: "transparent", // Transparent so it doesn't visually interfere
    },

    textInput: {
      flex: 1,
      paddingLeft: 10,
      fontSize: 15,
      fontFamily: "InterSemi",
      textAlignVertical: 'top',
      minHeight: 300, // Starting height of the TextInput
      maxHeight: 370,
      paddingTop: 50,
      paddingBottom: 30,
      borderRadius: 10,
    },

    rightColumn: {
      position: "absolute",
      right: 0, // Adjust as needed
      bottom: 0, // Adjust to make room for the row of buttons
      //backgroundColor: 'rgba(255, 255, 255, 0.5)', // Semi-transparent background
      // Style the column
    },

    rightTopColumn: {
      position: "absolute",
      right: 0, // Adjust as needed
      top: 0, // Adjust to make room for the row of buttons
      // Style the column
    },

    bottomColumn: {
      position: "absolute",
      top: 0, // Positioned at the bottom of the container
      left: 0, // Ensures the view starts from the left edge
      right: 0, // Ensures the view stretches to the right edge
        flexDirection: "row",
      justifyContent: "center", // Centers the child items horizontally
      alignItems: "center", // Centers the child items vertically, if needed
      gap: 20,
      borderRadius: 10,
    },

    // closeIcon: {
    //     marginTop: 10, // Space between icons and the close icon
    // },

    buttonsAIRow: {
      flexDirection: "row", // Align buttons in a row
      justifyContent: "space-evenly", // Even spacing between buttons
      bottom: 0, // Positioned at the bottom of the container
      left: 0,
      right: 0,
      paddingTop: 10, // Padding around buttons for aesthetics
      borderRadius: 20,
    },

    buttonTextContainer: {
      alignItems: "center", // Center both button and text vertically
    },

    buttonAIText: {
      fontSize: 14,
      paddingTop: 0, // Padding around buttons for aesthetics
      fontFamily: "InterSemi",
      textAlign: "center",
      color: "white", // Text color contrast with button background
    },

    activityIndicatorStyle: {
      position: "absolute", // Use absolute positioning to overlay on the screen content
      left: 0,
      right: 0,
      top: 0,
      bottom: 0,
      alignItems: "center", // Center horizontally
      justifyContent: "center", // Center vertically
     },

    container: {
      flex: 1, // Make sure this view takes up the full screen
    },
    modalFooter: {
      width: '100%',
      flexDirection: 'row',
      justifyContent: 'space-between',
      paddingHorizontal: 20,
      paddingVertical: 10,
      backgroundColor: 'white', // Ensures the footer is distinct
      borderBottomLeftRadius: 10,
      borderBottomRightRadius: 10,
    },
    footerButton: {
      flex: 1,
      marginHorizontal: 5,
      backgroundColor: 'blue',
      paddingVertical: 15,
      borderRadius: 5,
      alignItems: 'center',
      justifyContent: 'center',
    },
    submitButtonText: {
      color: 'white',
      fontSize: 16,
      fontWeight: 'bold',
    },
    cancelButtonText: {
      color: 'white',
      fontSize: 16,
      fontWeight: 'bold',
    },
  });
};
