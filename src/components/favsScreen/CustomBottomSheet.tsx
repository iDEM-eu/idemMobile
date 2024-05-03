// React Hooks
import { forwardRef } from 'react';

// React Native Components
import { StyleSheet, View, Text, Pressable, Image, Dimensions} from 'react-native';

// Icons
import { AntDesign, Ionicons, MaterialIcons } from '@expo/vector-icons';

// Bottom Sheet Component
import BottomSheet from "@gorhom/bottom-sheet";
import DatePicker from 'react-native-date-picker';

// Custom Components
import Divider from '@/components/favsScreen/Divider';

// Custom Hooks
import { useStarFilters } from '@hooks/useStarFilters';
import { useBottomSheet } from '@hooks/useBottomSheet';

// Images 
import a1Image from '@iconLang/a1.png';
import a2Image from '@iconLang/a2.png'; 
import b1Image from '@iconLang/b1.png';

// Custom Bottom Sheet Interface
interface CustomBottomSheetProps {
  title: string;
}

export type Ref = BottomSheet;

// Screen Width for diferent phone sizes
const screenWidth = Dimensions.get('window').width;


const CustomBottomSheet = forwardRef<Ref | null, CustomBottomSheetProps>((props, ref) => {
  /* ----------------------------------------- Bottom Sheet variables ----------------------------------------- */
  const { setIsOpen, snapPoints, handleClosePress, renderBackdrop } = useBottomSheet(ref);

  /* ----------------------------------------- Star Screen Filters ----------------------------------------- */
  const { handleButtonPress, pressedButtons, date, handleDateChange, filterData, resetData } = useStarFilters();

  /* -------------------------------------------------------------------------------------------------- */

  return (
    <BottomSheet
      index={-1}
      ref={ref}
      snapPoints={snapPoints}
      enablePanDownToClose={true}
      onClose={() => setIsOpen(false)}
      backdropComponent={renderBackdrop}
      style={styles.bottomSheet}
    >
      {/* Headline Text */}
      <Text style={styles.bottomSheetHeadline}>{props.title}</Text>

      {/* Close Bottom Sheet Icon */}
      <Pressable
        onPress={handleClosePress}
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
            style={() => [styles.languageButtons, pressedButtons.includes(key) && styles.languageButtonsPressed]}
            key={key}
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
  );
});

/* ----------------------------------------- Styles ----------------------------------------- */
const styles = StyleSheet.create({

    bottomSheet: {
      borderWidth: 0.5,
      borderColor: '#424242',
      borderRadius: 15,
      padding: 10,
    },

    closeButton: {
      position: 'absolute',
      //left: 350,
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
  
  });

  export default CustomBottomSheet;
