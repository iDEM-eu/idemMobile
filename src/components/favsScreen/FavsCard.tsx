import React from "react";
import { View, Text, Pressable, Image } from "react-native";
import { Starred } from "@customTypes/starred";

import { Ionicons } from "@expo/vector-icons";
import { useNavigation } from "expo-router";
import { useStarFilters } from "@context/StarFiltersContextProvider";

/* Images */
import a1Image from "@iconLang/a1.png";
import a2Image from "@iconLang/a2.png";
import b1Image from "@iconLang/b1.png";
import ogImage from "@iconLang/origin.png";
import arrowImage from "@assets/images/arrow.png";
import { Swipeable } from "react-native-gesture-handler";

import Divider from "@components/favsScreen/Divider";
import Colors from "@styles/Colors";
import { favsCardStyles, swipeableStyles } from "@styles/FavsStyles";
import { colorTheme } from "@styles/ColorTheme";
import AsyncStorage from "@react-native-async-storage/async-storage";
interface FavsCardProps {
  fav: Starred;
  index: number;
}

const FavsCard = ({ fav, index }: FavsCardProps) => {
  /* ----------------------------------------- Styles ----------------------------------------- */

  const styleFavs = favsCardStyles();
  const styleSwipeable = swipeableStyles();
  const themeColors = colorTheme();
  /* ----------------------------------------- Star Filters Functions ----------------------------------------- */

  const { filteredData, onDeleteHandler, formattedDate, filterData } =
    useStarFilters();

  /* ----------------------------------------- Gesture Handler Delete Function ----------------------------------------- */
  const renderRightView = (id: string) => {
    return (
      <Pressable
        onPress={() => onDeleteHandler(id)}
        style={[styleSwipeable.rightView,{ backgroundColor: Colors.red}]}
      >
        <Ionicons name="trash-outline" size={30} color={Colors.white} />
      </Pressable>
    );
  };

  /* ----------------------------------------- Navigation to Full Screen ----------------------------------------- */

  const navigation = useNavigation<any>();

  const handlePressNav = async(item: Starred) => {
    await AsyncStorage.setItem("simplifyObject", JSON.stringify(item));
    navigation.navigate("pages/FullScreen");
  };

  return (
    <View style={styleFavs.favsContainer}>
      {(index === 0 ||
        formattedDate(new Date(fav.date)) !==
          formattedDate(new Date(filteredData[index - 1].date))) && (
        <Text  style={[styleFavs.dateStyle, { color:themeColors.text }]}>
          {formattedDate(new Date(fav.date))}
        </Text>
      )}

      <View style={[{ backgroundColor: Colors.red }, { borderRadius: 20 }]}>
        <Swipeable
          renderRightActions={() => renderRightView(fav.id)}
          overshootRight={false}
          friction={1}
          leftThreshold={30}
        >
          {/* ----------------------------------------- Favourites Card ----------------------------------------- */}
          <Pressable
           style={[styleFavs.favsCard, { backgroundColor:themeColors.card,borderColor:themeColors.border }]}
            onLongPress={() => {
              console.log("Long Press");
            }}
            onPress={() => {
              handlePressNav(fav);
            }}
            key={fav.id.toString()}
          >
            {/* ----------------------------------------- Original Text ----------------------------------------- */}
            <View style={styleFavs.ogText}>
              <Image source={ogImage} style={{ width: 20, height: 20 }} />
              <Text
                numberOfLines={3}
                ellipsizeMode="tail"
                style={[styleFavs.favsText, { fontWeight: "600",      color: themeColors.text, }]}
              >
                {fav.originalText.text}
              </Text>
            </View>

            <Divider />

            {/* ----------------------------------------- Simplified Text ----------------------------------------- */}

            {["easyRead", "easyLanguage", "simpleLanguage"]
              .filter((key) => fav[key as keyof Starred]?.text)
              .map((key) => (
                <View  style={[styleFavs.ogText]}key={key}>
                  <Image
                    source={
                      key === "easyRead"
                        ? a1Image
                        : key === "easyLanguage"
                        ? a2Image
                        : b1Image
                    }
                    style={{ width: 25, height: 25 }}
                  />
                  <Text
                    numberOfLines={1}
                    ellipsizeMode="tail"
                    style={[styleFavs.favsText]}
                  >
                    {fav[key as keyof Starred]?.text}
                  </Text>
                </View>
              ))}

            {/* ----------------------------------------- Arrow Icon ----------------------------------------- */}
            <Image source={arrowImage} style={styleFavs.arrow} />

            {/* End of Favs Card */}
          </Pressable>
        </Swipeable>
      </View>
    </View>
  );
};

export default FavsCard;
