import { StyleSheet } from 'react-native';
import Constants from "expo-constants";


/* ----------------------------- MAIN PAGE FOR SETTINGS STYLES ----------------------------- */

// --------------------------------- Settings Styles ---------------------------------
export const subsciptionStyles = () => {
  return (
    StyleSheet.create({
      page: {
        paddingTop: Constants.statusBarHeight,
        flex: 1,
      },
      container: {
        flex: 1,

      },
      bannerModal: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 10,
      },
      bottomSheetBackground: {
        opacity: 0.8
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
      handleIndicator: {
        backgroundColor: 'grey',
      },
      contentContainer: {
        flex: 1,
        alignItems: 'center',
        padding: 20,
      },
      scrollView: {
        width: '100%',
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
        paddingBottom: 50
      },
      iconButton: {
        alignItems: 'center',
        padding: 10,
      },
      activityIndicatorStyle: {
        position: 'absolute',
        left: 0,
        right: 0,
        top: 0,
        bottom: 0,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: 'rgba(255,255,255,0.8)',
      },
      buttonGroup: {
        flexDirection: 'row',
        position: 'relative',
      },
      cover: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: 'rgba(255, 255, 255, 0.7)',
        justifyContent: 'center',
        alignItems: 'center',
      },
      buttonToolbar: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 10,
        paddingTop: 50,
      },
      header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'flex-start',
        position: 'relative',
        height: 45,
      },
      backButton: {
        zIndex: 10,
        width: 36,
        marginLeft: 10,
      },
      bannerContainer: {
        position: 'absolute',
        left: 0,
        right: 0,
        top: 0,
        bottom: 0,
        justifyContent: 'center',
        alignItems: 'center',
      },
      banner: {
        width: 140,
        height: 45,
      },
      spacer: {
        width: 36,
      },
      loadingOverlay: {
        position: 'absolute',
        left: 0,
        right: 0,
        top: 0,
        bottom: 0,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: 'rgba(255,255,255,0.8)',
      },
      buttonContainer: {
        marginTop: 20,
      },
      buttonSimpleContainer: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: 'rgba(255, 255, 255, 0.9)',
        padding: 10,
      },
      imageButton: {
        width: 140,
        height: 45,
        justifyContent: 'center',
        alignItems: 'center',
      },
      image: {
        width: '100%',
        height: '100%',
        resizeMode: 'contain',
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
        justifyContent: 'flex-start', // Align content at the top
        position: 'relative', // Required to make the absolute positioning of footer work
      },
      modalInput: {
        width: '100%',
        fontSize: 20,
        fontFamily: 'InterSemi',
        minHeight: 100, // Starting height of the TextInput
        maxHeight: 200,
        color: 'grey',
        borderColor: 'gray',
        borderWidth: 1,
        marginBottom: 20,
        paddingLeft: 10,
        borderRadius: 20,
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
      buttonsInputRow: {

        flexDirection: 'row',
        backgroundColor: '#fff', // Set the background color to white
        alignItems: 'center', // Ensure the items are vertically centered
        justifyContent: 'space-between',
        paddingHorizontal: 10, // Adjust as necessary for spacing from screen edges
        paddingVertical: 10,
        borderRadius: 10,
        marginVertical: 10,
        width: '100%', // Full width of the modal
      },
      buttonInputContainer: {
        flex: 1, // Flex applied to ensure equal spacing
        alignItems: 'center', // Center horizontally in container
        justifyContent: 'center', // Center vertically in container
      },
      middleButtonContainer: {
        // Additional styling for the middle button container if needed
      },
      iconAlignCenter: {
        // Additional styling for aligning icons if needed
      },
      toolbar: {
        backgroundColor: 'rgba(255, 255, 255, 0.8)',
        borderRadius: 30,
        padding: 10,
        alignItems: 'center',
        justifyContent: 'center',
      },
      noWebViewContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
      },
      noWebViewText: {
        fontSize: 18,
        color: '#333',
      },
      listContainer: {
        paddingVertical: 10,
      },
      itemContainer: {
        backgroundColor: '#f9f9f9',
        padding: 15,
        borderTopLeftRadius: 10,
        borderTopRightRadius: 10,
        shadowColor: '#000',
        shadowOpacity: 0.1,
        shadowRadius: 5,
        shadowOffset: { width: 0, height: 2 },
        elevation: 3,
        marginBottom: 0, // ✅ No extra space below item itself
      },
      buttonRow: {
        flexDirection: "row",
        justifyContent: "space-evenly",
        alignItems: "center",
        width: "100%",
        paddingVertical: 12,
        backgroundColor: '#f9f9f9',
        borderBottomLeftRadius: 10,
        borderBottomRightRadius: 10,
        shadowColor: '#000',
        shadowOpacity: 0.1,
        shadowRadius: 5,
        shadowOffset: { width: 0, height: 2 },
        elevation: 3,
        marginBottom: 12, // ✅ Adds space before the next item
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
        flex: 1, // Ensure title text does not overflow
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
      commentContainer: {
        backgroundColor: '#f0f0f0',
        padding: 10,
        borderRadius: 5,
        marginVertical: 5,
      },
      commentBody: {
        fontSize: 14,
        color: '#333',
      },
      commentDate: {
        fontSize: 12,
        color: '#888',
        textAlign: 'right',
        marginTop: 5,
      },
      activityIndicatorContainer: {
        position: 'absolute',
        left: 0,
        right: 0,
        top: 0,
        bottom: 0,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: 'rgba(255,255,255,0.8)',
      },
      flagIcon:{
      width: 24,
      height: 24,
      marginLeft: 10
      },
      activityIndicatorOverlay: {
        ...StyleSheet.absoluteFillObject,
        backgroundColor: 'rgba(255, 255, 255, 0.8)',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 1,
      },
    })
  )
};
