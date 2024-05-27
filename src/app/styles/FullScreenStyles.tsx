import {StyleSheet} from 'react-native';
import Constants from "expo-constants";
import Colors from '@styles/Colors';
import { colorTheme } from '@styles/ColorTheme';

/* ----------------------------- FULL SCREEN STYLES ----------------------------- */

// --------------------------------- Information Screen Styles ---------------------------------
export const fullScreenStyles = () => { 
    return (
        StyleSheet.create({
            page: {
                // alignItems: 'center',
                paddingTop: Constants.statusBarHeight + 30,
                justifyContent: 'center',
                flex: 1,
                backgroundColor: colorTheme().background,
            },

            pageContent: {
                padding: 20,
                flex: 1,
            },

            image: {
                alignSelf: 'center',
                margin: 20,
                marginTop: 70,
            },
            
            title: {
                color: Colors.lightBlue,
                fontSize: 30,
                fontFamily: 'InterBlack',
                letterSpacing: 1.1,
                marginVertical: 10,
                paddingBottom: 10,
                textAlign: 'center',
                textDecorationLine: 'underline'  // Adds an underline to the text
            },

            description: {
                color: colorTheme().text,
                letterSpacing: 1.1,
                fontSize: 20,
                fontFamily: 'Inter',
                lineHeight: 28,
            },

            footer: {
                position: 'absolute',
                bottom: 0,
                left: 0,
                right: 0,
                flexDirection: 'row',
                justifyContent: 'space-between',
                paddingHorizontal: 20,
                paddingVertical: 10,
            },
            
            buttonsRow: {
                flexDirection: 'row', // Align children in a row
                justifyContent: 'space-between', // Space out the children evenly
                alignItems: 'center', // Align items vertically in the center
                flex: 1, // Take up the full flex container
            },

            // button: {
            //     backgroundColor: 'white',
            //     borderRadius: 50,
            //     alignItems: 'center',
            //     justifyContent: 'center', // Center the icon inside the button
            //     padding: 10,
            //     // Limit the size of the button to not push other elements too far
            //     flex: 1, // Allow it to grow
            // },

            // buttonText: {
            //     color: 'orange',
            //     fontFamily: 'InterSemi',
            //     fontSize: 20,
            //     padding: 10,
            //     paddingHorizontal: 25,
            //     flex: 2, // Allow the text to take more space and center properly
            //     textAlign: 'center', // Ensure text is centered within its flex space
            // },

            // steps
            stepIndicatorContainer: {
                flexDirection: 'row',
                gap: 8,
                marginHorizontal: 15,
            },

            stepIndicator: {
                flex: 1,
                height: 5,
                backgroundColor: Colors.white,
                borderRadius: 10,
            },

            scrollView: {
                backgroundColor: 'transparent',
            },

            baseText: {
                fontSize: 16, // Example base font size
                color: Colors.black, // Default text color
            }
        })
    );
}




