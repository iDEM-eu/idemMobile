import { StatusBar } from 'expo-status-bar';
import React, {useMemo, useCallback, useRef, useState } from 'react';
import { StyleSheet, View, Text, TextInput, Pressable, SafeAreaView, ViewStyle, Button, FlatList, Image} from 'react-native';
import { AntDesign, Ionicons, MaterialIcons } from '@expo/vector-icons';
import BottomSheet, { BottomSheetView, BottomSheetModal, BottomSheetModalProvider, BottomSheetBackdrop } from "@gorhom/bottom-sheet";
import DatePicker from 'react-native-date-picker';
import FavsCard from '@/components/favsScreen/FavsCard';
import a1Image from '@iconLang/a1.png';
import a2Image from '@iconLang/a2.png'; 
import b1Image from '@iconLang/b1.png';
import ogImage from '@iconLang/origin.png';
import icon from '@assets/favicon.png';
import FavsContextProvider, { useFavs } from '@context/FavsContextProvider';


export default function StarScreen() {
  /* ----------------------------------------- Bottom Sheet variables ----------------------------------------- */
  const sheetRef = useRef<BottomSheet>(null);
  const [isOpen, setIsOpen] = useState(false);

	const snapPoints = useMemo(() => ['80%'], []); //enable pan down to close

  // Handle the state of the Bottom Sheet
  const handleOpenPress = () => sheetRef.current?.expand();

  const handleClosePress = () => sheetRef.current?.close();

  const renderBackdrop = useCallback(
		(props: any) => <BottomSheetBackdrop appearsOnIndex={0} disappearsOnIndex={-1} {...props} />,
		[]
	);

  /* ----------------------------------------- Buttons variables ----------------------------------------- */
  /* Buttons -> Pressed */
  const [pressedButtons, setPressedButtons] = useState<string[]>([]);

  /* Add or Delete name button */
  const handleButtonPress = (buttonName: string) => {
    if (pressedButtons.includes(buttonName)) {
      setPressedButtons(pressedButtons.filter(name => name !== buttonName));
    } else {
      setPressedButtons([...pressedButtons, buttonName]);
    }
  };

  /* ----------------------------------------- Date variables ----------------------------------------- */

  const [date, setDate] = useState(new Date());

  /* ----------------------------------------- Favourites Context Provider Variables ----------------------------------------- */

  //Using the CRUD methods
  const { favs, setFavs, deleteFav, addFav, numberOfFavs } = useFavs();


  /* -------------------------------------------------------------------------------------------------- */

  
    return (
        <SafeAreaView style={styles.container}>
          {  /* ----------------------------------------- Search Bar ----------------------------------------- */ }

          <View style={styles.searchBar}>

            {/* Search Icon */}
            <Pressable>
              <Ionicons name="search-outline" size={35} color="#48cee1"/>
            </Pressable>

            {/* Text Input */}
            <TextInput placeholder='Search...' style={styles.input}/>
            
            {/* Filters */}
            <Pressable
              onPress={() => handleOpenPress()}
            >
              <Ionicons name="options-outline" size={35} color="#48cee1"/>
            </Pressable>
            
          </View>

          {  /* ----------------------------------------- Favourites List ----------------------------------------- */ }

          <View>
            <FlatList
              data={favs}
              renderItem={({ item }) => (
                /* ----------------------------------------- Favourites Card ----------------------------------------- */
                <View style={styleFavs.favsCard}>

                  {/* ----------------------------------------- Original Text ----------------------------------------- */}
                  <View style={styleFavs.ogText}>
                    <Image
                      source={ogImage}
                      style={{ width: 20, height: 20}}
                    />
                    <Text numberOfLines={3} ellipsizeMode="tail" style={[styleFavs.favsText, {fontWeight: '600'}]}>{item.originalText}</Text>
                  </View>

                  <Divider/>
                  
                  {/* ----------------------------------------- Simplified Text ----------------------------------------- */}
                  {/* {Object.values(item).filter(value => typeof value === 'string' && value !== '').length <= 1} */}
                  {Object.entries(item).map(([key, value]) => {
                        // **Check for multiple simplifications**
                    const hasMultipleSimplifications = Object.entries(item).filter(
                      ([key, value]) =>
                        typeof value === 'string' && value !== '' && ['easyRead', 'easyLanguage', 'simpleLanguage'].includes(key)
                    ).length > 1;

                    if (typeof value === 'string' && value !== '' && ['easyRead', 'easyLanguage', 'simpleLanguage'].includes(key)) {
                      //VARIABLES
                      let iconImage; // Icon Image for the type of Simplification
                      let textSimp; // Type of Simplification
  
                      // Depending on the state of the ATTRIBUTES, it will show an image or another
                      if (key === 'easyRead') {
                        iconImage = a1Image;
                        textSimp = item.easyRead;
                      }
                      else if (key === 'easyLanguage') {
                        iconImage = a2Image;
                        textSimp = item.easyLanguage;
                      }
                      else if (key === 'simpleLanguage') {
                        iconImage = b1Image;
                        textSimp = item.simpleLanguage;
                      }
                      
                      // It returns the IMAGE that is compatible with the simplified text
                      return (
                        <View style={styleFavs.ogText}>
                          <Image
                            source={iconImage}
                            style={{ width: 25, height: 25}}
                          />
                          <Text numberOfLines={3} ellipsizeMode="tail" style={[styleFavs.favsText, {fontWeight: '600'}]}>{textSimp}</Text>
                        </View>
                      );
                    }
                    return null;
                  })}

                </View>
              )}
              keyExtractor={(item, index) => index.toString()} // Puedes usar un id único si lo tienes en tus datos
              ListEmptyComponent={<Text>No favourites</Text>} // A display message if there isn't any favourites on the list
            />
          </View>

          {  /* ----------------------------------------- Bottom Sheet ----------------------------------------- */}

          <BottomSheet
            index={-1}
            ref={sheetRef}
            snapPoints={snapPoints}
            enablePanDownToClose={true}
            onClose={() => setIsOpen(false)}
            backdropComponent={renderBackdrop}
            style={styles.bottomSheet}
          >
            {/* Headline Text */}
            <Text style={styles.bottomSheetHeadline}>Filters</Text>

            {/* Close Bottom Sheet Icon */}
            <Pressable
              onPress={() => handleClosePress()}
              style={styles.closeButton}
            >
              <Ionicons name="close-circle-outline" size={35} color="#424242"/>
            </Pressable>
      
            <Divider/>

            {  /* ----------------------------------------- Type of Language Section ----------------------------------------- */}

            <Text style={styles.bottomSheetText}>{'\n'}Type of language</Text>

            <View style={styles.languageContainer}>

              {/* Button A1 */}
              <Pressable
                onPress={() => handleButtonPress('A1')}
                style={({ pressed }) => [styles.languageButtons, pressedButtons.includes('A1') && styles.languageButtonsPressed]}
              >
                <Ionicons name="close-circle-outline" size={45} color="#424242"/>
              </Pressable>

              {/* Button A2 */}
              <Pressable
                onPress={() => handleButtonPress('A2')}
                style={({ pressed }) => [styles.languageButtons, pressedButtons.includes('A2') && styles.languageButtonsPressed]}
              >
                <Ionicons name="close-circle-outline" size={45} color="#424242"/>
              </Pressable>

              {/* Button B1 */}
              <Pressable
                onPress={() => handleButtonPress('B1')}
                style={({ pressed }) => [styles.languageButtons, pressedButtons.includes('B1') && styles.languageButtonsPressed]}
              >
                <Ionicons name="close-circle-outline" size={45} color="#424242"/>
              </Pressable>

            </View>

            {  /* ----------------------------------------- Date Section ----------------------------------------- */}

            <Text style={styles.bottomSheetText}>{'\n'}Date</Text>
            <DatePicker date={date} onDateChange={setDate} style={styles.datePicker} />

            <Divider/>

            {  /* ----------------------------------------- Filter Buttons Section ----------------------------------------- */}
            <View style={styles.buttonsForm}>
              <Pressable style={[styles.buttonFormat, {backgroundColor: '#f55353'}]}>
                <Text style={styles.buttonsText}>Reset</Text>
              </Pressable>

              <Pressable style={[styles.buttonFormat, {backgroundColor: '#72e88b'}]}>
                <Text style={styles.buttonsText}>Apply</Text>
              </Pressable>

            </View>

          </BottomSheet>
          {  /* ----------------------------------------- Bottom Sheet End ----------------------------------------- */ }

        </SafeAreaView>
      );

}

/* ----------------------------------------- Styles ----------------------------------------- */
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

      //Color
      color: '#424242',
    },

    bottomSheet: {
      borderWidth: 0.5,
      borderColor: '#424242',
      borderRadius: 15,
      padding: 10,
    },

    closeButton: {
      position: 'absolute',
      left: 350,
    },

    bottomSheetHeadline: {
      fontSize: 24,
      fontWeight: '600',
      padding: 20,
      textAlign: 'center',
    },

    bottomSheetText: {
      fontSize: 16,
      fontWeight: '700',
      paddingLeft: 10,
    },

    dividerStyle: {
      height: 1,
      width: '95%',
      alignSelf: 'center',
      justifyContent: 'center',
      backgroundColor: '#b0adac',
    },

    languageContainer: {
      flexDirection: 'row',
      padding: 20,
      alignSelf: 'center',
      gap: 55,
    },

    languageButtons: {
      borderWidth: 0.5,
      borderColor: '#b0adac',
      borderRadius: 10,
    },

    languageButtonsPressed: {
      backgroundColor: '#48cee1',
    },

    datePicker: {
      alignSelf: 'center',
    },

    buttonsForm: {
      flexDirection: 'row',
      alignItems: 'flex-end',
      justifyContent: 'space-between',
      padding: 30
    },

    buttonFormat: {
      borderWidth: 0.5,
      borderColor:'#b0adac',
      borderRadius: 30,
    },

    buttonsText: {
      fontWeight: '700',
      fontSize: 16,
      padding: 15,
      paddingLeft: 20,
      paddingRight: 20,
      color: '#fff',

    }
  
  });

  const Divider = () => <View style={styles.dividerStyle} />

  const styleFavs = StyleSheet.create({
    favsCard: {
      flexDirection: 'column',
      alignItems: 'center',
      backgroundColor: '#fff',
      borderWidth: 0.5,
      borderColor: '#b0adac',
      borderRadius: 20,
      padding: 15,
      margin: 10,
    },

    favsText: {
      flexDirection: 'row',
      textAlign: 'justify',
      margin: 10,
    },

    ogText: {
      flexDirection: 'row',
      alignItems: 'center',
    },

  });