import React from 'react';
import { View, Text, TouchableOpacity, Linking, StyleSheet, Platform } from 'react-native';
import FeatherIcon from '@expo/vector-icons/Feather';

const PlayStoreURL = 'https://play.google.com/store/apps/details?id=com.google.android.apps.translate'; // Just an example link
const AppStoreURL = 'https://apps.apple.com/us/app/google-translate/id414706506'; // Just an example link

const openStoreLink = () => {
  const storeURL = Platform.OS === 'ios' ? AppStoreURL : PlayStoreURL;
  Linking.openURL(storeURL);
}

const RateApp = () => {
  const storeText = Platform.OS === 'ios' ? 'App' : 'Play';
  return (
      <TouchableOpacity
        onPress={() => {openStoreLink();}}
        style={styles.row}>
        
        <View style={[styles.rowIcon, { backgroundColor: '#32c759' }]}>
          <FeatherIcon color="#fff" name="star" size={20} />
        </View>

        <Text style={styles.rowLabel}>Rate in {storeText} Store</Text>

        <View style={styles.rowSpacer}/>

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

export default RateApp;