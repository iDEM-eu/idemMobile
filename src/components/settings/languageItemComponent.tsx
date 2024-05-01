import React from 'react';
import { View, Text, StyleSheet, Image } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';

const LanguageItem = ({ language }) => {
  return (
    <View style={styles.container}>
      <LinearGradient
        colors={['rgba(63,94,251,1)', 'rgba(252,70,107,1)']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
        style={styles.background}
      >

        <Image source={language.flag} style={styles.flag}/>
        <Text style={styles.label}>{language.label}</Text>
      </LinearGradient>
    </View>
  );
};

const styles = StyleSheet.create({
  container: 
  {
    width: '90%',
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: 5,
    marginRight: 40,
    paddingLeft: 5,
  },

  background: 
  {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 10,
    width: '100%',
    borderRadius: 15,
    borderColor: 'black',
    borderWidth: 1,
  },

  flag: 
  {
    width: 40,
    height: 40,
    marginBottom: 5,
  },

  label: 
  {
    fontSize: 14,
    fontWeight: 'bold',
    color: 'white',
  },
});

export default LanguageItem;