import React, { useState, useContext } from "react";

// React Native
import {
  SafeAreaView,
  View,
  ScrollView,
  Text,
  TouchableOpacity,
  Switch,
  Image,
} from "react-native";
import FeatherIcon from "@expo/vector-icons/Feather";
import { Link, Stack, router } from "expo-router";
import RateApp from "@/components/settings/rateAppComponent";
import EmailSupport from "@/components/settings/emailSupportComponent";
import { useFavs } from "@context/FavsContextProvider";
import { usePlatformContext } from "@context/PlatformContextProvider";

// Theme Context Provider
import { useThemeContext, useThemeUpdate } from "@context/ThemeContextProvider";

// Styles and dark mode
import { settingsStyles } from "@styles/SettingsStyles";
import Colors from "@styles/Colors";
import { colorTheme } from "@styles/ColorTheme";
import Toast from "react-native-root-toast";

// Localization
import { I18nContext } from "@app/_layout";
import { LanguageContext } from "@context/LanguageContextProvider";

export default function SettingsScreen() {
  const theme = useThemeContext();
  const toggleTheme = useThemeUpdate();
  const { clearFavs } = useFavs();
  const { clearPlatforms } = usePlatformContext();
  const [isEnabled, setIsEnabled] = useState(false);
  const toggleSwitch = () => setIsEnabled((previousState) => !previousState);

  const styles = settingsStyles();
  const themeColors = colorTheme();
  const { i18n } = useContext(I18nContext); // Localization context
  const { language } = useContext(LanguageContext); // Current language context

  const [form, setForm] = useState({
    darkMode: false,
    emailNotifications: true,
    pushNotifications: false,
  });

  return (
    <SafeAreaView style={{ flex: 1 }}>
      <View style={[styles.container, { backgroundColor: themeColors.background }]}>
        <Stack.Screen
          options={{
            title: i18n("settings_title"),
            headerStyle: { backgroundColor: themeColors.stackScreen },
            headerTitleStyle: {
              fontWeight: "bold",
              color: themeColors.text,
            },
          }}
        />
        <ScrollView>
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: Colors.sectionTitles }]}>
              {i18n("preferences")}
            </Text>

            <TouchableOpacity
              onPress={() => router.push("/pages/LanguageScreen")}
              style={styles.row}
              accessible
              accessibilityLabel={i18n("language_accessibility_label")}
            >
              <View style={[styles.rowIcon, { backgroundColor: Colors.orange }]}>
                <FeatherIcon color={Colors.white} name="globe" size={20} />
              </View>

              <Text style={[styles.rowLabel, { color: themeColors.text }]}>
                {i18n("language")}
              </Text>

              <View style={styles.rowSpacer} />

              <FeatherIcon
                color={Colors.lightGrey}
                name="chevron-right"
                size={20}
              />
            </TouchableOpacity>

            <View style={styles.row}>
              <View style={[styles.rowIcon, { backgroundColor: Colors.darkBlue }]}>
                <FeatherIcon color={Colors.white} name="moon" size={20} />
              </View>

              <Text style={[styles.rowLabel, { color: themeColors.text }]}>
                {i18n("dark_mode")}
              </Text>

              <View style={styles.rowSpacer} />

              <Switch
                value={theme === "dark"}
                onValueChange={() => {
                  toggleTheme();
                  toggleSwitch();
                }}
                trackColor={{ false: Colors.midGrey, true: Colors.darkBlue }}
                thumbColor={Colors.white}
              />
            </View>

            <TouchableOpacity
              onPress={() => router.push("/pages/PlatformScreen")}
              style={styles.row}
              accessible
              accessibilityLabel={i18n("platform_accessibility_label")}
            >
              <View style={[styles.rowIcon, { backgroundColor: Colors.blueGreen }]}>
                <FeatherIcon name="layers" size={20} color={Colors.white} />
              </View>

              <Text style={[styles.rowLabel, { color: themeColors.text }]}>
                {i18n("platform")}
              </Text>

              <View style={styles.rowSpacer} />

              <FeatherIcon
                color={Colors.lightGrey}
                name="chevron-right"
                size={20}
              />
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => router.push("/pages/SimplifierScreen")}
              style={styles.row}
              accessible
              accessibilityLabel={i18n("simplifier_accessibility_label")}
            >
              <View style={[styles.rowIcon, { backgroundColor: Colors.lightBlue }]}>
                <FeatherIcon color={Colors.white} name="help-circle" size={20} />
              </View>

              <Text style={[styles.rowLabel, { color: themeColors.text }]}>
                {i18n("simplifier")}
              </Text>

              <View style={styles.rowSpacer} />

              <FeatherIcon
                color={Colors.lightGrey}
                name="chevron-right"
                size={20}
              />
            </TouchableOpacity>
          </View>

          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: Colors.sectionTitles }]}>
              {i18n("resources")}
            </Text>

            <TouchableOpacity
              onPress={() => router.push("/pages/InformationScreen")}
              style={styles.row}
              accessible
              accessibilityLabel={i18n("about_accessibility_label")}
            >
              <View style={[styles.rowIcon, { backgroundColor: Colors.grey }]}>
                <FeatherIcon color={Colors.white} name="info" size={20} />
              </View>

              <Text style={[styles.rowLabel, { color: themeColors.text }]}>
                {i18n("about")}
              </Text>

              <View style={styles.rowSpacer} />

              <FeatherIcon
                color={Colors.lightGrey}
                name="chevron-right"
                size={20}
              />
            </TouchableOpacity>

            {/* Report Bug */}
            <EmailSupport
              isBugReport={true}
              iconName={"flag"}
              iconColor={Colors.white}
              backgroundColor={Colors.yellow}
              colorTheme={colorTheme}
            />

            {/* Contact us */}
            <EmailSupport
              isBugReport={false}
              iconName={"mail"}
              iconColor={Colors.white}
              backgroundColor={Colors.lightBlue}
              colorTheme={colorTheme}
            />

            {/* Rate App
            <RateApp />
            */}
            <TouchableOpacity
              onPress={async () => {
                try {
                  await clearPlatforms();
                  await clearFavs();
                  Toast.show(i18n("memory_cleared"), {
                    duration: Toast.durations.LONG,
                  });
                  console.log("Cache cleared");
                } catch (error) {
                  console.error("Error clearing cache:", error);
                }
              }}
              style={styles.row}
              accessible
              accessibilityLabel={i18n("reset_storage_accessibility_label")}
            >
              <View style={[styles.rowIcon, { backgroundColor: Colors.red }]}>
                <FeatherIcon color={Colors.white} name="archive" size={20} />
              </View>

              <Text style={[styles.rowLabel, { color: themeColors.text }]}>
                {i18n("reset_app_storage")}
              </Text>

              <View style={styles.rowSpacer} />
            </TouchableOpacity>
          </View>
        </ScrollView>
      </View>
    </SafeAreaView>
  );
}
