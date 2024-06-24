import React from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Image,
  ScrollView,
  SafeAreaView,
  StatusBar,
} from "react-native";
import FeatherIcon from "@expo/vector-icons/Feather";
import { useNavigation } from "@react-navigation/native";
import bannerImage from "@assets/images/idemlogotrans.png";
import euImage from "@assets/flags/euflag.png";
import { Stack } from "expo-router";
import * as Application from "expo-application";
import { Colors } from "react-native/Libraries/NewAppScreen";
import { colorTheme } from "@styles/ColorTheme";
import { useThemeContext, useThemeUpdate } from "@context/ThemeContextProvider";

const InformationScreen = () => {
  const navigation = useNavigation();
  const bannerImageUri = Image.resolveAssetSource(bannerImage).uri;
  const euImageUri = Image.resolveAssetSource(euImage).uri;
  const appVersion = Application.nativeApplicationVersion;
  const buildVersion = Application.nativeBuildVersion;
  const theme = useThemeContext();
  const themeColors = colorTheme();

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: themeColors.background }]}>
      <Stack.Screen options={{ headerShown: false }} />
      <StatusBar style={theme === "light" ? "dark" : "light"} />
      <View style={[styles.header, { backgroundColor: themeColors.background }]}>
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={styles.backButton}
        >
       <FeatherIcon name="chevron-left" size={36} color={theme === "light" ? "#000" : "#fff"} />
       </TouchableOpacity>
        <View  style={[styles.headerTextContainer, { backgroundColor: themeColors.background}]}>
          <Text  style={[styles.headerTitle, { backgroundColor: themeColors.background,color:themeColors.text }]}>idemMobile</Text>
          <Text  style={[styles.headerVersione, { backgroundColor: themeColors.background,color:themeColors.text }]}>
            Version {appVersion} Build {buildVersion}
          </Text>
        </View>
        <View style={styles.flagEU}>
          <Image style={styles.bannerImage} source={{ uri: euImageUri }} />
        </View>
      </View>
      <View style={styles.banner}>
        <Image style={styles.bannerImage} source={{ uri: bannerImageUri }} />
      </View>
      <ScrollView style={styles.textContainer}>
        <Text style={[styles.TextInfo, { backgroundColor: themeColors.background,color:themeColors.text }]}>
          This iDEM Mobile App is a prototype text simplification system to
          support inclusive access and engagement in Democratic Spaces for
          Deliberation and Participation. There is much R&D to be done on the
          service, so you use it AS IS with no warranties on its reliability or
          accuracy. The iDEM project is funded by the European Union's Horizon
          Europe Programme under Grant Agreement. No. 101132431 © iDEM
          Consortium, 2024
          {"\n\n"}A User Guide for the iDEM App is available at Idem Project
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
    justifyContent: "space-between", // Ensures space distribution between elements
  },
  backButton: {
    width: 36, // Define width similar to the icon size for symmetry
  },
  flagEU: {
    width: 46, // Define width similar to the icon size for symmetry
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
