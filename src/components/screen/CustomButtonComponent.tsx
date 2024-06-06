import React from "react";
import {
  View,
  Text,
  Image,
  StyleSheet,
  TouchableHighlight,
} from "react-native";

interface CustomButtonProps {
  iconUri: string;
  onPress: () => void;
  shadowColor?: string;
}

const CustomButtonComponent: React.FC<CustomButtonProps> = ({
  iconUri,
  onPress,
  shadowColor = "#000",
}) => {
  return (
    <TouchableHighlight
      style={styles.buttonContainer}
      onPress={onPress}
      activeOpacity={0.4}
      underlayColor="#DDDDDD"
    >
      <View style={styles.shadowContainer}>
        <View style={styles.contentContainer}>
          <Image source={{ uri: iconUri }} style={styles.iconStyle} />
        </View>
      </View>
    </TouchableHighlight>
  );
};

const styles = StyleSheet.create({
  buttonContainer: {
    alignItems: "center",
    justifyContent: "center",
    width: 60,
    height: 60,
    borderRadius: 38, // Ensures a circular shape

    // iOS shadow properties
    shadowColor: "#48cee1",
    shadowOffset: { width: 2, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,

    // Android shadow properties
    elevation: 6,
  },
  shadowContainer: {
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "transparent",
    width: "100%",
    height: "100%",
  },
  contentContainer: {
    alignItems: "center",
    justifyContent: "center",
  },
  iconStyle: {
    width: 50,
    height: 50,
  },
});

export default CustomButtonComponent;
