import React from 'react';
import { View, Text, TouchableOpacity, Image, StyleSheet, Platform, TouchableHighlight } from 'react-native';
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
    <TouchableHighlight style={styles.buttonContainer} onPress={onPress}   activeOpacity={0.4}
    underlayColor="#DDDDDD">
      <View >
      <Shadow startColor='#48CEE130' > 
        <Image source={{ uri: iconUri }} style={styles.iconStyle} />
        <Text style={[styles.buttonText,{color:shadowColor}]}>{title}</Text>
        </Shadow>

      </View>

    </TouchableHighlight>
  );
};
const styles = StyleSheet.create({
  buttonContainer: {
    alignItems: 'center',
    backgroundColor: 'transparent',
    paddingVertical: 10
  },
  iconStyle: {
    width: 70,
    height: 70,
  },
  buttonText: {
    color: '#fff', // Text color contrast with button background
    fontSize: 18, // Ensure text is readable and fits within the button
    fontFamily: 'InterSemi',
    textAlign: 'center', // Center the text horizontally
    paddingLeft: 5, // Padding on the left
    paddingRight: 5, // Padding on the right
  },
});

export default CustomButtonComponent;
