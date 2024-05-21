/* React Hooks */
import React, { useMemo, useCallback, useRef, useState, useEffect, useContext } from 'react';

/* React Components */
import { StyleSheet, View, Text, TextInput, Pressable, SafeAreaView, FlatList, Image, TouchableOpacity, Animated, Dimensions } from 'react-native';

/* Icons */
import { AntDesign, Ionicons, MaterialIcons } from '@expo/vector-icons';

/* Custom Components */
import FavsCard from '@/components/favsScreen/FavsCard';
import CustomButtonSheet from '@/components/favsScreen/CustomBottomSheet';
import SearchBar from '@/components/favsScreen/SearchBar';

/* Custom Hooks */
import StarFiltersContextProvider, { useStarFilters } from "@hooks/useStarFilters";

/* Contexts */
import FavsContextProvider from '@context/FavsContextProvider';
import { useThemeContext } from '@context/ThemeContextProvider';

/* Custom Types */
import { Starred } from '@/customTypes/starred';
import { favsStyles } from '@styles/FavsStyles';
import { Stack } from 'expo-router';
import { colorTheme } from '../styles/ColorTheme';

export default function StarScreen() {

  const { filteredData, filterData, setFilteredData, userInput, isRefreshing, handleRefresh, refreshFavsScreen, pressedButtons, hasSelectedDate } = useStarFilters();

  console.log('FROM STAR SCREEN: ' + filteredData.length);

  const sheetRef = useRef(null);

  /* ----------------------------------------- Styles ----------------------------------------- */
  // Mueve la declaración de estilos dentro del componente funcional
  const styles = favsStyles();

  /* -------------------------------------------------------------------------------------------------- */


  return (
    <FavsContextProvider>
      <StarFiltersContextProvider>
        <SafeAreaView style={styles.container}>
          { /* ----------------------------------------- Search Bar ----------------------------------------- */ }
          <SearchBar ref={sheetRef} />

          { /* ----------------------------------------- Favourites List ----------------------------------------- */ }

          <View style={{ height: 620 }}>
              <Stack.Screen
                options={{
                  title: 'Favourites',
                  headerStyle: { backgroundColor: colorTheme().stackScreen},
                  headerTitleStyle: {
                    fontWeight: 'bold',
                    color: colorTheme().text,
                  },
                }}
              />
            <FlatList
              data={filteredData}
              renderItem={({ item, index }: { item: Starred, index: number }) => (
                <FavsCard fav={item} index={index} />
              )}
              keyExtractor={(item) => item.id.toString()}
              // refreshing={isRefreshing}
              // onRefresh={handleRefresh}
              ListEmptyComponent={<Text style={styles.emptyListText}>No favourites</Text>} // A display message if there isn't any favourites on the list
            />
          </View>


          { /* ----------------------------------------- Bottom Sheet ----------------------------------------- */}

          <CustomButtonSheet ref={sheetRef} title='Filters' />
          { /* ----------------------------------------- Bottom Sheet End ----------------------------------------- */ }

        </SafeAreaView>
      </StarFiltersContextProvider>
    </FavsContextProvider>
  );

}
