import React from 'react';
import { View, Text, TouchableOpacity, Linking, StyleSheet, Platform } from 'react-native';
import FeatherIcon from '@expo/vector-icons/Feather';
import Colors from '@styles/Colors';
import { settingsStyles } from '@/app/styles/SettingsStyles';
import { colorTheme } from "@styles/ColorTheme";
const PlayStoreURL = 'https://play.google.com/store/apps/details?id=com.google.android.apps.translate'; // Just an example link
const AppStoreURL = 'https://apps.apple.com/us/app/google-translate/id414706506'; // Just an example link

const openStoreLink = () => {
  const storeURL = Platform.OS === 'ios' ? AppStoreURL : PlayStoreURL;
  Linking.openURL(storeURL);
}

const RateApp = () => {
  const storeText = Platform.OS === 'ios' ? 'App' : 'Play';
  const styles = settingsStyles();
  const themeColors = colorTheme();
  return (
      <TouchableOpacity
        onPress={() => {openStoreLink();}}
        style={styles.row}>
        
        <View style={[styles.rowIcon, { backgroundColor: Colors.green }]}>
          <FeatherIcon color={Colors.white} name="star" size={20} />
        </View>

        <Text style={[styles.rowLabel,{color:themeColors.text}]}>Rate in {storeText} Store</Text>

        <View style={styles.rowSpacer}/>

        <FeatherIcon
          color={Colors.lightGrey}
          name="chevron-right"
          size={20} 
        />
      </TouchableOpacity>
    );
  }

export default RateApp;