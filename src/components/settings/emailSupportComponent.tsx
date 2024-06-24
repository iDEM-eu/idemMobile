import React, { useContext } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  Linking,
  StyleSheet,
  Platform,
} from "react-native";
import FeatherIcon from "@expo/vector-icons/Feather";
import Colors from "@styles/Colors";
import { settingsStyles } from "@/app/styles/SettingsStyles";
import { colorTheme } from "@styles/ColorTheme";
const idemSupport = "contact@idemSupport.ie"; // Example email direction
const idemBugReport = "contact@idemBugReport.ie"; // Example email direction

const EmailSupport = ({
  isBugReport,
  iconName,
  iconColor,
  backgroundColor,
}: any) => {
  const styles = settingsStyles();
  const themeColors = colorTheme();
  const handlePress = () => {
    const email = isBugReport ? idemBugReport : idemSupport;
    Linking.openURL(`mailto:${email}`);
  };

  return (
    <TouchableOpacity onPress={handlePress} style={styles.row}>
      <View style={[styles.rowIcon, { backgroundColor: backgroundColor }]}>
        <FeatherIcon color={iconColor} name={iconName} size={20} />
      </View>

      <Text style={[styles.rowLabel,{color:themeColors.text}]}>
        {isBugReport ? "Report Issue" : "Contact Us"}
      </Text>

      <View style={styles.rowSpacer} />

      <FeatherIcon color={Colors.grey} name="chevron-right" size={20} />
    </TouchableOpacity>
  );
};

export default EmailSupport;
