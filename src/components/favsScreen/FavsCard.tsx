import { StatusBar } from 'expo-status-bar';
import React, {useMemo, useCallback, useRef, useState } from 'react';
import { StyleSheet, View, Text, TextInput, Pressable, SafeAreaView, ViewStyle, Button} from 'react-native';
import FavsContextProvider from '@context/FavsContextProvider';
import Starred from '@customTypes/starred';
import { AntDesign, Ionicons, MaterialIcons } from '@expo/vector-icons';


const FavsCard = ({ favsElement:Starred}) => {
    // Use the stateVariable in this component
  
    return (
        <View>
            <View>
                <Ionicons name="ellipse-outline" size={45} color="#424242"/>
                <Text>{favsElement.originalText}</Text>

            </View>

            <View>
                
            </View>
        </View>
    );
  };
  
  export default FavsCard;

const styles = StyleSheet.create({
    container: {
        flex: 1,
      },
});
