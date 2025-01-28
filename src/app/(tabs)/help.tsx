import React, { useRef, useState, useCallback, useContext } from 'react';
import { SafeAreaView, View, Image, ActivityIndicator, StyleSheet, TouchableOpacity, Text } from 'react-native';
import { Stack } from 'expo-router';
import { colorTheme } from "@styles/ColorTheme";
import FeatherIcon from '@expo/vector-icons/Feather';
import * as WebBrowser from 'expo-web-browser';
import { useFocusEffect } from '@react-navigation/native';
import bannerImage from '@assets/images/bannerlogo.png';
import { I18nContext } from '@app/_layout'; // Import I18nContext for translations
import { LanguageContext } from '../context/LanguageContextProvider';

const HelpScreen = () => {
  const themeColors = colorTheme();
  const { i18n } = useContext(I18nContext) || { i18n: (key: string) => key }; // Use the context for translations
  const { language } = useContext(LanguageContext); // Get the current language

  const [isLoading, setIsLoading] = useState(false);
  const bannerImageUri = Image.resolveAssetSource(bannerImage).uri;

  console.log("Current language in HelpScreen:", language); // Log the current language
  console.log("Translations in HelpScreen:", i18n); // Log the translation function

  // Open the URL in the native browser
  const openHelpPage = async () => {
    setIsLoading(true);
    await WebBrowser.openBrowserAsync('https://chatgpt.com/g/g-854bc3oOO-idem-expert');
    setIsLoading(false);
  };

  // Automatically open the web page when the screen is focused
  useFocusEffect(
    useCallback(() => {
      openHelpPage(); // Open the help page automatically
    }, [])
  );

  return (
    <SafeAreaView
      style={[styles.container, { backgroundColor: themeColors.background }]}
      accessible
      accessibilityLabel={i18n('help_screen_accessibility_label')} // Using `i18n` for translations
    >
      <Stack.Screen options={{ headerShown: false }} />
      <View style={styles.headerContainer}>
        <View style={styles.banner}>
          <Image
            style={{ width: 140, height: 45 }}
            source={{ uri: bannerImageUri }}
            accessibilityLabel={i18n('banner_image_label')}
          />
        </View>
      </View>

      {/* Intro Text */}
      <View style={styles.contentContainer}>
        <Text style={[styles.textInfo, { backgroundColor: themeColors.background, color: themeColors.text }]}>
          {i18n('help_screen_intro')}
        </Text>

        {/* "Let's Chat" Button */}
        <TouchableOpacity
          style={styles.chatButton}
          onPress={openHelpPage}
          accessibilityLabel={i18n('lets_chat_button_accessibility_label')}
        >
          <FeatherIcon name="message-circle" size={24} color="#fff" />
          <Text style={styles.chatButtonText}>{i18n('lets_chat_button')}</Text>
        </TouchableOpacity>
      </View>

      {isLoading && (
        <View style={styles.loadingOverlay}>
          <ActivityIndicator
            size="large"
            color="#48cee1"
            accessibilityLabel={i18n('loading_indicator_label')}
          />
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
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 25,
    paddingHorizontal: 10,
    marginBottom: 10,
  },
  banner: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    padding: 10,
  },
  contentContainer: {
    paddingHorizontal: 20,
    paddingVertical: 10,
  },
  textInfo: {
    fontSize: 16,
    lineHeight: 22,
    marginBottom: 20,
  },
  chatButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#48cee1',
    padding: 15,
    borderRadius: 10,
  },
  chatButtonText: {
    color: '#fff',
    fontSize: 18,
    marginLeft: 10,
  },
  loadingOverlay: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.5)',
  },
});

export default HelpScreen;
