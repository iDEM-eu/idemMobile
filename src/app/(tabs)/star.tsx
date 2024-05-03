/* React Hooks */
import React, {useMemo, useCallback, useRef, useState, useEffect} from 'react';

/* React Components */
import { StyleSheet, View, Text, TextInput, Pressable, SafeAreaView, FlatList, Image, TouchableOpacity, Animated, Dimensions} from 'react-native';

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

/* Custom Types */
import { Starred } from '@/customTypes/starred';


export default function StarScreen() {

  const {filteredData, filterData, setFilteredData, userInput, isRefreshing, handleRefresh, refreshFavsScreen, pressedButtons, hasSelectedDate} = useStarFilters();

  //const memoizedHandleClick = useCallback(handleClick, [count]);
  // useEffect(() => {
  //   filterData();
  // }, [userInput, pressedButtons, hasSelectedDate]);
  
  console.log('FROM STAR SREEN: '+filteredData.length);

  const sheetRef = useRef(null);

  /* -------------------------------------------------------------------------------------------------- */

  
    return (
        <FavsContextProvider>
          <StarFiltersContextProvider>
          <SafeAreaView style={styles.container}>
            {  /* ----------------------------------------- Search Bar ----------------------------------------- */ }
            <SearchBar ref={sheetRef} />

            {  /* ----------------------------------------- Favourites List ----------------------------------------- */ }

            <View style={{ height: 620 }}>
              <FlatList
                data={filteredData}
                renderItem={({ item, index }: { item: Starred, index: number }) => (
                  <FavsCard fav={item} index={index}/>
                )}
                keyExtractor={(item) => item.id.toString()}
                // refreshing={isRefreshing}
                // onRefresh={handleRefresh}
                ListEmptyComponent={<Text style={styles.emptyListText}>No favourites</Text>} // A display message if there isn't any favourites on the list
              />
            </View>
            

            {  /* ----------------------------------------- Bottom Sheet ----------------------------------------- */}

            <CustomButtonSheet ref={sheetRef} title='Filters'/>
            {  /* ----------------------------------------- Bottom Sheet End ----------------------------------------- */ }

          </SafeAreaView>
          </StarFiltersContextProvider>
        </FavsContextProvider>
      );

}

/* ----------------------------------------- Styles ----------------------------------------- */
const styles = StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: '#d8e0e5',
    },

    emptyListText: {
      fontSize: 20,
      fontWeight: '700',
      textAlign: 'center',
      marginTop: 20,
      marginBottom: 20,
    }
  
  });

