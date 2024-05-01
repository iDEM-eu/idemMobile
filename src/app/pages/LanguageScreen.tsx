import React from 'react';
import { View, FlatList, StyleSheet, Text } from 'react-native';
import LanguageItem from '../../components/settings/languageItemComponent';
import { Stack } from 'expo-router';

const languages = [
  { id: 'en', value: 'en', label: 'English', flag: require('../../../assets/flags/en.png') },
  { id: 'es', value: 'es', label: 'Español', flag: require('../../../assets/flags/es.png') },
  { id: 'ca', value: 'ca', label: 'Catalán', flag: require('../../../assets/flags/ca.png') },
];

const LanguageScreen = () => {
  return (
    <View style={styles.container}>
      <Stack.Screen
      options={{
        title: 'Language Settings',
        headerStyle: { backgroundColor: '#fff' },
        headerTintColor: '#000',
        headerTitleStyle: {fontWeight: 'bold'},
      }}/>

      <Text style={styles.title}>Default App Language</Text>

      <FlatList
        data={languages}
        renderItem={({ item }) => <LanguageItem language={item} />}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.flatListContent}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: 
  {
    flex: 1,
    padding: 10,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'white'
  },

  title: 
  {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 10,
    marginTop: 10,
  },

  flatListContent: 
  {
    flexDirection: 'row',
    flexWrap: 'wrap', 
    justifyContent: 'center', 
  },
});

export default LanguageScreen;