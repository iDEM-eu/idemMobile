import React, { useContext } from "react";
import { View, Text, TouchableOpacity } from "react-native";
import { Feather } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";
import { platformScreenStyles } from "@styles/SettingsStyles";
import { colorTheme } from "@styles/ColorTheme";
import { I18nContext } from "@app/_layout";

interface HeaderProps {
  onCancel: () => void;
  isDeleteMode: boolean;
}

const Header: React.FC<HeaderProps> = ({ onCancel, isDeleteMode }) => {
  const { i18n } = useContext(I18nContext);
  const navigation = useNavigation();
  const styles = platformScreenStyles();
  const themeColors = colorTheme();

  return (
    <View>
      <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
        <Feather name="chevron-left" size={36} color={themeColors.border} />
      </TouchableOpacity>

      <View style={styles.headerContainer}>
        {isDeleteMode ? (
          <TouchableOpacity
            style={[styles.addIcon, styles.icons, { backgroundColor: themeColors.addButtonPress }]}
            onPress={onCancel}
            accessibilityLabel={i18n("cancel")}
          >
            {/* visually this remains a “cancel” square; you can swap to a text button if you prefer */}
            <Text style={styles.cancelText}>{i18n("cancel")}</Text>
          </TouchableOpacity>
        ) : (
          <Text style={[styles.headerText, { color: themeColors.text }]}>
            {i18n("choose_website_to_participate")}
          </Text>
        )}
        {/* No trailing "+" here anymore */}
      </View>
    </View>
  );
};

export default Header;
