import React, { forwardRef, useEffect } from "react";
import { View, TextInput, Pressable } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import Colors from "@styles/Colors";
import { useStarFilters } from "@context/StarFiltersContextProvider";
import { useBottomSheet } from "@hooks/useBottomSheet";
import { searchBarStyles } from "@styles/FavsStyles";
import BottomSheet from "@gorhom/bottom-sheet";
import { colorTheme } from "@styles/ColorTheme";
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
  const themeColors = colorTheme();
  return (
    <View style={styles.header}>
      <View style={[styles.searchBar, { backgroundColor: themeColors.card,borderColor:themeColors.border }]}>
        {/* Search Icon */}
        <Pressable>
          <Ionicons name="search-outline" size={30} color={Colors.lightBlue} />
        </Pressable>

        {/* User Input */}
        <TextInput
          placeholder="Search"
          placeholderTextColor={Colors.grey}
          value={userInput}
          onChangeText={(text) => setUserInput(text)}
          style={[styles.input, { color: themeColors.text}]}
        />

        {/* Delete User Input */}
        <Pressable
          onPress={() => setUserInput("")}
          style={{ display: userInput !== "" ? "flex" : "none" }}
        >
          <Ionicons name="close-circle" size={25} color={Colors.lightBlue} />
        </Pressable>
      </View>

      {/* Filters Icon */}
      <Pressable onPress={handleOpenPress} style={[styles.filtersButton, { backgroundColor: Colors.lightBlue,borderColor:themeColors.border}]}>
        <Ionicons name="options-outline" size={30} color={Colors.white} />
      </Pressable>
    </View>
  );
});

export default SearchBar;
