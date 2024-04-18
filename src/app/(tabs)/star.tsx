import { StatusBar } from 'expo-status-bar';
import React, {useMemo, useCallback, useRef, useState, useEffect } from 'react';
import { StyleSheet, View, Text, TextInput, Pressable, SafeAreaView, ViewStyle, Button, FlatList, Image} from 'react-native';
import { AntDesign, Ionicons, MaterialIcons } from '@expo/vector-icons';
import BottomSheet, { BottomSheetView, BottomSheetModal, BottomSheetModalProvider, BottomSheetBackdrop } from "@gorhom/bottom-sheet";
import DatePicker from 'react-native-date-picker';
import FavsCard from '@/components/favsScreen/FavsCard';
import a1Image from '@iconLang/a1.png';
import a2Image from '@iconLang/a2.png'; 
import b1Image from '@iconLang/b1.png';
import ogImage from '@iconLang/origin.png';
import arrowImage from '@assets/arrow.png';
import icon from '@assets/favicon.png';
import FavsContextProvider, { useFavs } from '@context/FavsContextProvider';
import { Starred } from '@/customTypes/starred';


export default function StarScreen() {
  /* ----------------------------------------- Bottom Sheet variables ----------------------------------------- */
  const sheetRef = useRef<BottomSheet>(null);
  const [isOpen, setIsOpen] = useState(false);

	const snapPoints = useMemo(() => ['80%', '70%'], []); //enable pan down to close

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

  //////
  

  /* ----------------------------------------- Date variables ----------------------------------------- */

  // Variables to handle the date
  const [date, setDate] = useState(new Date());

  const handleDateChange = (newDate:Date) => {
    setDate(newDate);
    console.log('Selected date:', formattedDate(newDate)); // Do something with the selected date
  };

  //Format to display the date
  const formattedDate = (date:Date) => {
    return(
        date.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      })
    );
  };

  // Variables to determine the date range
  const [minDate, setMinDate] = useState(new Date()); // Default DATE

  useEffect(() => {
    // Filter favs with a date before the current date
    const filteredFavs = favs.filter(fav => new Date(fav.date) < new Date());

    // If there are favs with a date before the current date, find the oldest date
    if (filteredFavs.length > 0) {
      const oldestDate = filteredFavs.reduce((prev, curr) => {
        return new Date(prev.date) < new Date(curr.date) ? prev : curr;
      });

      // Establish the oldest DATE
      setMinDate(new Date(oldestDate.date)); 
    }
  }, [favs]);

  // Handle displayed Dates
  // Create a mutable reference to an array of displayed dates
  // const displayedDatesRef = useRef(new Set<string>());

  // // Handle displayed Dates
  // const handleDateArray = (date: string) => {
  //   if (!displayedDatesRef.current.has(date)) {
  //     // Add the new date to the Set
  //     displayedDatesRef.current.add(date);
  //     console.log(displayedDatesRef.current);
  //     return true; // Date not showed before
  //   }
  //   return false; // Date showed before
  // };

  // const handleDisplayedDates = (date: string) => {
  //   if (!displayedDates.includes(date)) {
  //     setDisplayedDates([...displayedDates, date]);
  //     return true; // Date not showed before
  //   }
  //   return false; // Date showed before
  // };


  /* ----------------------------------------- Favourites Context Provider Variables ----------------------------------------- */

  //Using the CRUD methods
  const { favs, setFavs, deleteFav, addFav, numberOfFavs } = useFavs();
  const [userInput, setUserInput] = useState("");
  const [favsList, setFavsList] = useState(favs);
  // const [languageLevel, setLanguageLevel] = useState('');
  // const [selectedDate, setSelectedDate] = useState(null);
  // const [filteredData, setFilteredData] = useState([]);


  /* ----------------------------------------- Favourites Handler Filters ----------------------------------------- */
  const handlerFilterText = (text:string) => {
    if(text){
      let filteredList = favs.filter((fav) => 
        fav.originalText.toLowerCase().includes(text.toLowerCase())
      );

      setFavsList(filteredList);
    }
    else{
      setFavsList(favs);
    }
  }

  // const filterData = () => {
  //   let filteredList = favs;

  //   if (userInput) {
  //     filteredList = filteredList.filter(item => item.originalText.toLowerCase().includes(userInput.toLowerCase()));
  //   }

  //   // if (languageLevel) {
  //   //   filteredList = filteredList.filter(item => item.languageLevel === languageLevel);
  //   // }

  //   const selectedDate = date.toDateString();
  //   filteredList = filteredList.filter(item => {
  //     const itemDate = new Date(item.date).toDateString();
  //     return itemDate === selectedDate;
  //   });

  //   setFilteredData(filteredList);
  // };

  // useEffect(() => {
  //   filterData();
  // }, [userInput/*, languageLevel*/, date]);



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
            <TextInput 
              placeholder='Search'
              value={userInput}
              onChangeText={ (text) => {
                    setUserInput(text);
                    handlerFilterText(text);
                  }
              }
              style={styles.input} />
            
            {/* Filters */}
            <Pressable
              onPress={() => handleOpenPress()}
            >
              <Ionicons name="options-outline" size={35} color="#48cee1"/>
            </Pressable>
            
          </View>

          {  /* ----------------------------------------- Favourites List ----------------------------------------- */ }

          <View style={{ height: 620 }}>
            <FlatList
              data={favsList}
              renderItem={({ item }) => (
                <View style={styleFavs.favsContainer}>

                  <Text style={styleFavs.dateStyle}>{formattedDate(new Date(item.date))}</Text>

                  {/* ----------------------------------------- Favourites Card ----------------------------------------- */}
                  <View style={styleFavs.favsCard}>
                    
                    {/* ----------------------------------------- Original Text ----------------------------------------- */}
                    <View style={styleFavs.ogText}>
                      <Image
                        source={ogImage}
                        style={{ width: 20, height: 20}}
                      />
                      <Text numberOfLines={3} ellipsizeMode="tail" style={[styleFavs.favsText, {fontWeight: '600'}]}>
                        {item.originalText}
                      </Text>
                    </View>

                    <Divider/>
                    
                    {/* ----------------------------------------- Simplified Text ----------------------------------------- */}

                    {['easyRead', 'easyLanguage', 'simpleLanguage'].filter(key => item[key as keyof Starred]).map(key => (
                      <View style={styleFavs.ogText} key={key}>
                        <Image
                          source={key === 'easyRead' ? a1Image : key === 'easyLanguage' ? a2Image : b1Image}
                          style={{ width: 25, height: 25 }}
                        />
                        <Text numberOfLines={1} ellipsizeMode="tail" style={[styleFavs.favsText]}>
                          {item[key as keyof Starred]}
                        </Text>
                      </View>
                    ))}

                    {/* ----------------------------------------- Arrow Icon ----------------------------------------- */}
                    <Image
                      source={arrowImage}
                      style={ styleFavs.arrow }
                    />

                  {/* End of Favs Card */}
                  </View>
                </View>
              )}
              // inverted={true}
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
                <Image
                  source={a1Image}
                  style={{ width: 45, height: 45 }}
                />
              </Pressable>

              {/* Button A2 */}
              <Pressable
                onPress={() => handleButtonPress('A2')}
                style={({ pressed }) => [styles.languageButtons, pressedButtons.includes('A2') && styles.languageButtonsPressed]}
              >
                <Image
                  source={a2Image}
                  style={{ width: 45, height: 45 }}
                />
              </Pressable>

              {/* Button B1 */}
              <Pressable
                onPress={() => handleButtonPress('B1')}
                style={({ pressed }) => [styles.languageButtons, pressedButtons.includes('B1') && styles.languageButtonsPressed]}
              >
                <Image
                  source={b1Image}
                  style={{ width: 45, height: 45 }}
                />
              </Pressable>

            </View>

            {  /* ----------------------------------------- Date Section ----------------------------------------- */}

            <Text style={styles.bottomSheetText}>{'\n'}Date</Text>
            <DatePicker 
              date={date}
              mode="date"
              onDateChange={handleDateChange} 
              minimumDate={minDate}
              maximumDate={new Date()}
              style={styles.datePicker} 
            />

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
      padding: 5,
    },

    languageButtonsPressed: {
      backgroundColor: '#48cee1',
    },

    datePicker: {
      alignSelf: 'center',
      //backgroundColor: 'purple'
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
    }
  });