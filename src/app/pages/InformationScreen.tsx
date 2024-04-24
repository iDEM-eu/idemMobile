import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Image, ScrollView, SafeAreaView, StatusBar } from 'react-native';
import FeatherIcon from '@expo/vector-icons/Feather';
import { useNavigation } from '@react-navigation/native';
import bannerImage from '@assets/idemlogotrans.png';
import { Stack } from 'expo-router';

const CustomHeaderTitle = () => {
  return (
    <View style={{ alignItems: 'center' }}>
      <Text style={{ fontWeight: 'bold', fontSize: 18 }}>idemMobile</Text>
      <Text style={{ fontSize: 12 }}>Version 1.0.0</Text>
    </View>
  );
};

const InformationScreen = () => {
  const navigation = useNavigation();
  const bannerImageUri = Image.resolveAssetSource(bannerImage).uri;

  return (
    <SafeAreaView style={styles.container}>
    <Stack.Screen options={{ headerShown: false }} />
    <StatusBar style="dark" />
    <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <FeatherIcon name="chevron-left" size={25} color="#000" />
        </TouchableOpacity>
        <View style={styles.headerTextContainer}>
          <Text style={styles.headerTitle}>idemMobile</Text>
          <Text style={styles.headerVersion}>Version 1.0.0</Text>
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

const styles = StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: '#d8e0e5',
    },
    header: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: 10,
      paddingTop: 10,
      justifyContent: 'space-between', // Ensures space distribution between elements
    },
    backButton: {
      width: 36, // Define width similar to the icon size for symmetry
    },
    headerTextContainer: {
      flex: 1,
      alignItems: 'center',
    },
    headerTitle: {
      fontWeight: 'bold',
      fontSize: 18,
    },
    headerVersion: {
      fontSize: 12,
    },
    banner: {
      width: '100%',
      alignItems: 'center',
      marginTop: 10,
      marginBottom: 10,
    },
    bannerImage: {
      width: '90%',
      aspectRatio: 1,
      borderRadius: 10,
      resizeMode: 'contain',
    },
    textContainer: {
      paddingHorizontal: 20,
    },
    TextInfo: {
      fontFamily: 'InterSemi',
      fontSize: 13,
      textAlign: 'justify',
      lineHeight: 30,
    }
  });
  

export default InformationScreen;
