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
      listContainer: {
        paddingVertical: 10,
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
    })
  )
};
