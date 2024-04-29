import React from 'react';
import { View, Text, Image, StyleSheet, TouchableHighlight } from 'react-native';
import { Shadow } from 'react-native-shadow-2'; 

interface CustomButtonProps {
  iconUri: string;
  title: string;
  onPress: () => void;
  shadowColor?: string;
}

const CustomButtonComponent: React.FC<CustomButtonProps> = ({
  iconUri,
  title,
  onPress,
  shadowColor = '#000',
}) => {
  return (
    <TouchableHighlight style={styles.buttonContainer} onPress={onPress} activeOpacity={0.4}
    underlayColor="#DDDDDD">
      <Shadow startColor='#48CEE130' style={styles.shadowContainer}>
        <View style={styles.contentContainer}>
          <Image source={{ uri: iconUri }} style={styles.iconStyle} />
          <Text style={[styles.buttonText, {color: shadowColor}]}>{title}</Text>
        </View>
      </Shadow>
    </TouchableHighlight>
  );
};

const styles = StyleSheet.create({
  buttonContainer: {
    alignItems: 'center',
    backgroundColor: 'transparent',
    paddingVertical: 10
  },
  shadowContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 10, // Adjust padding as needed
  },
  contentContainer: {
    alignItems: 'center', // Ensures horizontal alignment
    justifyContent: 'center', // Ensures vertical alignment
  },
  iconStyle: {
    width: 50,
    height: 50,
    marginBottom: 5, // Space between icon and text
  },
  buttonText: {
    color: '#fff',
    fontSize: 18,
    fontFamily: 'InterSemi',
    textAlign: 'center',
  },
});

export default CustomButtonComponent;
