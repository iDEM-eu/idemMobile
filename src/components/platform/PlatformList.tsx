import React from "react";
import { FlatList, TouchableOpacity, Text, Image, View } from "react-native";
import { Checkbox, RadioButton } from "react-native-paper";
import { platformScreenStyles } from "@styles/SettingsStyles";
import flagCat from "@assets/flags/icon-flag-catalonia.png";
import flagMad from "@assets/flags/icon-flag-madrid.png";
import website from "@assets/flags/website.png";
import Platform from "@customTypes/platform";
import Colors from "@styles/Colors";
import { colorTheme } from "@/app/styles/ColorTheme";

interface PlatformListProps {
  platforms: Platform[];
  onSelectPlatform: (platform: Platform) => void;
  onLongPress: (id: string) => void;
  onSelectForDelete: (id: string) => void;
  selectedForDelete: string[];
  isDeleteMode: boolean;
  selectedPlatform: Platform | null; // Add selectedPlatform prop
}

const PlatformList: React.FC<PlatformListProps> = ({
  platforms,
  onSelectPlatform,
  onLongPress,
  onSelectForDelete,
  selectedForDelete,
  isDeleteMode,
  selectedPlatform, // Add selectedPlatform to destructured props
}) => {
  const styles = platformScreenStyles();
  const themeColors = colorTheme();
  const getFlag = (label: string) => {
    switch (label) {
      case "Decide Madrid":
        return flagMad;
      case "Decidim Barcelona":
        return flagCat;
      default:
        return website;
    }
  };

  const renderItem = ({ item }: { item: Platform }) => (
    <View style={styles.flatListContainer}>
      <TouchableOpacity
        style={styles.radioButton}
        onPress={() =>
          isDeleteMode ? onSelectForDelete(item.id) : onSelectPlatform(item)
        }
        onLongPress={() => onLongPress(item.id)}
      >
        {isDeleteMode ? (
          <Checkbox
            status={
              selectedForDelete.includes(item.id) ? "checked" : "unchecked"
            }
            onPress={() => onSelectForDelete(item.id)}
            color={Colors.lightBlue}
            uncheckedColor={themeColors.text}
          />
        ) : (
          <RadioButton
            value={item.id}
            status={
              selectedPlatform && selectedPlatform.id === item.id
                ? "checked"
                : "unchecked"
            } // Check if the platform is selected
            onPress={() => onSelectPlatform(item)}
            color={Colors.lightBlue}
            uncheckedColor={themeColors.text}
          />
        )}
        <Text style={[styles.radioLabel,{      color: themeColors.text,}]}>{item.label}</Text>
        <Image source={getFlag(item.label)} style={styles.flag} />
      </TouchableOpacity>
    </View>
  );

  return (
    <FlatList
      data={platforms}
      renderItem={renderItem}
      keyExtractor={(item) => item.id}
      ListEmptyComponent={
        <Text style={[styles.emptyArrayText,{   color: themeColors.text,}, styles.flatListContainer,{      backgroundColor: themeColors.card,}]}>
          No platforms available
        </Text>
      }
    />
  );
};

export default PlatformList;
