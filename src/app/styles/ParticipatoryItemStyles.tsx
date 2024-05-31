import { StyleSheet } from 'react-native';
import Constants from "expo-constants";
import { colorTheme } from '@styles/ColorTheme';

export const participatoryItemStyles = () => {
  return (
    StyleSheet.create({
          header: {
            flexDirection: 'row',
            alignItems: 'center',
            paddingHorizontal: 10,
            paddingTop: 20,
            justifyContent: 'space-between', // Ensures space distribution between elements
          },
          backButton: {
            width: 36, // Define width similar to the icon size for symmetry
          },
          flagEU: {
            width: 46, // Define width similar to the icon size for symmetry
          },
          headerTextContainer: {
            flex: 1,
            alignItems: 'center',
          },
          headerTitle: {
            fontWeight: 'bold',
            fontSize: 18,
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
        backgroundColor: '#f9f9f9',
        padding: 15,
        marginVertical: 8,
        borderRadius: 5,
        shadowColor: '#000',
        shadowOpacity: 0.1,
        shadowRadius: 5,
        shadowOffset: { width: 0, height: 2 },
        elevation: 3,
      },
      itemHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 5,
      },
      itemTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        flex: 1,
      },
      daysToGo: {
        fontSize: 14,
        color: 'blue',
        marginLeft: 10,
      },
      itemDescription: {
        fontSize: 14,
        color: '#555',
      },
      divider: {
        borderBottomWidth: 1,
        borderBottomColor: '#ccc',
        marginVertical: 10,
      },
      footerContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginTop: 10,
      },
      commentButton: {
        color: 'blue',
        fontSize: 16,
      },
      publishButton: {
        backgroundColor: 'blue',
        paddingVertical: 8,
        paddingHorizontal: 16,
        borderRadius: 5,
      },
      publishButtonText: {
        color: 'white',
        fontSize: 16,
      },
      modalContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
      },
      modalContent: {
        width: '100%',
        backgroundColor: 'white',
        padding: 20,
        borderRadius: 10,
        alignItems: 'center',
        justifyContent: 'flex-start',
        position: 'relative',
      },
      textInput: {
        fontSize: 12,
        paddingLeft: 15,
        paddingRight: 15,
        fontFamily: 'InterSemi',
        width: '100%',
        backgroundColor: "white",
        color: "grey",
        textAlign: 'justify',
        paddingBottom: 50,
      },
      modalFooter: {
        width: '100%',
        flexDirection: 'row',
        justifyContent: 'space-between',
        paddingHorizontal: 20,
        paddingVertical: 10,
        backgroundColor: 'white',
        borderBottomLeftRadius: 10,
        borderBottomRightRadius: 10,
      },
      submitButton: {
        backgroundColor: 'blue',
        flex: 1,
        marginLeft: 10,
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
      cancelButton: {
        backgroundColor: 'grey',
        flex: 1,
        marginRight: 10,
        paddingVertical: 15,
        borderRadius: 5,
        alignItems: 'center',
        justifyContent: 'center',
      },
      cancelButtonText: {
        color: 'white',
        fontSize: 16,
        fontWeight: 'bold',
      },
      listContainer: {
        paddingVertical: 10,
      },
      buttonRow: {
        flexDirection: 'row',
        justifyContent: 'space-evenly',
        width: '100%',
        paddingTop: 10,
        paddingBottom: 10,
        backgroundColor: 'transparent',
      },
      iconButton: {
        alignItems: 'center',
        padding: 10,
        
      },
      buttonGroup: {
        flexDirection: 'row',
        position: 'relative',
      },
    })
  )
};
