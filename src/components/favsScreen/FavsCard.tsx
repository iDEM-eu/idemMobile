import React, {useMemo, useCallback, useRef, useState } from 'react';
import { StyleSheet, View, Text, Pressable, Image} from 'react-native';
import FavsContextProvider from '@context/FavsContextProvider';
import { Starred } from '@/customTypes/starred';

import { AntDesign, Ionicons, MaterialIcons } from '@expo/vector-icons';
import { useNavigation } from 'expo-router';
import { useStarFilters } from '@hooks/useStarFilters';

/* Images */
import a1Image from '@iconLang/a1.png';
import a2Image from '@iconLang/a2.png'; 
import b1Image from '@iconLang/b1.png';
import ogImage from '@iconLang/origin.png';
import arrowImage from '@assets/arrow.png';
import { Swipeable } from 'react-native-gesture-handler';

import Divider from '@/components/favsScreen/Divider';


interface FavsCardProps {
  fav:Starred,
  index: number;
}


const FavsCard= ({ fav, index }:FavsCardProps) => {
    const {filteredData, onDeleteHandler, formattedDate, filterData } = useStarFilters();

     /* ----------------------------------------- Gesture Handler Delete Function ----------------------------------------- */
     const renderRightView = (id: string) => {
        return (
          <Pressable onPress={() => onDeleteHandler(id)} style={styleSwipeable.rightView}>
            <Ionicons name="trash-outline" size={30} color="#ffff" />
          </Pressable>
        );
      };
  
      /* ----------------------------------------- Navigation to Full Screen ----------------------------------------- */
      
      const navigation = useNavigation<any>();
  
      const handlePressNav = (item: Starred) => {
        navigation.navigate('pages/FullScreen', {
          originalText: item?.originalText,
          easyRead: item?.easyRead,
          easyLanguage: item?.easyLanguage,
          simpleLanguage: item?.simpleLanguage,
        });
    };

    return (
        <View style={styleFavs.favsContainer}>


        {/* {(index === 0 || formattedDate(new Date(fav.date)) !== formattedDate(new Date(filteredData[index-1].date))) && (
            <Text style={styleFavs.dateStyle}>{formattedDate(new Date(fav.date))}</Text>
        )} */}

          <View style={[{backgroundColor: '#E76262'},{borderRadius:20}]}>
            <Swipeable
              renderRightActions={() => renderRightView(fav.id)}
              overshootRight={false}
              friction={1}
              leftThreshold={30}
            >

            {/* ----------------------------------------- Favourites Card ----------------------------------------- */}
            <Pressable 
              style={styleFavs.favsCard}
              onLongPress={() => {
                console.log('Long Press')
              }}
              onPress={
                () => {
                  handlePressNav(fav)
                }
              }
              key={fav.id.toString()}
            >
            
              
              {/* ----------------------------------------- Original Text ----------------------------------------- */}
              <View style={styleFavs.ogText}>
                <Image
                  source={ogImage}
                  style={{ width: 20, height: 20}}
                />
                <Text numberOfLines={3} ellipsizeMode="tail" style={[styleFavs.favsText, {fontWeight: '600'}]}>
                  {fav.originalText}
                </Text>
              </View>

              <Divider/>
              
              {/* ----------------------------------------- Simplified Text ----------------------------------------- */}

              {['easyRead', 'easyLanguage', 'simpleLanguage'].filter(key => fav[key as keyof Starred]).map(key => (
                <View style={styleFavs.ogText} key={key}>
                  <Image
                    source={key === 'easyRead' ? a1Image : key === 'easyLanguage' ? a2Image : b1Image}
                    style={{ width: 25, height: 25 }}
                  />
                  <Text numberOfLines={1} ellipsizeMode="tail" style={[styleFavs.favsText]}>
                    {fav[key as keyof Starred]}
                  </Text>
                </View>
              ))}

              {/* ----------------------------------------- Arrow Icon ----------------------------------------- */}
              <Image
                source={arrowImage}
                style={ styleFavs.arrow }
              />

              {/* End of Favs Card */}
            </Pressable>
          </Swipeable>
        </View>
      </View>

    );
  };

  
  
  const styleFavs = StyleSheet.create({
    favsContainer: {
      padding:10,
    },
    
    favsCard: {
      flexDirection: 'column',
      alignItems: 'center',
      backgroundColor: '#fff',
      borderWidth: 0.5,
      borderColor: '#b0adac',
      borderRadius: 20,
      padding: 15,
      justifyContent: 'flex-start',
    },

    favsText: {
      flexDirection: 'row',
      textAlign: 'justify',
      margin: 10,
    },
    
    ogText: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'flex-start',
      width: '100%',
    },
    
    arrow: {
      width: 25, 
      height: 25, 
      alignSelf: 'flex-end'
    },
    
    dateStyle: {
      margin: 10,
      fontSize: 18,
      fontWeight: '700',
    },
  
  });

  const styleSwipeable = StyleSheet.create({
    rightView: {
      backgroundColor: '#E76262',
      alignItems: 'center',
      alignSelf: 'center',
      justifyContent: 'center',
      width: '30%',
      height: '100%',
      borderRadius: 20,
    },
  })

  export default FavsCard;