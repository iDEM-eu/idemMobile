import React from "react";
import {
  TouchableOpacity,
  Text,
  StyleSheet,
  ViewStyle,
  TextStyle,
  AccessibilityProps,
} from "react-native";

interface SimplifyTextButtonProps extends AccessibilityProps {
  label: string;
  onPress: () => void;
  disabled?: boolean;
  style?: ViewStyle;
  textStyle?: TextStyle;
}

const SimplifyTextButton: React.FC<SimplifyTextButtonProps> = ({
  label,
  onPress,
  disabled = false,
  style,
  textStyle,
  accessibilityLabel,
  accessibilityRole = "button",
}) => {
  return (
    <TouchableOpacity
      style={[styles.button, disabled && styles.disabledButton, style]}
      onPress={disabled ? undefined : onPress}
      activeOpacity={disabled ? 1 : 0.75}
      accessibilityLabel={accessibilityLabel || label}
      accessibilityRole={accessibilityRole}
      accessibilityState={{ disabled }}
    >
      <Text style={[styles.label, textStyle]} numberOfLines={1}>
        {label}
      </Text>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  button: {
    minWidth: 150,
    paddingHorizontal: 18,
    paddingVertical: 11,
    borderRadius: 22,
    backgroundColor: "#48cee1",
    alignItems: "center",
    justifyContent: "center",
  },
  disabledButton: {
    opacity: 0.55,
  },
  label: {
    color: "#ffffff",
    fontSize: 16,
    fontFamily: "InterSemi",
  },
});

export default SimplifyTextButton;
