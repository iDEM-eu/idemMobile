import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Image, ScrollView } from 'react-native';
import FeatherIcon from '@expo/vector-icons/Feather';
import { useNavigation } from '@react-navigation/native';
import bannerImage from '@assets/idemlogotrans.png';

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
    <View style={styles.container}>
      {navigation.setOptions({
        headerTitle: () => <CustomHeaderTitle />,
        headerStyle: { backgroundColor: '#d8e0e5', borderBottomWidth: 0 },
        headerTintColor: '#000',
        headerLeft: () => (
          <TouchableOpacity onPress={() => navigation.goBack()}>
            <FeatherIcon color="#000" name="chevron-left" size={36} />
          </TouchableOpacity>
        ),
      })}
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
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#d8e0e5',
  },
  banner: {
    width: '100%',
    alignItems: 'center',
    marginTop: 10,  // Reduce margin top if needed
    marginBottom: 10, // Reduce space between the image and text
  },
  bannerImage: {
    width: '90%',
    aspectRatio: 1,
    borderRadius: 10,
    resizeMode: 'contain',
  },
  textContainer: {
    paddingHorizontal: 20,  // Add left and right margin
  },
  TextInfo: {
    fontFamily: 'InterSemi',
    fontSize: 13, // Increase font size
    textAlign: 'justify', // Justify text
    lineHeight: 30, // Adjust line height to improve readability
  }
});

export default InformationScreen;
