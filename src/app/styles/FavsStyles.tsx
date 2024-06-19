import { Dimensions, StyleSheet } from "react-native";


const screenWidth = Dimensions.get("window").width;
/* ----------------------------- MAIN PAGE FOR FAVOURITES STYLES ----------------------------- */

// --------------------------------- Favourites Styles ---------------------------------

export const favsStyles = () => {
  return StyleSheet.create({
    container: {
      flex: 1,
    },

    emptyListText: {
      fontWeight: "700",
      textAlign: "center",
      marginTop: 20,
      marginBottom: 20,
    },
  });
};

// --------------------------------- Information Screen Styles ---------------------------------
export const searchBarStyles = () => {
  return StyleSheet.create({
    container: {
      flex: 1,
    },

    //Container for the Search Bar
    searchBar: {
      /* --------- Direction --------- */
      flexDirection: "row",
      alignItems: "center",


      //Border
      borderRadius: 50,
      borderWidth: 0.5,

      //Padding
      paddingVertical: screenWidth * 0.01,
      paddingHorizontal: screenWidth * 0.03,

      //Margin
      marginVertical: screenWidth * 0.03,
      marginHorizontal: screenWidth * 0.02,

      width: "80%",
    },

    input: {
      /* --------- Direction --------- */
      flex: 1,

      //Padding
      paddingTop: 10,
      paddingRight: 10,
      paddingBottom: 10,
      paddingLeft: 10,

    },

    filtersButton: {
      padding: screenWidth * 0.03,
      borderRadius: 10,
      borderWidth: 0.5,
    },

    header: {
      flexDirection: "row",
      alignItems: "center",
    },
  });
};

// --------------------------------- Language Screen Styles ---------------------------------

export const bottomSheetStyles = () => {
  return StyleSheet.create({
    bottomSheet: {
      borderWidth: 0.5,
      borderRadius: 15,
      padding: 10,
    },

    indicator: {
    },

    closeButton: {
      position: "absolute",
      //left: 350,
      top: screenWidth * 0.04,
      right: screenWidth * 0.04,
    },

    bottomSheetHeadline: {
      fontSize: 24,
      fontWeight: "600",
      padding: 20,
      textAlign: "center",
    },

    bottomSheetText: {
      fontSize: 16,
      fontWeight: "700",
      paddingLeft: 10,
    },

    languageContainer: {
      flexDirection: "row",
      padding: 20,
      alignSelf: "center",
      gap: 55,
    },

    languageButtons: {
      borderWidth: 0.5,
      borderRadius: 35,
      padding: 10,
    },

    languageButtonsPressed: {
    },

    datePickerContainer: {
      alignSelf: "center",
      alignItems: "center",
      borderRadius: 20,
      borderWidth: 0.5,
      margin: 10,
      width: "65%",
    },

    datePickerLines: {

    },

    buttonsForm: {
      flexDirection: "row",
      alignItems: "flex-end",
      justifyContent: "space-between",
      padding: 30,
    },

    buttonFormat: {
      borderWidth: 0.5,
      borderRadius: 30,
    },

    buttonsText: {
      fontWeight: "700",
      fontSize: 16,
      padding: 15,
      paddingLeft: 20,
      paddingRight: 20,
     
    },
  });
};

export const favsCardStyles = () => {
  return StyleSheet.create({
    favsContainer: {
      padding: 10,
    },

    favsCard: {
      flexDirection: "column",
      alignItems: "center",
      borderWidth: 0.5,
      borderRadius: 20,
      padding: 15,
      justifyContent: "flex-start",
    },

    favsText: {
      flexDirection: "row",
      textAlign: "justify",
      margin: 10,
    },

    ogText: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "flex-start",
      width: "100%",
    
    },

    arrow: {
      width: 25,
      height: 25,
      alignSelf: "flex-end",
    },

    dateStyle: {
      margin: 10,
      fontSize: 18,
      fontWeight: "700",
    },
  });
};

export const swipeableStyles = () => {
  return StyleSheet.create({
    rightView: {
      alignItems: "center",
      alignSelf: "center",
      justifyContent: "center",
      width: "30%",
      height: "100%",
      borderRadius: 20,
    },
  });
};
