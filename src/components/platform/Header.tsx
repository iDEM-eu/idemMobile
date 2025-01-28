import React, { useContext } from "react";
import { View, Text, TouchableOpacity, Switch } from "react-native";
import { Feather, Ionicons } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";
import { platformScreenStyles } from "@styles/SettingsStyles";
import Colors from "@styles/Colors";
import { colorTheme } from "@styles/ColorTheme";
import Platform from "@customTypes/platform";
import { LanguageContext } from "@context/LanguageContextProvider"; // Adjust path if necessary
import { I18nContext } from "@app/_layout"; // Import the I18n context for localization
interface HeaderProps {
  onAdd: () => void;
  onCancel: () => void;
  isDeleteMode: boolean;
  selectedPlatform: Platform | null;
  handleWebViewToggle: (newValue: boolean) => void;
}

const Header: React.FC<HeaderProps> = ({
  onAdd,
  onCancel,
  isDeleteMode,
  selectedPlatform,
  handleWebViewToggle,
}) => {
  const { language } = useContext(LanguageContext); // Current language context
  const { i18n } = useContext(I18nContext); // Multilingual context
  const navigation = useNavigation();
  const styles = platformScreenStyles();
  const themeColors = colorTheme();
  console.log("Header - selectedPlatform:", selectedPlatform);

  return (
    <View>
      <TouchableOpacity
        onPress={() => navigation.goBack()}
        style={styles.backButton}
      >
        <Feather name="chevron-left" size={36} color={themeColors.border} />
      </TouchableOpacity>

      <View style={[styles.row,{      backgroundColor: themeColors.card}]}>
        <Text style={[styles.rowLabel,{      color: themeColors.text}]}>{i18n('enable_web_view')}</Text>
        <View style={styles.rowSpacer} />
        <Switch
          onValueChange={(newValue) => {
            handleWebViewToggle(newValue);
            console.log("Toggled webview to:", newValue);
          }}
          trackColor={{ false: Colors.midGrey, true: Colors.darkBlue }}
          thumbColor={Colors.white}
          value={selectedPlatform?.webview || false} // Ensure this reads the correct value
        />
      </View>

      {selectedPlatform?.webview ? (
        <View style={styles.headerContainer}>
          {isDeleteMode ? (
            <TouchableOpacity
              style={[styles.addIcon, styles.icons,{      backgroundColor: themeColors.addButtonPress,}]}
              onPress={onCancel}
            >
              <Ionicons name="close" color={themeColors.text} size={30} />
            </TouchableOpacity>
          ) : (
            <Text style={[styles.headerText,{      color: themeColors.text,}]}>Choose a platform</Text>
          )}
          <TouchableOpacity
            style={[styles.addIcon, styles.icons]}
            onPress={onAdd}
          >
            <Ionicons
              name={isDeleteMode ? "trash-outline" : "add-outline"}
              color={styles.icons.color}
              size={30}
            />
          </TouchableOpacity>
        </View>
      ) : null}
    </View>
  );
};

export default Header;
