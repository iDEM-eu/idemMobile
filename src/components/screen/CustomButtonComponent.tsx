import React from "react";
import {
  View,
  Text,
  Image,
  StyleSheet,
  TouchableOpacity,
  AccessibilityProps,
} from "react-native";

interface CustomButtonProps extends AccessibilityProps {
  iconUri: string;
  onPress: () => void;
  onLongPress?: () => void;
  shadowColor?: string;
  opacity?: number;
  disabled?: boolean; // ✅ Allow disabling
}

const CustomButtonComponent: React.FC<CustomButtonProps> = ({
  iconUri,
  onPress,
  onLongPress,
  shadowColor = "#000",
  accessibilityLabel,
  accessibilityRole = "button",
  opacity = 1.0,
  disabled = false, // ✅ Default is false (button is enabled)
}) => {
  return (
    <TouchableOpacity
      style={[styles.buttonContainer, disabled && styles.disabledButton]} // ✅ Apply disabled style
      onPress={disabled ? undefined : onPress} // ✅ Ignore press when disabled
      onLongPress={disabled ? undefined : onLongPress} // ✅ Ignore long press when disabled
      activeOpacity={disabled ? 1.0 : 0.4} // ✅ Disable touch feedback if disabled
      accessibilityLabel={accessibilityLabel}
      accessibilityRole={accessibilityRole}
      accessibilityState={{ disabled }} // ✅ Announce disabled state for screen readers
    >
      <View style={styles.shadowContainer}>
        <View style={styles.contentContainer}>
          <Image source={{ uri: iconUri }} style={[styles.iconStyle, { opacity: disabled ? 0.5 : opacity }]} />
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
    height: 60,
  },
  disabledButton: {
    opacity: 0.5, // ✅ Reduce opacity to indicate it's disabled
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
