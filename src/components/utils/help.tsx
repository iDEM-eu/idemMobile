import React, { useRef, useState } from 'react';
import { SafeAreaView, View, Image, ActivityIndicator, StyleSheet, TouchableOpacity } from 'react-native';
import { WebView } from 'react-native-webview';
import bannerImage from '@assets/images/bannerlogo.png'; // Adjust this import if necessary
import { Stack } from 'expo-router';
import { colorTheme } from "@styles/ColorTheme"; // Ensure the correct theme file is imported
import FeatherIcon from '@expo/vector-icons/Feather'; // Import the FeatherIcon for back button

const HelpScreen = () => {
  const webRef = useRef(null);
  const themeColors = colorTheme(); // For theming
  const [isLoading, setIsLoading] = useState(true); // Track loading state
  const [canGoBack, setCanGoBack] = useState(false); // Track if WebView can go back

  // Handle WebView navigation state changes
  const onNavigationStateChange = (navState) => {
    setCanGoBack(navState.canGoBack); // Update the back button visibility
  };

  // Handle loading state
  const handleLoad = () => {
    setIsLoading(false);
  };

  const handleError = () => {
    setIsLoading(false);
    console.error("Failed to load the web page.");
  };

  // Function to navigate back in the WebView
  const goBack = () => {
    if (webRef.current && canGoBack) {
      webRef.current.goBack();
    }
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: themeColors.background }]}>
      <Stack.Screen options={{ headerShown: false }} />
      <View style={styles.headerContainer}>
        {/* Back Button */}
        {canGoBack && (
          <TouchableOpacity onPress={goBack} style={styles.backButton}>
            <FeatherIcon name="chevron-left" size={36} color={themeColors.text} />
          </TouchableOpacity>
        )}
        {/* Banner Image */}
        <View style={styles.bannerContainer}>
          <Image style={styles.bannerImage} source={bannerImage} />
        </View>
      </View>
      {/* WebView for the iDEM Expert */}
      <WebView
        ref={webRef}
        source={{ uri: 'https://chatgpt.com/g/g-854bc3oOO-idem-expert' }}
        onLoad={handleLoad}
        onError={handleError}
        onNavigationStateChange={onNavigationStateChange} // Track navigation state
        style={styles.webView}
      />
      {/* Activity Indicator for Loading */}
      {isLoading && (
        <View style={styles.loadingOverlay}>
          <ActivityIndicator size="large" color="#48cee1" />
        </View>
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  headerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 25, // Adding 15px padding from the top
    paddingHorizontal: 10, // Ensure some horizontal padding
    marginBottom: 10, // Optional, to ensure spacing between header and WebView
  },
  backButton: {
    marginRight: 10,
  },
  bannerContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bannerImage: {
    width: '60%',
    height: 45,
    resizeMode: 'contain',
  },
  webView: {
    flex: 1, // Take up the rest of the screen
  },
  loadingOverlay: {
    ...StyleSheet.absoluteFillObject, // Full-screen overlay
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.5)', // Semi-transparent background
  },
});

export default HelpScreen;
