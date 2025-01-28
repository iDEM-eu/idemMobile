import React, { useContext } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Image,
  ScrollView,
  SafeAreaView,
  StatusBar,
  Linking,
} from "react-native";
import FeatherIcon from "@expo/vector-icons/Feather";
import { useNavigation } from "@react-navigation/native";
import bannerImage from "@assets/images/idemlogotrans.png";
import euImage from "@assets/flags/euflag.png";
import { Stack } from "expo-router";
import * as Application from "expo-application";
import { colorTheme } from "@styles/ColorTheme";
import { useThemeContext } from "@context/ThemeContextProvider";
import { I18nContext } from "@app/_layout"; // Import I18nContext for translations
import { LanguageContext } from "@context/LanguageContextProvider"; // Import LanguageContext for language state

const InformationScreen = () => {
  const navigation = useNavigation();
  const bannerImageUri = Image.resolveAssetSource(bannerImage).uri;
  const euImageUri = Image.resolveAssetSource(euImage).uri;
  const appVersion = Application.nativeApplicationVersion;
  const buildVersion = Application.nativeBuildVersion;
  const theme = useThemeContext();
  const themeColors = colorTheme();

  const { i18n } = useContext(I18nContext); // Localization context
  const { language } = useContext(LanguageContext); // Current language context

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: themeColors.background }]}>
      <Stack.Screen options={{ headerShown: false }} />
      <StatusBar style={theme === "light" ? "dark" : "light"} />
      <View style={[styles.header, { backgroundColor: themeColors.background }]}>
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={styles.backButton}
          accessible
          accessibilityLabel={i18n('back_button_accessibility_label')}
        >
          <FeatherIcon name="chevron-left" size={36} color={theme === "light" ? "#000" : "#fff"} />
        </TouchableOpacity>
        <View style={[styles.headerTextContainer, { backgroundColor: themeColors.background }]}>
          <Text
            style={[styles.headerTitle, { backgroundColor: themeColors.background, color: themeColors.text }]}
            accessible
            accessibilityLabel={i18n('app_title_accessibility_label')}
          >
            idemMobile
          </Text>
          <Text
            style={[styles.headerVersion, { backgroundColor: themeColors.background, color: themeColors.text }]}
            accessible
            accessibilityLabel={i18n('app_version_accessibility_label')}
          >
            {i18n('app_version')} {appVersion} {i18n('app_build')} {buildVersion}
          </Text>
        </View>
        <View style={styles.flagEU}>
          <Image style={styles.bannerImage} source={{ uri: euImageUri }} />
        </View>
      </View>
      <View style={styles.banner}>
        <Image
          style={styles.bannerImage}
          source={{ uri: bannerImageUri }}
          accessible
          accessibilityLabel={i18n('banner_image_accessibility_label')}
        />
      </View>

      <ScrollView style={styles.textContainer}>
        <Text
          style={[styles.TextInfo, { backgroundColor: themeColors.background, color: themeColors.text }]}
          accessible
          accessibilityLabel={i18n('information_text_accessibility_label')}
        >
          {i18n('information_text')}
          {"\n"}
          <Text
            style={{ color: themeColors.link }}
            onPress={() => Linking.openURL('https://chatgpt.com/g/g-854bc3oOO-idem-expert')}
            accessible
            accessibilityLabel={i18n('idem_expert_link_accessibility_label')}
          >
            {" iDEM Expert"}
          </Text>
          .{'\n'}{i18n('grant_info')}
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#d8e0e5",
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
  flagEU: {
    width: 46,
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

export default InformationScreen;
