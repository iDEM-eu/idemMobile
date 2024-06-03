import React from "react";
import LanguageItem from "@components/settings/languageItemComponent";
import { View, FlatList, Text, ActivityIndicator } from "react-native";
import { Stack } from "expo-router";
import { useFonts } from "expo-font";
import { languageScreenStyles } from "@/app/styles/SettingsStyles";
import { colorTheme } from "@styles/ColorTheme";
import { HeaderBackButton } from "@react-navigation/elements";
import { useNavigation } from "expo-router";
import { Languages } from "@/customTypes/languages";

const languages: Languages[] = [
  { id: 'en', value: 'en', label: 'English', flag: require('@assets/flags/en.png') },
  { id: 'es', value: 'es', label: 'Español', flag: require('@assets/flags/es.png') },
  { id: 'ca', value: 'ca', label: 'Català', flag: require('@assets/flags/ca.png') },
  { id: 'it', value: 'it', label: 'Italian', flag: require('@assets/flags/it.png') },
  { id: 'de', value: 'de', label: 'Deutsch', flag: require('@assets/flags/de.png') },
];

const LanguageScreen = () => {
  // Fonts
  const [loaded] = useFonts({
    "Archivo-Regular": require("@assets/fonts/Archivo-Regular.ttf"),
  });

  // Styles
  const styles = languageScreenStyles();

  // Navigation
  const navigation = useNavigation<any>();

  if (!loaded) {
    return <ActivityIndicator />;
  }

  return (
    <View style={styles.container}>
      <Stack.Screen
        options={{
          title: "Language Settings",
          headerStyle: { backgroundColor: colorTheme().stackScreen }, // #fff4e5 -> Blanched Almond
          headerTitleStyle: {
            fontWeight: "bold",
            color: colorTheme().text,
          },
          headerTitleAlign: "center",
          headerLeft: (
            props // Function to return HeaderBackButton
          ) => (
            <HeaderBackButton
              {...props}
              tintColor={colorTheme().border}
              onPress={() => navigation.goBack()}
            />
          ),
        }}
      />

      <Text style={styles.titleDefaultAppLanguage}>Default Language</Text>
      <FlatList
        data={languages}
        renderItem={({ item }) => <LanguageItem language={item} />}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.flatListDefaultAppLanguage}
      />

      <Text style={styles.titleChangeLanguages}>Input Language ⬅️</Text>
      <FlatList
        data={languages}
        renderItem={({ item }) => <LanguageItem language={item} />}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.flatListChangeLanguages}
        horizontal={true}
      />

      <Text style={styles.titleChangeLanguages}>Output Language ➡️</Text>
      <FlatList
        data={languages}
        renderItem={({ item }) => <LanguageItem language={item} />}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.flatListChangeLanguages}
        horizontal={true}
      />
    </View>
  );
};

export default LanguageScreen;
