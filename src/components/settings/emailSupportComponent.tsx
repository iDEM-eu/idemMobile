import React from 'react';
import { View, Text, TouchableOpacity, Linking, StyleSheet, Platform } from 'react-native';
import FeatherIcon from '@expo/vector-icons/Feather';

const idemSupport = 'contact@idemSupport.ie'; // Example email direction
const idemBugReport = 'contact@idemBugReport.ie'; // Example email direction

const EmailSupport = ({ isBugReport, iconName, iconColor, backgroundColor }) => {
  const handlePress = () => {
    const email = isBugReport ? idemBugReport : idemSupport;
    Linking.openURL(`mailto:${email}`);
  };

  return (
    <TouchableOpacity
      onPress={handlePress}
      style={styles.row}>

      <View style={[styles.rowIcon, { backgroundColor: backgroundColor }]}>
        <FeatherIcon color={iconColor} name={iconName} size={20} />
      </View>

      <Text style={styles.rowLabel}>{isBugReport ? 'Report Bug' : 'Contact Us'}</Text>

      <View style={styles.rowSpacer} />

      <FeatherIcon
        color="#C6C6C6"
        name="chevron-right"
        size={20}
      />
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
    /* Row */
    row: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'flex-start',
      height: 50,
      backgroundColor: '#f2f2f2',
      borderRadius: 8,
      marginBottom: 12,
      paddingLeft: 12,
      paddingRight: 12,
    },
    rowIcon: {
      width: 32,
      height: 32,
      borderRadius: 9999,
      marginRight: 12,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
    },
    rowLabel: {
      fontSize: 17,
      fontWeight: '400',
      color: '#0c0c0c',
    },
    rowSpacer: {
      flexGrow: 1,
      flexShrink: 1,
      flexBasis: 0,
    },
  });

export default EmailSupport;