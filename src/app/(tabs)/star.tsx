/* React Hooks */
import React, { useRef, useEffect } from "react";

/* React Components */
import { View, Text, SafeAreaView, FlatList } from "react-native";

/* Custom Components */
import FavsCard from "@components/favsScreen/FavsCard";
import CustomButtonSheet from "@components/favsScreen/CustomBottomSheet";
import SearchBar from "@components/favsScreen/SearchBar";

/* Custom Hooks */
import { useStarFilters } from "@context/StarFiltersContextProvider";

/* Custom Types */
import { Starred } from "@customTypes/starred";
import { favsStyles } from "@styles/FavsStyles";
import { Stack } from "expo-router";
import Colors from "@styles/Colors";
import { colorTheme } from "@styles/ColorTheme";

export default function StarScreen() {
  const { filteredData, isRefreshing, handleRefresh, filterData } =
    useStarFilters();

  console.log("FROM STAR SCREEN: " + filteredData.length);

  const sheetRef = useRef(null);

  /* ----------------------------------------- Styles ----------------------------------------- */
  // Mueve la declaración de estilos dentro del componente funcional
  const styles = favsStyles();
  const themeColors = colorTheme();

  /* -------------------------------------------------------------------------------------------------- */
  useEffect(() => {
    filterData();
  }, []);

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: themeColors.background }]}>
      {/* ----------------------------------------- Search Bar ----------------------------------------- */}
      <SearchBar ref={sheetRef} />

      {/* ----------------------------------------- Favourites List ----------------------------------------- */}

      <View style={{ height: 620 }}>
        <Stack.Screen
          options={{
            title: "Favourites",
            headerStyle: { backgroundColor: themeColors.stackScreen },
            headerTitleStyle: {
              fontWeight: "bold",
              color: themeColors.text,
            },
          }}
        />
        <FlatList
          data={filteredData}
          renderItem={({ item, index }: { item: Starred; index: number }) => (
            <FavsCard fav={item} index={index} />
          )}
          keyExtractor={(item) => item.id.toString()}
          refreshing={isRefreshing}
          onRefresh={handleRefresh}
          ListEmptyComponent={
            <Text style={[styles.emptyListText, { color: themeColors.text }]}>No favourites</Text>
          } // A display message if there isn't any favourites on the list
        />
      </View>

      {/* ----------------------------------------- Bottom Sheet ----------------------------------------- */}

      <CustomButtonSheet ref={sheetRef} title="Filters" />
      {/* ----------------------------------------- Bottom Sheet End ----------------------------------------- */}
    </SafeAreaView>
  );
}
