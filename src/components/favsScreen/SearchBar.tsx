import React, { forwardRef, useEffect } from 'react';
import { View, TextInput, Pressable } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Colors from '@styles/Colors';
import { useStarFilters } from '@hooks/useStarFilters';
import { useBottomSheet } from '@hooks/useBottomSheet';
import { searchBarStyles } from '@styles/FavsStyles';
import BottomSheet from '@gorhom/bottom-sheet';

interface SearchBarProps {
  //filteredData: Starred,
  //userInput: string,
}

export type Ref = BottomSheet;

const SearchBar = forwardRef<Ref, SearchBarProps>((props, ref) => {
  /* ----------------------------------------- Star Screen Filters ----------------------------------------- */
  const { userInput, setUserInput, filterData } = useStarFilters();

  // Filtrar los datos cuando el usuario escribe en la barra de búsqueda
  // useEffect(() => {
  //   filterData();
  // }, [userInput]);

  /* ----------------------------------------- Bottom Sheet ----------------------------------------- */
  const { handleOpenPress } = useBottomSheet(ref);

  /* -------------------------------------------------------------------------------------------------- */
  const styles = searchBarStyles();

  return (
    <View style={styles.header}>
      <View style={styles.searchBar}>
        {/* Icono de búsqueda */}
        <Pressable>
          <Ionicons name="search-outline" size={30} color={Colors.lightBlue} />
        </Pressable>
        {/* Entrada de texto */}
        <TextInput
          placeholder='Search'
          placeholderTextColor={Colors.grey}
          value={userInput}
          onChangeText={(text) => setUserInput(text)}
          style={styles.input}
        />
        {/* Filtros */}
        <Pressable
          onPress={() => setUserInput('')}
          style={{ display: userInput !== '' ? 'flex' : 'none' }}
        >
          <Ionicons name="close-circle" size={25} color={Colors.lightBlue} />
        </Pressable>
      </View>
      {/* Icono de filtros */}
      <Pressable
        onPress={handleOpenPress}
        style={styles.filtersButton}
      >
        <Ionicons name="options-outline" size={30} color={Colors.white} />
      </Pressable>
    </View>
  );
});

export default SearchBar;
