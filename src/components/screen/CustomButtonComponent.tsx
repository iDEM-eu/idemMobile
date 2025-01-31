import React from "react";
import {
  View,
  Text,
  Image,
  StyleSheet,
  TouchableHighlight,
  AccessibilityProps,
  TouchableOpacity,
} from "react-native";

interface CustomButtonProps extends AccessibilityProps {
  iconUri: string;
  onPress: () => void;
  onLongPress?: () => void; // <-- Added this property
  shadowColor?: string;
  opacity?: number; // <-- Add this line
}

const CustomButtonComponent: React.FC<CustomButtonProps> = ({
  iconUri,
  onPress,
  onLongPress,
  shadowColor = "#000",
  accessibilityLabel, // Add this prop
  accessibilityRole = "button", // Default role for buttons
  opacity = 1.0 // <-- Default opacity to fully visible (1.0)
}) => {
  return (
    <TouchableOpacity
      style={[styles.buttonContainer]} // Apply shadowColor dynamically
      onPress={onPress}
      onLongPress={onLongPress}
      activeOpacity={0.4}
      accessibilityLabel={accessibilityLabel} // Set accessibilityLabel
      accessibilityRole={accessibilityRole} // Set accessibilityRole
    >
      <View style={styles.shadowContainer}>
        <View style={styles.contentContainer}>
          <Image source={{ uri: iconUri }} style={[styles.iconStyle, { opacity }]} />
        </View>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  buttonContainer: {
    alignItems: "center",
    justifyContent: "center",
    width: 60,
    height: 60
  },
  shadowContainer: {
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "transparent",
    width: "100%",
    height: "100%",
  },
  contentContainer: {
    alignItems: "center",
    justifyContent: "center",
  },
  iconStyle: {
    width: 50,
    height: 50,
  },
});

export default CustomButtonComponent;
