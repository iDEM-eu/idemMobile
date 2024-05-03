// React Hooks
import { forwardRef, useEffect, useRef } from 'react';

// React Components
import { StyleSheet, View, TextInput, Pressable, Dimensions} from 'react-native';

// Icons
import { AntDesign, Ionicons, MaterialIcons } from '@expo/vector-icons';

// Custom Hooks
import { useStarFilters } from '@hooks/useStarFilters';
import { useBottomSheet } from '@hooks/useBottomSheet';
import BottomSheet from '@gorhom/bottom-sheet';
import { Starred } from '@/customTypes/starred';

const screenWidth = Dimensions.get('window').width;

interface SearchBarProps {
  //filteredData: Starred,
  //userInput: string,
}


export type Ref = BottomSheet;


const SearchBar = forwardRef<Ref, SearchBarProps>((props, ref) => {
  
    /* ----------------------------------------- Star Screen Filters ----------------------------------------- */
    const { userInput, setUserInput, filterData} = useStarFilters();

    // As we want to filter the data when the user types something in the search bar, we use the useEffect hook to have it instantly
    useEffect(() => {
      filterData();
    }, [userInput]);

    /* ----------------------------------------- Bottom Sheet ----------------------------------------- */
    const {handleOpenPress} = useBottomSheet(ref);
  
    /* -------------------------------------------------------------------------------------------------- */
  
    return (
        <View style={styles.header}>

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
          onPress={handleOpenPress}
          style={styles.filtersButton}
        >
          <Ionicons name="options-outline" size={30} color="#ffff"/>
        </Pressable>

      </View>
    );

  });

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
    },
    
    }
);

export default SearchBar;
