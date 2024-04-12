import { StatusBar } from 'expo-status-bar';
import React, {useMemo, useCallback, useRef, useState } from 'react';
import { StyleSheet, View, Text, TextInput, Pressable, SafeAreaView, ViewStyle, Button} from 'react-native';
import { AntDesign, Ionicons, MaterialIcons } from '@expo/vector-icons';
import BottomSheet, { BottomSheetView, BottomSheetModal, BottomSheetModalProvider, BottomSheetBackdrop } from "@gorhom/bottom-sheet";
import DatePicker from 'react-native-date-picker';
import FavsCard from '@/components/favsScreen/FavsCard';
import FavsContextProvider from '@context/FavsContextProvider';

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

  const { favs, deleteFav, addFav, numberOfFavs } = useFavs();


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

          {  /* ----------------------------------------- Favorites List ----------------------------------------- */ }

          <View>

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

          <FavsContextProvider>
          </FavsContextProvider>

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
      color: '#fff'

    }
  
  });

  const Divider = () => <View style={styles.dividerStyle} />