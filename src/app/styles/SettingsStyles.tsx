import { StyleSheet } from "react-native";


/* ----------------------------- MAIN PAGE FOR SETTINGS STYLES ----------------------------- */

// --------------------------------- Settings Styles ---------------------------------
export const settingsStyles = () => {
  return StyleSheet.create({
    container: {
      padding: 0,
      flexGrow: 1,
      flexShrink: 1,
      flexBasis: 0,
      
    },
    // /** Profile */
    // profile: {
    //   padding: 24,
    //   backgroundColor: '#fff',
    //   flexDirection: 'column',
    //   alignItems: 'center',
    //   justifyContent: 'center',
    // },
    // profileAvatarWrapper: {
    //   position: 'relative',
    // },
    // profileAvatar: {
    //   width: 72,
    //   height: 72,
    //   borderRadius: 20,
    // },
    // profileAction: {
    //   position: 'absolute',
    //   right: -4,
    //   bottom: -10,
    //   alignItems: 'center',
    //   justifyContent: 'center',
    //   width: 28,
    //   height: 28,
    //   borderRadius: 20,
    //   backgroundColor: '#007bff',
    // },
    // profileName: {
    //   marginTop: 20,
    //   fontSize: 19,
    //   fontWeight: '600',
    //   color: '#414d63',
    //   textAlign: 'center',
    // },
    // profileAddress: {
    //   marginTop: 5,
    //   fontSize: 16,
    //   color: '#989898',
    //   textAlign: 'center',
    // },
    /** Section */
    section: {
      paddingHorizontal: 24,
    },

    sectionTitle: {
      paddingVertical: 12,
      fontSize: 12,
      fontWeight: "600",
      textTransform: "uppercase",
      letterSpacing: 1.1,
    },

    /** Row */
    row: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "flex-start",
      height: 50,
      borderRadius: 8,
      marginBottom: 12,
      paddingLeft: 12,
      paddingRight: 12,
    },

    rowIcon: {
      width: 32,
      height: 32,
      borderRadius: 20,
      marginRight: 12,
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
    },

    rowLabel: {
      fontSize: 17,
      fontWeight: "400",
    },

    rowSpacer: {
      flexGrow: 1,
      flexShrink: 1,
      flexBasis: 0,
    },
  });
};

// --------------------------------- Information Screen Styles ---------------------------------
export const infoScreenStyles = () => {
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
      width: 36, // Define width similar to the icon size for symmetry
    },

    headerTextContainer: {
      flex: 1,
      alignItems: "center",
    },

    headerTitle: {
      fontWeight: "bold",
      fontSize: 18,

    },

    headerVersion: {
      fontSize: 12,

    },

    banner: {
      width: "100%",
      alignItems: "center",
      marginTop: 10,
      marginBottom: 10,
    },

    bannerImage: {
      width: "90%",
      aspectRatio: 1,
      borderRadius: 10,
      resizeMode: "contain",
    },

    textContainer: {
      paddingHorizontal: 20,
    },

    TextInfo: {
      fontFamily: "InterSemi",
      fontSize: 13,
      textAlign: "justify",
      lineHeight: 30,
    },
  });
};

// --------------------------------- Language Screen Styles ---------------------------------

export const languageScreenStyles = () => {
  return StyleSheet.create({
    container: {
      flex: 1,
      padding: 10,
      justifyContent: "center",
      alignItems: "center",
 
    },

    titleDefaultAppLanguage: {
      fontSize: 18,
      fontFamily: "Archivo-Regular",
      marginBottom: 10,
      marginTop: 10,

    },

    titleChangeLanguages: {
      fontSize: 18,
      fontFamily: "Archivo-Regular",
      marginTop: 10,
      marginBottom: 10,
    
    },

    flatListDefaultAppLanguage: {
      flexDirection: "row",
      flexWrap: "wrap",
      justifyContent: "center",
      fontFamily: "Archivo-Regular",
    },

    flatListChangeLanguages: {
      flexDirection: "row",
      flexWrap: "wrap",
      justifyContent: "center",
      fontFamily: "Archivo-Regular",
      gap: 5,
    },
  });
};

// --------------------------------- Language Item Styles ---------------------------------

export const languageItemStyles = () => {
  return StyleSheet.create({
    container: {
      width: 100,
      alignItems: "center",
      justifyContent: "center",
      marginVertical: 5,
      marginHorizontal: 0,
    },

    background: {
      alignItems: "center",
      justifyContent: "center",
      paddingVertical: 10,
      paddingHorizontal: 20,
      borderRadius: 10,
      borderWidth: 0.5,
      shadowColor: "black",
      shadowOffset: {
        width: 0,
        height: 2,
      },
      shadowOpacity: 0.25,
      shadowRadius: 3.84,
      elevation: 5,
    },

    flag: {
      width: 40,
      height: 40,
      marginBottom: 10,
      borderRadius: 20,
      borderWidth: 1.5,
      shadowOffset: {
        width: 0,
        height: 2,
      },
      shadowOpacity: 0.25,
      shadowRadius: 3.84,
      elevation: 5,
    },

    label: {
      fontSize: 14,
      fontWeight: "bold",
      textAlign: "center",
    },
  });
};

// --------------------------------- Platform Screen Styles - Custom TextInput---------------------------------
export const platformScreenStyles = () => {
  return StyleSheet.create({
    container: {
      flex: 1,
      paddingLeft: 20,
      paddingRight: 20,
      paddingTop: 50,
    },
addPlatformButton: {
  marginTop: 20,
  marginBottom: 30,
  marginHorizontal: 16,
  paddingVertical: 14,
  borderRadius: 12,
  alignItems: "center",
  justifyContent: "center",
  backgroundColor: "#007BFF", // Bootstrap-like blue
  elevation: 3, // Android shadow
  shadowColor: "#000", // iOS shadow
  shadowOffset: { width: 0, height: 2 },
  shadowOpacity: 0.2,
  shadowRadius: 2,
},

addPlatformText: {
  fontSize: 16,
  fontWeight: "700",
  color: "white",
  textAlign: "center",
},
    headerText: {
      fontSize: 20,
      alignSelf: "center",
      fontWeight: "700",
    },

    backButton: {
      width: 36, // Define width similar to the icon size for symmetry
    },
    radioButton: {
      flexDirection: "row",
      alignItems: "center",
    },

    radioLabel: {
      marginLeft: 8,
      fontSize: 16,

    },

    flag: {
      width: 25,
      height: 25,
      margin: 10,
    },

    addIcon: {
      alignItems: "flex-end",
      alignSelf: "flex-end",
    },

    icons: {
      padding: 5,
      borderRadius: 20,

    },

    headerContainer: {
      flexDirection: "row",
      justifyContent: "space-between",
      margin: 5,
    },

    emptyArrayText: {
      alignSelf: "center",
      fontWeight: "400",
    },

    flatListContainer: {
      padding: 10,
      margin: 5,
      borderRadius: 30,
    },
    /* MODAL STYLES */
    modalContainer: {
      borderRadius: 20,
      margin: 10,
      padding: 20,
    },

    buttonContainer: {
      flexDirection: "row",
      justifyContent: "space-between",
      marginTop: 20,
    },

    noWebViewContainer: {
      flex: 1,
      justifyContent: "center",
      alignItems: "center",
    },
    noWebViewText: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#007BFF", // bright blue
    textAlign: "center",
    marginVertical: 10,
    },
    textInputContainer: {
      padding: 5,
      margin: 10,
    },

    textInput: {
      borderWidth: 0.5,
      borderRadius: 40,
      padding: 15,
    },
    /** Row */
    row: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "flex-start",
      height: 50,

      borderRadius: 8,
      marginBottom: 12,
      paddingLeft: 12,
      paddingRight: 12,
    },

    rowIcon: {
      width: 32,
      height: 32,
      borderRadius: 20,
      marginRight: 12,
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
    },

    rowLabel: {
      fontSize: 17,
      fontWeight: "400",

    },

    rowSpacer: {
      flexGrow: 1,
      flexShrink: 1,
      flexBasis: 0,
    },   field: { marginBottom: 14, alignSelf: "stretch" },
fieldLabel: { fontSize: 14, fontWeight: "600", marginBottom: 6, lineHeight: 18 },
inputRow: {
  flexDirection: "row",
  alignItems: "center",
  borderWidth: 1,
  borderRadius: 12,
  paddingHorizontal: 12,
  paddingVertical: 10,
},
input: { fontSize: 16, lineHeight: 20, paddingVertical: 0 },
fieldError: { marginTop: 6, color: "#E84C3D", fontSize: 12 },
  });
};

export const customTextInputStyles = () => {
  return StyleSheet.create({
    container: {
      marginVertical: 12,
      marginTop: 20,
    },
    animatedContainer: {
      flexDirection: "row",
      alignItems: "center",
      borderRadius: 10,
      borderWidth: 1,
      padding: 10,
      position: "relative",

    },
    icon: {
      marginRight: 8,
    },
    textInput: {
      flex: 1,
      fontSize: 16,
      height: 40,
    },
    errorText: {
      margin: 5,
      fontSize: 12,
    },
  });
};
