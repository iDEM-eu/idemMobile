import React from "react";
import { View, Text, Image } from "react-native";
import { Languages } from "@customTypes/languages";
import { languageItemStyles } from "@styles/SettingsStyles";
import Colors from "@styles/Colors";
import { colorTheme } from "@styles/ColorTheme";

interface Props {
  language: Languages;
}
const LanguageItem: React.FC<Props> = ({ language }) => {
  const styles = languageItemStyles();
  const themeColors = colorTheme();
  return (
    <View style={styles.container}>
      <View style={[styles.background,{      borderColor: themeColors.border,
      backgroundColor: themeColors.card,}]}>
        <Image source={language.flag} style={[styles.flag,{      borderColor: themeColors.border,
      shadowColor: themeColors.border,}]} />
        <Text style={[styles.label,{ color: themeColors.text,}]}>{language.label}</Text>
      </View>
    </View>
  );
};

export default LanguageItem;
