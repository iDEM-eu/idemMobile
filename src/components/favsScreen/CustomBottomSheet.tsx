import React, {useMemo, useCallback, useRef, useState } from 'react';
import { StyleSheet, View, Text, Pressable, Image} from 'react-native';

/* Images */
import a1Image from '@iconLang/a1.png';
import a2Image from '@iconLang/a2.png'; 
import b1Image from '@iconLang/b1.png';

/* Icons */
import { AntDesign, Ionicons, MaterialIcons } from '@expo/vector-icons';

/* Bottom Sheet */
import BottomSheet, { BottomSheetBackdrop } from '@gorhom/bottom-sheet';
import DatePicker from 'react-native-date-picker';

/* Divider Component */
import Divider from '@/components/favsScreen/Divider';



const CustomBottomSheet = () => {
    /* ----------------------------------------- Bottom Sheet variables ----------------------------------------- */
    const sheetRef = useRef<BottomSheet>(null);
    const [isOpen, setIsOpen] = useState(false);

    const snapPoints = useMemo(() => ['85%'], []); //enable pan down to close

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
        setDate(newDate);
        setHasSelectedDate(true); // Set the flag when the user interacts with the DatePicker
    };


    // Variables to determine the date range
    const [minDate, setMinDate] = useState(new Date()); // Default DATE
  
    return (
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

            <DatePicker 
            date={date}
            mode="date"
            onDateChange={handleDateChange} 
            // minimumDate={minDate}
            // maximumDate={new Date()}
            style={styles.datePicker} 
            />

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
    );
  };

  
  export default CustomBottomSheet;

  const styles = StyleSheet.create({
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
      backgroundColor: '#b0adac',
      borderRadius: 10,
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
    }
  
  });
