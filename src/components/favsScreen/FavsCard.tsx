import { StatusBar } from 'expo-status-bar';
import React, {useMemo, useCallback, useRef, useState } from 'react';
import { StyleSheet, View, Text, TextInput, Pressable, SafeAreaView, ViewStyle, Button} from 'react-native';
import FavsContextProvider from '@context/FavsContextProvider';
import { AntDesign, Ionicons, MaterialIcons } from '@expo/vector-icons';


const FavouritesCard = ({ favouritesCardText:any}) => {
    // Use the stateVariable in this component
  
    return (
        <View>
            <View>
                <Ionicons name="ellipse-outline" size={45} color="#424242"/>
                <Text>{favouritesCardText}</Text>

            </View>

            <View>
                
            </View>
        </View>
    );
  };
  
  export default FavouritesCard;

const styles = StyleSheet.create({
    container: {
        flex: 1,
      },
});
