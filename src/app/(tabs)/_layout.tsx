import React from "react";
import FontAwesome from "@expo/vector-icons/FontAwesome";
import { MaterialIcons } from "@expo/vector-icons"; // For Help Icon
import { Tabs } from "expo-router";
import FavsContextProvider from "@context/FavsContextProvider";
import { KeyboardAvoidingView, Platform } from "react-native";
import { colorTheme } from "@styles/ColorTheme";

export default function TabLayout() {
  const themeColors = colorTheme();
  console.log('TabLayout _layout.tsx is being called'); // Debug log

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
          title: "Home",
          tabBarIcon: ({ color }) => (
            <FontAwesome size={28} name="home" color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="star"
        options={{
          title: "My Texts",
          tabBarIcon: ({ color }) => (
            <FontAwesome size={28} name="sticky-note-o" color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="settings"
        options={{
          title: "Settings",
          tabBarIcon: ({ color }) => (
            <FontAwesome size={28} name="cog" color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="subscriptions"
        options={{
          title: "Participate",
          tabBarIcon: ({ color }) => (
            <FontAwesome name="paper-plane" size={28} color={color} />
          ),
        }}
      />
      {/* New Help Tab */}

    </Tabs>
  );
}
