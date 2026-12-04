import React from "react";
import { View, Text, TextInput } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { platformScreenStyles } from "@styles/SettingsStyles";
import { colorTheme } from "@styles/ColorTheme";

type Props = {
  label: string;
  value: string;
  onChangeText: (t: string) => void;
  onBlur?: () => void;
  iconName?: string;
  placeholder?: string;
  errorMessage?: string;
  autoFocus?: boolean;
};

const CustomTextInput: React.FC<Props> = ({
  label,
  value,
  onChangeText,
  onBlur,
  iconName,
  placeholder,
  errorMessage,
  autoFocus,
}) => {
  const theme = colorTheme();
  const styles = platformScreenStyles();

  return (
    <View style={styles.field} pointerEvents="auto">
      {/* Put label on its own line */}
      <Text style={[styles.fieldLabel, { color: theme.text }]}>{label}</Text>

      {/* Important: pointerEvents, minWidth:0, flex:1 */}
      <View
        style={[
          styles.inputRow,
          { backgroundColor: theme.card, borderColor: theme.border },
        ]}
        pointerEvents="auto"
      >
        {iconName ? (
          <Ionicons
            name={iconName as any}
            size={18}
            color={theme.text}
            style={{ marginRight: 8 }}
          />
        ) : null}

        <TextInput
          value={value}
          onChangeText={onChangeText}
          onBlur={onBlur}
          placeholder={placeholder || label}
          placeholderTextColor={theme.mutedText || "#999"}
          style={[
            styles.input,
            {
              color: theme.text,
              flex: 1,
              minWidth: 0, // <- prevents clipping and allows focus area
            },
          ]}
          autoCapitalize="none"
          autoCorrect={false}
          autoFocus={autoFocus}
          // helpful debug:
          // onFocus={() => console.log('FOCUS', label)}
        />
      </View>

      {!!errorMessage && <Text style={styles.fieldError}>{errorMessage}</Text>}
    </View>
  );
};

export default CustomTextInput;
