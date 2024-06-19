import React, { useState, useEffect, useRef } from "react";
import {
  View,
  TextInput,
  Animated,
  StyleSheet,
  TextInputProps,
  TextStyle,
  ViewStyle,
  TouchableWithoutFeedback,
  Text,
} from "react-native";
import Colors from "@styles/Colors";
import { colorTheme } from "@styles/ColorTheme";
import { Ionicons } from "@expo/vector-icons";
import { customTextInputStyles } from "@styles/SettingsStyles";

// Properties regarding the Custom Text Input
interface CustomTextInputProps extends TextInputProps {
  label: string;
  value: string;
  onChangeText: (text: string) => void;
  containerStyle?: ViewStyle;
  inputStyle?: TextStyle;
  iconName: keyof typeof Ionicons.glyphMap;
  errorMessage?: string;
}

// Custom Text Input for the FORM in the MODAL
const CustomTextInput: React.FC<CustomTextInputProps> = ({
  label,
  value,
  onFocus,
  onBlur,
  containerStyle,
  inputStyle,
  iconName,
  errorMessage,
  ...rest
}) => {
  // VARIABLES
  const [isFocused, setIsFocused] = useState(false);
  const animatedIsFocused = useRef(new Animated.Value(value ? 1 : 0)).current;
  const iconOpacity = useRef(new Animated.Value(value ? 1 : 0)).current;
  const textInputRef = useRef<TextInput>(null);
  const themeColors = colorTheme();
  /* ------------------------------ ANIMATIONS ------------------------------ */
  // Animation for FOCUS
  useEffect(() => {
    Animated.timing(animatedIsFocused, {
      toValue: isFocused || value ? 1 : 0,
      duration: 200,
      useNativeDriver: false,
    }).start();
  }, [isFocused, value]);

  // Animation for ICON OPACITY
  useEffect(() => {
    Animated.timing(iconOpacity, {
      toValue: isFocused || value ? 1 : 0,
      duration: 200,
      useNativeDriver: true,
    }).start();
  }, [isFocused, value]);

  // Handler FOCUSING
  const handleFocus = (e: any) => {
    setIsFocused(true);
    if (onFocus) {
      onFocus(e);
    }
  };

  // Handler BLURING
  const handleBlur = (e: any) => {
    setIsFocused(false);
    if (onBlur) {
      onBlur(e);
    }
  };

  // Handler CONTAINER
  const handleContainerPress = () => {
    if (textInputRef.current) {
      textInputRef.current.focus();
    }
  };

  // Styling Animation for LABEL
  const labelStyle = {
    position: "absolute" as "absolute",
    padding: 2,
    textAlign: "center" as "center",

    top: animatedIsFocused.interpolate({
      inputRange: [0, 1],
      outputRange: [18, -25],
    }),

    left: animatedIsFocused.interpolate({
      inputRange: [0, 1],
      outputRange: [12, 5],
    }),

    fontSize: animatedIsFocused.interpolate({
      inputRange: [0, 1],
      outputRange: [16, 12],
    }),

    color: animatedIsFocused.interpolate({
      inputRange: [0, 1],
      outputRange: [
        themeColors.text,
        errorMessage ? Colors.red : Colors.lightBlue,
      ],
    }),
  };

  // Styling Animation for Border for the CONTAINER
  const containerStyleWithBorder = {
    borderColor: animatedIsFocused.interpolate({
      inputRange: [0, 1],
      outputRange: [
        themeColors.border,
        errorMessage ? Colors.red : Colors.lightBlue,
      ],
    }),

    borderWidth: animatedIsFocused.interpolate({
      inputRange: [0, 1],
      outputRange: [1, 2],
    }),
  };

  const styles = customTextInputStyles();

  return (
    <View style={[styles.container, containerStyle]}>
      <TouchableWithoutFeedback onPress={handleContainerPress}>
        <Animated.View
          style={[styles.animatedContainer,{      backgroundColor: themeColors.textInput,}, containerStyleWithBorder]}
        >
          <Animated.View style={{ opacity: iconOpacity }}>
            {/* Icons regarding the Label */}
            <Ionicons
              name={iconName}
              size={20}
              color={errorMessage ? Colors.red : Colors.lightBlue}
              style={styles.icon}
            />
          </Animated.View>

          {/* Label for the Text Input */}
          <Animated.Text style={labelStyle}>{label}</Animated.Text>

          {/* Text Input */}
          <TextInput
            {...rest}
            ref={textInputRef}
            style={[styles.textInput, inputStyle, {borderColor: themeColors.border,
              backgroundColor: themeColors.textInput,
              color: themeColors.text}]}
            onFocus={handleFocus}
            onBlur={(e) => {
              handleBlur(e);
            }}
            value={value}
            onChangeText={rest.onChangeText}
          />
        </Animated.View>
      </TouchableWithoutFeedback>

      {/* Error Message if YUP detects an invalid input */}
      {errorMessage ? <Text style={[styles.errorText,{color: Colors.red}]}>{errorMessage}</Text> : ""}
    </View>
  );
};

export default CustomTextInput;
