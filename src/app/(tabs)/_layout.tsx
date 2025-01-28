import React, { useContext } from "react";
import FontAwesome from "@expo/vector-icons/FontAwesome";
import { Tabs } from "expo-router";
import { KeyboardAvoidingView, Platform } from "react-native";
import { colorTheme } from "@styles/ColorTheme";
import { I18nContext } from "@app/_layout"; // Assuming you have I18nContext

export default function TabLayout() {
  const themeColors = colorTheme();
  const { i18n } = useContext(I18nContext); // Use I18nContext for translations

  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: themeColors.tabBarColor,
        tabBarActiveBackgroundColor: themeColors.tabBarActive,
        tabBarInactiveBackgroundColor: themeColors.tabBar,
        tabBarHideOnKeyboard: true,
        tabBarStyle: { borderTopWidth: 0 },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: i18n("home"), // Translated title
          tabBarIcon: ({ color }) => (
            <FontAwesome size={28} name="home" color={color} />
          ),
          tabBarAccessibilityLabel: i18n("home_accessibility_label"), // Accessibility label
        }}
      />
      <Tabs.Screen
        name="star"
        options={{
          title: i18n("my_texts"), // Translated title
          tabBarIcon: ({ color }) => (
            <FontAwesome size={28} name="sticky-note-o" color={color} />
          ),
          tabBarAccessibilityLabel: i18n("my_texts_accessibility_label"), // Accessibility label
        }}
      />
      <Tabs.Screen
        name="settings"
        options={{
          title: i18n("settings"), // Translated title
          tabBarIcon: ({ color }) => (
            <FontAwesome size={28} name="cog" color={color} />
          ),
          tabBarAccessibilityLabel: i18n("settings_accessibility_label"), // Accessibility label
        }}
      />
      <Tabs.Screen
        name="subscriptions"
        options={{
          title: i18n("participate"), // Translated title
          tabBarIcon: ({ color }) => (
            <FontAwesome name="paper-plane" size={28} color={color} />
          ),
          tabBarAccessibilityLabel: i18n("participate_accessibility_label"), // Accessibility label
        }}
      />
      <Tabs.Screen
        name="help"
        options={{
          title: i18n("help"), // Translated title
          tabBarIcon: ({ color }) => (
            <FontAwesome name="question-circle-o" size={28} color={color} />
          ),
          tabBarAccessibilityLabel: i18n("help_accessibility_label"), // Accessibility label
        }}
      />
    </Tabs>
  );
}
