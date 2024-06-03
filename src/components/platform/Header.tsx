import React from "react";
import { View, Text, TouchableOpacity, Switch } from "react-native";
import { Feather, Ionicons } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";
import { platformScreenStyles } from "@styles/SettingsStyles";
import { colorTheme } from "@styles/ColorTheme";
import Colors from "@styles/Colors";
import Platform from "@customTypes/platform";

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
  const navigation = useNavigation();
  const styles = platformScreenStyles();

  console.log("Header - selectedPlatform:", selectedPlatform);

  return (
    <View>
      <TouchableOpacity
        onPress={() => navigation.goBack()}
        style={styles.backButton}
      >
        <Feather name="chevron-left" size={36} color={colorTheme().border} />
      </TouchableOpacity>

      <View style={styles.row}>
        <Text style={styles.rowLabel}>Enable Web View</Text>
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
              style={[styles.addIcon, styles.icons]}
              onPress={onCancel}
            >
              <Ionicons name="close" color={styles.icons.color} size={30} />
            </TouchableOpacity>
          ) : (
            <Text style={styles.headerText}>Choose a platform</Text>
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
