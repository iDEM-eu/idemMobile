/* React Hooks */
import React, {useMemo, useCallback, useRef, useState, useEffect} from 'react';

/* React Components */
import { StyleSheet, View, Text, TextInput, Pressable, SafeAreaView, FlatList, Image, TouchableOpacity, Animated, Dimensions} from 'react-native';

/* Icons */
import { AntDesign, Ionicons, MaterialIcons } from '@expo/vector-icons';

/* Bottom Sheet Component */
import BottomSheet, { BottomSheetView, BottomSheetModal, BottomSheetModalProvider, BottomSheetBackdrop } from "@gorhom/bottom-sheet";
import DatePicker from 'react-native-date-picker';

/* Custom Components */
import FavsCard from '@/components/favsScreen/FavsCard';
import Divider from '@/components/favsScreen/Divider';
import CustomButtonSheet from '@/components/favsScreen/CustomBottomSheet';

/* Custom Hooks */
import { useFavourites } from "@hooks/useFavourites";

/* Gesture Handler */
import { GestureHandlerRootView, State, Swipeable } from 'react-native-gesture-handler';

/* Images */
import a1Image from '@iconLang/a1.png';
import a2Image from '@iconLang/a2.png'; 
import b1Image from '@iconLang/b1.png';
import ogImage from '@iconLang/origin.png';
import arrowImage from '@assets/arrow.png';

/* Contexts */
import FavsContextProvider, { useFavs } from '@context/FavsContextProvider';

/* Custom Types */
import { Starred } from '@/customTypes/starred';

import { useNavigation } from '@react-navigation/native';
import { Stack } from 'expo-router';

const screenWidth = Dimensions.get('window').width;

export default function StarScreen() {
  /* ----------------------------------------- Bottom Sheet variables ----------------------------------------- */
  const sheetRef = useRef<BottomSheet>(null);
  const [isOpen, setIsOpen] = useState(false);

	const snapPoints = useMemo(() => ['100%'], []); //enable pan down to close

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

  // Variables to handle the date
  const [date, setDate] = useState(new Date());
  // A flag to track if the user has interacted with the DatePicker
  const [hasSelectedDate, setHasSelectedDate] = useState(false);

  const handleDateChange = (newDate: Date) => {
    setHasSelectedDate(true); // Set the flag when the user interacts with the DatePicker
    setDate(newDate);
    console.log('Handle Date Change: '+ formattedDate(newDate));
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

  function sortByDate(items: Starred[]): Starred[] {
    return items.slice().sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }


  /* ----------------------------------------- Favourites Context Provider Variables ----------------------------------------- */

  //Using the CRUD methods
  const { favs, setFavs, deleteFav, addFav, numberOfFavs } = useFavs();
  const [userInput, setUserInput] = useState("");
  const [filteredData, setFilteredData] = useState<Starred[]>([]);
  let favsSorted = sortByDate(favs);

  //Refreshing functions
  const [isRefreshing, setIsRefreshing] = useState(false);

  const handleRefresh = async () => {
    setIsRefreshing(true); // Show refreshing indicator
    await refreshFavsScreen();
    setIsRefreshing(false); // Hide refreshing indicator after fetching
  };

  const refreshFavsScreen = async () => { 
    try {
      await favs;
      setFilteredData(sortByDate(favs)); // Update state with refreshed Favs
    } catch (error) {
      console.error('Error refreshing favourite:', error);
    }
  };

  useEffect(() => {
    // Fetch or retrieve initial favorite data on component mount
    refreshFavsScreen();
  }, [favs]);



  /* ----------------------------------------- Favourites Handler Filters ----------------------------------------- */
  const filterData = () => {
    
    let filteredList = favsSorted;
    console.log('Filtered List: \n'+filteredList);
    
    // a) Filter by the user input at the search bar
    if(userInput!=''){
      filteredList = filteredList.filter(item => {
        // Combine all text fields into a single string
        const allText = [
          item.originalText,
          item.simpleLanguage,
          item.easyLanguage,
          item.easyRead
        ].join(' ').toLowerCase();
  
        // Check if the combined text contains the user input
        return allText.includes(userInput.toLowerCase());
      });
    }

    // b) Filter by the language level
    if (pressedButtons.length > 0) {
      filteredList = filteredList.filter(item => {
        // Here we obtain the values of the selected attributes (by level -> A1, A2, B1)
        const selectedValues = pressedButtons.map(button => item[button as keyof Starred]);

        // Verify if all the selected values are filled with content
        return selectedValues.every(value => !!value);
      });
    }


    // c) Filter by Date
    console.log('Has selected date: '+ hasSelectedDate);

    if (hasSelectedDate==true) {
      filteredList = filteredList.filter(item => {
        const itemDate = formattedDate(new Date(item.date));
        console.log('Item Date: '+itemDate);
        console.log('Date picker Date: '+ formattedDate(date));
        return itemDate === formattedDate(date);
      });
    }
    

    // d) If there is no user input, no language level selected and no date selected, then we show all the data
    if (!userInput && pressedButtons.length === 0 && !hasSelectedDate) {
      filteredList = favsSorted;
    }

    // e) Now we set the filtered data to be used in the FlatList
    setFilteredData(filteredList);
  };

  // As we want to filter the data when the user types something in the search bar, we use the useEffect hook to have it instantly
  useEffect(() => {
    filterData();
  }, [userInput]);

  // Reset all the filters
  const resetData = () => {
    // Reset pressed buttons
    setPressedButtons([]);

    // Reset the user input at the search bar
    setUserInput('');

    // Reset Date to the minimum
    setDate(minDate);

    // Reset the reactive variable of the date
    setHasSelectedDate(false);

    // Reset back to the original data
    setFilteredData(favsSorted);
  }

  /* ----------------------------------------- Gesture Handler Delete Function ----------------------------------------- */
    const renderRightView = (id: string) => {
      return (
        <Pressable onPress={() => onDeleteHandler(id)} style={styleSwipeable.rightView}>
          <Ionicons name="trash-outline" size={30} color="#ffff" />
        </Pressable>
      );
    };

    const onDeleteHandler = async (id: string) => { 
      try {
        await deleteFav(id); // Call the delete function from useFavourites
        console.log('Deleted fav:', id);
        // Filter the data immediately after deletion to update the list
        const filterListDeletedItem = favs.filter(item => item.id !== id);
        setFilteredData(filterListDeletedItem); // Update state with filtered data
      } catch (error) {
        console.error('Error deleting favourite:', error);
      }
    };

    /* ----------------------------------------- Navigation to Full Screen ----------------------------------------- */
    
    const navigation = useNavigation<any>();

    const handlePressNav = (item: Starred) => {
      navigation.navigate('pages/FullScreen', {
        originalText: item?.originalText,
        simpleLanguage: item?.simpleLanguage,
        easyLanguage: item?.easyLanguage,
        easyRead: item?.easyRead,

      });
    };

  /* -------------------------------------------------------------------------------------------------- */

  
    return (

          <SafeAreaView style={styles.container}>
            {  /* ----------------------------------------- Search Bar ----------------------------------------- */ }
            <View style={styles.header}>
            <Stack.Screen
      options={{
        // https://reactnavigation.org/docs/headers#setting-the-header-title
        title: 'Favourites',
        // https://reactnavigation.org/docs/headers#adjusting-header-styles
        headerStyle: { backgroundColor: '#d8e0e5' },
        headerTintColor: '#000',
        headerTitleStyle: {
          fontWeight: 'bold',
        },
        // https://reactnavigation.org/docs/headers#replacing-the-title-with-a-custom-component
      }}
    />
              <View style={styles.searchBar}>

                {/* Search Icon */}
                <Pressable>
                  <Ionicons name="search-outline" size={30} color="#48cee1"/>
                </Pressable>

                {/* Text Input */}
                <TextInput 
                  placeholder='Search'
                  value={userInput}
                  onChangeText={ (text) => {
                        setUserInput(text);
                      }
                  }
                  style={styles.input} />

                {/* Filters */}
                <Pressable
                  onPress={() => setUserInput('')}
                  style={{display: userInput!=''? 'flex': 'none'}}
                >
                  <Ionicons name="close-circle" size={25} color="#48cee1"/>
                </Pressable>

              </View>

              {/* Filters Icon */}
              <Pressable
              onPress={() => handleOpenPress()}
              style={styles.filtersButton}
              >
                <Ionicons name="options-outline" size={30} color="#ffff"/>
              </Pressable>

            </View>


            {  /* ----------------------------------------- Favourites List ----------------------------------------- */ }

            <View style={{ height: 620 }}>
              <FlatList
                data={filteredData}
                renderItem={({ item, index }) => (

                  
                  <View style={styleFavs.favsContainer}>

                    {(index === 0 || formattedDate(new Date(item.date)) !== formattedDate(new Date(filteredData[index-1].date))) && (
                        <Text style={styleFavs.dateStyle}>{formattedDate(new Date(item.date))}</Text>
                    )}

                      <View style={[{backgroundColor: '#E76262'},{borderRadius:20}]}>
                        <Swipeable
                          renderRightActions={() => renderRightView(item.id)}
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
                              handlePressNav(item)
                            }
                          }
                          key={item.id.toString()}
                        >
                        
                          
                          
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

                          {['simpleLanguage', 'easyLanguage', 'easyRead'].filter(key => item[key as keyof Starred]).map(key => (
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
                        </Pressable>
                      </Swipeable>
                    </View>
                  </View>


                )}
                //inverted={true}
                keyExtractor={(item) => item.id.toString()}
                refreshing={isRefreshing}
                onRefresh={handleRefresh}
                ListEmptyComponent={<Text style={styleFavs.emptyListText}>No favourites</Text>} // A display message if there isn't any favourites on the list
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
                {['easyRead', 'easyLanguage', 'simpleLanguage'].map(key => (
                    <Pressable
                      onPress={() => handleButtonPress(key)}
                      style={({ pressed }) => [styles.languageButtons, pressedButtons.includes(key) && styles.languageButtonsPressed]}
                    >
                      <Image
                        source={key === 'easyRead' ? a1Image : key === 'easyLanguage' ? a2Image : b1Image}
                        style={{ width: 45, height: 45 }}
                      />
                    </Pressable>
                ))}

              </View>

              {  /* ----------------------------------------- Date Section ----------------------------------------- */}

              <Text style={styles.bottomSheetText}>{'\n'}Date</Text>

              <View style={styles.datePicker} >
                <DatePicker 
                  date={date}
                  mode="date"
                  onDateChange={handleDateChange}
                  theme={'light'} 
                  //minimumDate={minDate}
                  //maximumDate={new Date()}
                />
              </View>

              <Divider/>

              {  /* ----------------------------------------- Filter Buttons Section ----------------------------------------- */}
              <View style={styles.buttonsForm}>
                <Pressable onPress={resetData} style={[styles.buttonFormat, {backgroundColor: '#f55353'}]}>
                  <Text style={styles.buttonsText}>Reset</Text>
                </Pressable>

                <Pressable onPress={() => {filterData(), handleClosePress()}} style={[styles.buttonFormat, {backgroundColor: '#72e88b'}]}>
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
      backgroundColor: '#d8e0e5',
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
      paddingVertical: screenWidth * 0.01,
      paddingHorizontal: screenWidth * 0.03,

      //Margin
      marginVertical: screenWidth * 0.03,
      marginHorizontal: screenWidth * 0.02,

      width: '80%',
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
      // left: 350,
      top: screenWidth * 0.04,
      right: screenWidth * 0.04,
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
      alignItems: 'center',
      borderRadius: 20,
      padding: 10,
      margin: 10,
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
    },

    filtersButton: {
      padding: screenWidth * 0.03,
      backgroundColor: '#48cee1',
      borderRadius: 10,
      borderWidth: 0.5,
      borderColor: '#424242',
    },

    header: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor:'#d8e0e5'
    },
  
  });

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

    emptyListText: {
      fontSize: 20,
      fontWeight: '700',
      textAlign: 'center',
      marginTop: 20,
      marginBottom: 20,
    }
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
  });