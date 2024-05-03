import React from 'react';
import { View, Text, StyleSheet, Image } from 'react-native';

const LanguageItem = ({ language }) => {
  return (
    <View style={styles.container}>
      <View style={styles.background}>
        <Image source={language.flag} style={styles.flag} />
        <Text style={styles.label}>{language.label}</Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    width: 100,
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: 5,
    marginHorizontal: 0,
  },

  background: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 10,
    borderWidth: 0.5,
    borderColor: 'black',
    backgroundColor: 'white',
    shadowColor: 'black', 
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25, 
    shadowRadius: 3.84, 
    elevation: 5, 
  },

  flag: {
    width: 40,
    height: 40,
    marginBottom: 10,
    borderRadius: 20, 
    borderWidth: 1.5,
    borderColor: 'black',
    shadowColor: 'black', 
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25, 
    shadowRadius: 3.84, 
    elevation: 5, 
  },

  label: {
    fontSize: 14,
    fontWeight: 'bold',
    color: 'black',
    textAlign: 'center',
  },
});

export default LanguageItem;
