import React, { useContext, useEffect, useState } from "react";
import { View, Text, Image, StyleSheet, TouchableOpacity, SafeAreaView, Platform, Linking, Alert, AppState } from "react-native";
import { LanguageContext } from "@context/LanguageContextProvider"; // Adjust path if necessary
import { useNavigation } from "@react-navigation/native";
import FeatherIcon from "@expo/vector-icons/Feather";
import { Stack } from "expo-router";
import * as IntentLauncher from 'expo-intent-launcher';
import { getLocales } from 'expo-localization';
import { useThemeContext } from "@context/ThemeContextProvider"; // Import theme context
import { colorTheme } from "@styles/ColorTheme"; // Import color theme
import { I18nContext } from "@app/_layout"; // Import the I18n context for localization

const languages = [
  { id: 'en', label: 'English', flag: require('@assets/flags/en.png') },
  { id: 'es', label: 'Español', flag: require('@assets/flags/es.png') },
  { id: 'ca', label: 'Català', flag: require('@assets/flags/ca.png') },
  { id: 'it', label: 'Italian', flag: require('@assets/flags/it.png') },
  { id: 'de', label: 'Deutsch', flag: require('@assets/flags/de.png') },
];

const LanguageScreen = () => {
  const { language, setLanguage } = useContext(LanguageContext);
  const [currentLanguage, setCurrentLanguage] = useState(languages[0]);
  const navigation = useNavigation();
  const theme = useThemeContext(); // Get current theme (light or dark)
  const themeColors = colorTheme(); // Get theme colors based on the theme
  const { i18n } = useContext(I18nContext); // Get translation function

  useEffect(() => {
    const matchedLanguage = languages.find((lang) => lang.id === language);
    if (matchedLanguage) {
      setCurrentLanguage(matchedLanguage);
    }
  }, [language]);

  // Function to open system language settings
  const openLanguageSettings = () => {
    if (Platform.OS === 'android') {
      IntentLauncher.startActivityAsync(IntentLauncher.ActivityAction.LOCALE_SETTINGS);
    } else if (Platform.OS === 'ios') {
      Linking.openURL('App-Prefs:root=General')
        .catch(() => {
          Alert.alert(i18n('error_title'), i18n('error_message'));
        });
    }
  };

  // Use AppState to detect when the app comes to the foreground
  useEffect(() => {
    const handleAppStateChange = (nextAppState: string) => {
      if (nextAppState === 'active') {
        const newLocale = getLocales()[0]?.languageCode ?? 'en';
        if (newLocale !== language) {
          setLanguage(newLocale);
        }
      }
    };

    const appStateListener = AppState.addEventListener('change', handleAppStateChange);

    return () => {
      appStateListener.remove();
    };
  }, [language, setLanguage]);

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: themeColors.background }]} accessible accessibilityLabel={i18n('language_screen_accessibility_label')}>
      {/* Hide the default header */}
      <Stack.Screen options={{ headerShown: false }} />

      {/* Custom Header */}
      <View style={[styles.header, { backgroundColor: themeColors.background }]}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton} accessibilityLabel={i18n('back_button_accessibility_label')}>
          <FeatherIcon name="chevron-left" size={36} color={theme === "light" ? "#000" : "#fff"} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: themeColors.text }]}>{i18n('language_settings')}</Text>
        <TouchableOpacity onPress={openLanguageSettings} style={styles.settingsButton} accessibilityLabel={i18n('system_language_settings_accessibility_label')}>
          <FeatherIcon name="settings" size={24} color={theme === "light" ? "#000" : "#fff"} />
        </TouchableOpacity>
      </View>

      <View style={styles.content}>
        <Text style={[styles.title, { color: themeColors.text }]}>{i18n('system_language')}</Text>
        <View style={[styles.flagContainer, { borderColor: themeColors.border }]}>
          <Image source={currentLanguage.flag} style={styles.flag} />
        </View>
        <Text style={[styles.languageLabel, { color: themeColors.text }]}>{currentLanguage.label}</Text>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 10,
    paddingTop: 20,
    justifyContent: "space-between",
  },
  backButton: {
    width: 36,
  },
  headerTitle: {
    flex: 1,
    textAlign: "center",
    fontSize: 18,
    fontWeight: "bold",
  },
  settingsButton: {
    width: 36,
    alignItems: "center",
  },
  content: {
    alignItems: "center",
    marginTop: 20,
  },
  title: {
    fontSize: 18,
    marginBottom: 20,
  },
  flagContainer: {
    width: 60,
    height: 60,
    borderRadius: 30,
    overflow: 'hidden',
    borderWidth: 1.5,
    marginBottom: 10,
  },
  flag: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  languageLabel: {
    fontSize: 16,
  },
});

export default LanguageScreen;
