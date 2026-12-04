import { StyleSheet } from "react-native";
import Constants from "expo-constants";

export const participatoryCommentStyles = () => {
  return (
    StyleSheet.create({
      page: {
        paddingTop: Constants.statusBarHeight,
        flex: 1,
      },
      container: {
        flex: 1,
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
      titleContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 5,
      },
      title: {
        fontSize: 16,
        fontWeight: 'bold',
        color: '#fff',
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
      commentHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
      },
      commentBody: {
        fontSize: 15,
        fontFamily: 'InterBold',
        color: '#333',
        flex: 1,
      },
      commentFlagIcon: {
        width: 24,
        height: 24,
        marginLeft: 10,
      },
      unknownFlagBadge: {
        width: 24,
        height: 24,
        marginLeft: 10,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: "#666",
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: "#f2f2f2",
      },
      unknownFlagText: {
        fontSize: 14,
        fontWeight: "700",
        color: "#444",
      },
      commentDate: {
        fontSize: 13,
        fontFamily: 'InterSemi',
        color: '#888',
        marginTop: 5,
      },
      listContainer: {
        paddingVertical: 10,
      },
      commentsList: {
        flex: 1,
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
