import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Image, ScrollView, SafeAreaView, StatusBar } from 'react-native';
import FeatherIcon from '@expo/vector-icons/Feather';
import { useNavigation } from '@react-navigation/native';
import bannerImage from '@assets/idemlogotrans.png';
import { Stack } from 'expo-router';
import * as Application from 'expo-application';
import { infoScreenStyles } from '@/app/styles/SettingsStyles';
import { colorTheme } from '@styles/ColorTheme';

const InformationScreen = () => {
  // Variables
  const navigation = useNavigation();
  const bannerImageUri = Image.resolveAssetSource(bannerImage).uri;
  const appVersion =  Application.nativeApplicationVersion;
  const buildVersion = Application.nativeBuildVersion;

  // Styles
  const styles = infoScreenStyles();

  return (
    <SafeAreaView style={styles.container}>
      <Stack.Screen options={{ headerShown: false }} />
      <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
            <FeatherIcon name="chevron-left" size={36} color={colorTheme().border} />
          </TouchableOpacity>
          <View style={styles.headerTextContainer}>
            <Text style={styles.headerTitle}>idemMobile</Text>
            <Text style={styles.headerVersion}>Version {appVersion}_{buildVersion}</Text>
          </View>
          <View style={styles.backButton} />
        </View>
        <View style={styles.banner}>
          <Image style={styles.bannerImage} source={{ uri: bannerImageUri }} />
        </View>
        <ScrollView style={styles.textContainer}>
          <Text style={styles.TextInfo}>
            This iDEM Mobile App is a prototype text simplification system to support inclusive access and engagement in Democratic Spaces for Deliberation and Participation. There is much R&D to be done on the service, so you use it AS IS with no warranties on its reliability or accuracy. The iDEM project is funded by the European Union's Horizon Europe Programme under Grant Agreement. No. 101132431 © iDEM Consortium, 2024
            {"\n\n"}
            A User Guide for the iDEM App is available at Idem Project
          </Text>
        </ScrollView>
    </SafeAreaView>
  );
};


export default InformationScreen;
