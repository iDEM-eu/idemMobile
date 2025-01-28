/* React Hooks */
import React, { useRef, useEffect, useContext } from "react";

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

/* Localization */
import { I18nContext } from "@app/_layout"; // Importing the I18nContext for translations

export default function StarScreen() {
  const { i18n } = useContext(I18nContext); // Get translation function
  const { filteredData, isRefreshing, handleRefresh, filterData } = useStarFilters();
  const sheetRef = useRef(null);

  console.log("FROM STAR SCREEN: " + filteredData.length);

  /* ----------------------------------------- Styles ----------------------------------------- */
  const styles = favsStyles();
  const themeColors = colorTheme();

  /* Filter data on component mount */
  useEffect(() => {
    filterData();
  }, []);

  return (
    <SafeAreaView
      style={[styles.container, { backgroundColor: themeColors.background }]}
      accessible
      accessibilityLabel={i18n("star_screen_accessibility_label")} // Accessible label for the screen
    >
      {/* ----------------------------------------- Search Bar ----------------------------------------- */}
      <SearchBar ref={sheetRef} accessibilityLabel={i18n("search_bar_accessibility_label")} />

      {/* ----------------------------------------- Favourites List ----------------------------------------- */}

      <View style={{ height: 620 }}>
        <Stack.Screen
          options={{
            title: i18n("my_texts"), // i18nd title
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
            <FavsCard fav={item} index={index} accessibilityLabel={i18n("favourite_item_accessibility_label", { index: index + 1 })} />
          )}
          keyExtractor={(item) => item.id.toString()}
          refreshing={isRefreshing}
          onRefresh={handleRefresh}
          ListEmptyComponent={
            <Text style={[styles.emptyListText, { color: themeColors.text }]} accessibilityLabel={i18n("empty_list_accessibility_label")}>
              {i18n("no_texts")} {/* i18nd empty list message */}
            </Text>
          }
        />
      </View>

      {/* ----------------------------------------- Bottom Sheet ----------------------------------------- */}
      <CustomButtonSheet ref={sheetRef} title={i18n("filters")} />
      {/* ----------------------------------------- Bottom Sheet End ----------------------------------------- */}
    </SafeAreaView>
  );
}
