import { StatusBar } from 'expo-status-bar';
import React, {useMemo, useCallback, useRef, useState } from 'react';
import { StyleSheet, View, Text, TextInput, Pressable, SafeAreaView} from 'react-native';
import FavsContextProvider from '@context/FavsContextProvider';
import { AntDesign, Ionicons, MaterialIcons } from '@expo/vector-icons';
import BottomSheet, { BottomSheetView, BottomSheetModal, BottomSheetModalProvider } from "@gorhom/bottom-sheet";
export default function StarScreen() {
	const snapPoints = useMemo(() => ['25%', '50%', '70%'], []);
  
    return (
        <View style={styles.container}>
          <View style={styles.searchBar}>

          <Pressable>
            <Ionicons name="search-outline" size={35} color="#48cee1"/>
          </Pressable>

          <TextInput placeholder='Search...' style={styles.input}/>
          
          <Pressable>
            <Ionicons name="options-outline" size={35} color="#48cee1"/>
          </Pressable>
          </View>

          <BottomSheet snapPoints={snapPoints}>
            <View>
              <Text>Hello</Text>
            </View>
          </BottomSheet>
        </View>
      );

}
const styles = StyleSheet.create({
  container: {
		flex: 1,
	},

  //Container for the Search Bar
    searchBar: {
      /* --------- Direction --------- */
      flexDirection: 'row',
      alignItems: 'center',
      
      /* --------- Styling  --------- */
      //Colors
      backgroundColor: '#fff',

      //Border
      borderRadius: 50,
      borderWidth: 0.5,
      borderColor: '#424242',

      //Padding
      paddingVertical: 8,
      paddingHorizontal: 12,

      //Margin
      margin: 10,
    },

    input: {
      /* --------- Direction --------- */
        flex: 1,

        //Padding
        paddingTop: 10,
        paddingRight: 10,
        paddingBottom: 10,
        paddingLeft: 10,
        color: '#424242',
    },
  
  });