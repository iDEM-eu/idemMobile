import React, { useState } from "react";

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

export default function SettingsScreen() {
  const theme = useThemeContext();
  const toggleTheme = useThemeUpdate();
  const { clearFavs } = useFavs();
  const { clearPlatforms } = usePlatformContext();
  const [isEnabled, setIsEnabled] = useState(false);
  const toggleSwitch = () => setIsEnabled((previousState) => !previousState);

  const styles = settingsStyles();
  const themeColors = colorTheme();
  const [form, setForm] = useState({
    darkMode: false,
    emailNotifications: true,
    pushNotifications: false,
  });

  return (
    <SafeAreaView style={{ flex: 1 }}>
      <View style={[styles.container, { backgroundColor: themeColors.background, }]}>
        <Stack.Screen
          options={{
            // https://reactnavigation.org/docs/headers#setting-the-header-title
            title: "Settings",
            // https://reactnavigation.org/docs/headers#adjusting-header-styles
            headerStyle: { backgroundColor: themeColors.stackScreen },
            headerTitleStyle: {
              fontWeight: "bold",
              color: themeColors.text,
            },
            // https://reactnavigation.org/docs/headers#replacing-the-title-with-a-custom-component
          }}
        />
        <ScrollView>
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: Colors.sectionTitles }]}>Preferences</Text>

            <TouchableOpacity
              onPress={() => {
                // handle onPress
                router.push("/pages/LanguageScreen");
              }}
              style={[styles.row, { backgroundColor: themeColors.card }]}
            >
              <View
                style={[styles.rowIcon, { backgroundColor: Colors.orange }]}
              >
                <FeatherIcon color={Colors.white} name="globe" size={20} />
              </View>

              <Text style={[styles.rowLabel, { color: themeColors.text, }]}>Language</Text>

              <View style={styles.rowSpacer} />

              <FeatherIcon
                color={Colors.lightGrey}
                name="chevron-right"
                size={20}
              />
            </TouchableOpacity>

            <View style={styles.row}>
              <View
                style={[styles.rowIcon, { backgroundColor: Colors.darkBlue }]}
              >
                <FeatherIcon color={Colors.white} name="moon" size={20} />
              </View>

              <Text style={[styles.rowLabel, { color: themeColors.text }]}>Dark Mode</Text>

              <View style={styles.rowSpacer} />

              <Switch
                //onValueChange={darkMode => setForm({ ...form, darkMode })}
                value={theme === "dark"}
                onValueChange={() => {
                  toggleTheme();
                  toggleSwitch();
                }}
                trackColor={{ false: Colors.midGrey, true: Colors.darkBlue }}
                thumbColor={Colors.white}
              //value={form.darkMode}
              />
            </View>

            <TouchableOpacity
              onPress={() => {
                router.push("/pages/PlatformScreen"); // Navigate to InformationScreen
              }}
              style={styles.row}
            >
              <View
                style={[styles.rowIcon, { backgroundColor: Colors.blueGreen }]}
              >
                <FeatherIcon name="layers" size={20} color={Colors.white} />
              </View>

              <Text style={[styles.rowLabel, { color: themeColors.text }]}>Platform</Text>

              <View style={styles.rowSpacer} />

              <FeatherIcon
                color={Colors.lightGrey}
                name="chevron-right"
                size={20}
              />
            </TouchableOpacity>
          </View>

          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: Colors.sectionTitles }]}>Resources</Text>
            <TouchableOpacity
              onPress={() => {
                // handle onPress
                router.push("/pages/InformationScreen"); // Navigate to InformationScreen
              }}
              style={styles.row}
            >
              <View style={[styles.rowIcon, { backgroundColor: Colors.grey }]}>
                <FeatherIcon color={Colors.white} name="info" size={20} />
              </View>

              <Text style={[styles.rowLabel, { color: themeColors.text }]}>About</Text>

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

            {/* Rate App */}
            <RateApp />
            <TouchableOpacity
              onPress={async () => {
                // handle onPress
                try {
                  await clearPlatforms();
                  await clearFavs();
                  Toast.show("Memory is cleared.", {
                    duration: Toast.durations.LONG,
                  });
                  console.log("Cache cleared");
                } catch (error) {
                  console.error("Error clearing cache:", error);
                }
              }}
              style={styles.row}
            >
              <View style={[styles.rowIcon, { backgroundColor: Colors.red }]}>
                <FeatherIcon color={Colors.white} name="archive" size={20} />
              </View>

              <Text style={[styles.rowLabel, { color: themeColors.text }]}>Reset App Storage*</Text>

              <View style={styles.rowSpacer} />
            </TouchableOpacity>
          </View>

          {/* <View style={styles.section}>
              <Text style={styles.sectionTitle}>Account</Text>
              <TouchableOpacity
                onPress={() => {
                  // handle onPress
                  //router.push('/pages/InformationScreen');
                }}
                style={styles.row}>
                  <View style={[styles.rowIcon, { backgroundColor: Colors.lightRed }]}>
                  <FeatherIcon name="log-out" size={22} color={Colors.white} />
                </View>

                <Text style={styles.rowLabel}>Log Out</Text>hola

                <View style={styles.rowSpacer} />

                <FeatherIcon
                  color={Colors.lightGrey}
                  name="chevron-right"
                  size={20}
                />
              </TouchableOpacity>
            </View> */}
        </ScrollView>
      </View>
    </SafeAreaView>
  );
}
