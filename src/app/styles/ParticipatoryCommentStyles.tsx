import { StyleSheet } from 'react-native';
import Constants from "expo-constants";
import { colorTheme } from '@styles/ColorTheme';

export const participatoryCommentStyles = () => {
  return (
    StyleSheet.create({
      page: {
        paddingTop: Constants.statusBarHeight,
        flex: 1,
        backgroundColor: colorTheme().background,
      },
      container: {
        flex: 1,
        backgroundColor: colorTheme().background,
        padding: 10,
      },
      screenTitle: {
        fontSize: 24,
        fontWeight: 'bold',
        marginBottom: 10,
        textAlign: 'center',
      },
      titleBubble: {
        backgroundColor: '#ADD8E6', // Light blue color
        padding: 10,
        borderRadius: 15,
        marginBottom: 10,
      },
      title: {
        fontSize: 16,
        fontWeight: 'bold',
        color: '#fff',
        marginBottom: 5,
      },
      description: {
        fontSize: 14,
        color: '#fff',
      },
      commentContainer: {
        backgroundColor: '#d4f1d4', // Light green color
        padding: 10,
        borderRadius: 15,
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
      listContainer: {
        paddingVertical: 10,
      },
      divider: {
        borderBottomWidth: 1,
        borderBottomColor: '#ccc',
        marginVertical: 10,
      },
      footerContainer: {
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        marginTop: 10,
      },
      publishButton: {
        backgroundColor: 'blue',
        paddingVertical: 10,
        paddingHorizontal: 20,
        borderRadius: 5,
        width: '100%',
        alignItems: 'center',
      },
      publishButtonText: {
        color: 'white',
        fontSize: 16,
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
      buttonRow: {
        flexDirection: 'row',
        justifyContent: 'space-evenly',
        width: '100%',
        paddingBottom: 10,
        paddingTop: 30,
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
    })
  )
};
