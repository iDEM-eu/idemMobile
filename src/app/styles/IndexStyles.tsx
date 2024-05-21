import {StyleSheet} from 'react-native';
import Constants from "expo-constants";
import Colors from '@styles/Colors';
import { colorTheme } from '@styles/ColorTheme';

/* ----------------------------- MAIN PAGE FOR SETTINGS STYLES ----------------------------- */

// --------------------------------- Settings Styles ---------------------------------
export const indexStyles = () => {
    
    return(
        StyleSheet.create({
            page: {
                // alignItems: 'center',
                // justifyContent: 'center',
                paddingTop: Constants.statusBarHeight,
                flex: 1,
                backgroundColor: colorTheme().background,
            },
                
            buttonToolbar: {
                // alignItems: 'center',
                // justifyContent: 'center',
                paddingTop: 0,
                minHeight: 1000,
                flex: 1,
                backgroundColor: colorTheme().background,
            },

            pageContent: {
                padding: 20,
                flex: 1,
            },

            title: {
                color: colorTheme().text,
                fontSize: 30,
                fontFamily: 'InterSemi',
                letterSpacing: 3.0,
                paddingTop: 5
            },

            header: {
                backgroundColor: 'transparent',
                marginTop: 5,
                marginBottom: 5,
                alignItems: 'center',
                justifyContent: 'center',
            },

            banner: {
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'center',
                padding: 10,
            },

            buttonsRow: {
                marginTop: 'auto',
                flexDirection: 'row',
                backgroundColor: colorTheme().background,
                alignItems: 'center', // Ensure the items are vertically centered
                justifyContent: 'space-between',
                paddingHorizontal: 10, // Adjust as necessary for spacing from screen edges
        
            },

            buttonContainer: {
                flex: 1, // Flex applied to ensure equal spacing
                alignItems: 'center', // Center horizontally in container
                justifyContent: 'center', // Center vertically in container
                backgroundColor: colorTheme().background,
            },

            middleButtonContainer: {
            // Adjust this if you want to explicitly set the height similar to the middle icon
            // to ensure other icons align based on this height.
            },

            iconAlignCenter: {
            // Additional styling for aligning icons if needed
            },

            toolbar: {
            // Styles for your Pressable components, if needed
                backgroundColor: colorTheme().card,
                borderRadius: 55,
                marginBottom: 10
            },

            toolbarai: {
                backgroundColor: Colors.lightBlue, // Example color
                width: 100, // Uniform width for all buttons
                height: 90, // Height adjusted to accommodate both image and text
                borderRadius: 800, // Rounded corners
                justifyContent: 'center', // Centers the content vertically
                alignItems: 'center', // Centers the content horizontally
                margin: 5, // Margin around each button to avoid clutter
            },
            buttonText: {
                color: colorTheme().text,
                fontFamily: 'InterSemi',
                fontSize: 16,
                padding: 15,
                paddingHorizontal: 25,
            },

            containerInput: {
                position: 'relative', // Needed for absolute positioning of children
                backgroundColor: colorTheme().card,
                flexDirection: 'row',
                borderRadius: 10,
                marginLeft: 10,
                marginRight: 10,
            },

            overlay: {
                position: 'absolute',
                width: '100%',
                height: '100%',
                zIndex: 5, // Ensure this overlays the TextInput
                backgroundColor: 'transparent', // Transparent so it doesn't visually interfere
            },
        
            textInput: {
                flex: 1,
                paddingLeft: 10,
                fontSize: 15,
                fontFamily: 'InterSemi',
                minHeight: 100, // Starting height of the TextInput
                maxHeight: 360,
                paddingTop: 50,
                paddingBottom: 30,
                borderRadius: 10,
                backgroundColor: colorTheme().card,
                color: "grey"
            },

            textInputOverEmpty: {
                paddingLeft: 10,
                fontSize: 20,
                fontFamily: 'InterSemi',
                paddingTop: 10,
                paddingBottom: 0,
                borderRadius: 10,
                backgroundColor: colorTheme().card,
                color: Colors.grey,
        
            },

            textInputOver: {
                paddingLeft: 10,
                fontSize: 17,
                fontFamily: 'InterSemi',
                paddingTop: 35,
                paddingBottom: 20,
                borderRadius: 10,
                backgroundColor: colorTheme().card,
                color: colorTheme().text,
            },

            rightColumn: {
                position: 'absolute',
                right: 0, // Adjust as needed
                bottom: 0, // Adjust to make room for the row of buttons
                //backgroundColor: 'rgba(255, 255, 255, 0.5)', // Semi-transparent background
                // Style the column
            },

            rightTopColumn: {
                position: 'absolute',
                right: 0, // Adjust as needed
                top: 0, // Adjust to make room for the row of buttons
                backgroundColor: 'rgba(255, 255, 255, 0.5)', // Semi-transparent background
                // Style the column
            },

            bottomColumn: {
                position: 'absolute',
                top: 0, // Positioned at the bottom of the container
                left: 0, // Ensures the view starts from the left edge
                right: 0, // Ensures the view stretches to the right edge
                backgroundColor: 'rgba(255, 255, 255, 0.6)', // Semi-transparent background
                flexDirection: 'row',
                justifyContent: 'center', // Centers the child items horizontally
                alignItems: 'center', // Centers the child items vertically, if needed
                gap: 20,
            },

            closeIcon: {
                marginTop: 10, // Space between icons and the close icon
            },

            buttonsAIRow: {
                flexDirection: 'row', // Align buttons in a row
                justifyContent: 'space-evenly', // Even spacing between buttons
                bottom: 0, // Positioned at the bottom of the container
                left: 0,
                right: 0,
                backgroundColor: colorTheme().background, // Optional: Semi-transparent background for the button row
                paddingTop: 10, // Padding around buttons for aesthetics
                borderRadius: 20,
            },

            buttonTextContainer: {
                alignItems: 'center', // Center both button and text vertically
            },

            buttonAIText: {
                fontSize: 14,
                paddingTop: 0, // Padding around buttons for aesthetics
                fontFamily: 'InterSemi',
                textAlign: 'center',
                color: 'white', // Text color contrast with button background
            },

            iconTextai: {
                color: colorTheme().text, // Text color contrast with button background
                marginTop: 8, // Space between image and text
                fontSize: 12, // Ensure text is readable and fits within the button
                fontFamily: 'InterSemi',
                textAlign: 'center', // Center the text horizontally
                paddingLeft: 5, // Padding on the left
                paddingRight: 5, // Padding on the right
            },
        
            iconAndTextContainer: {
                alignItems: 'center', // Center align items horizontally in the container
                flexDirection: 'column', // Stack items vertically
                flex: 1, // This ensures equal spacing
            },
        
            iconText: {
                color: Colors.lightBlue, // Text color
                marginTop: 4, // Space between icon and text
                fontSize: 13,
                fontFamily: 'InterSemi',
            
                // Any additional text styling (font size, etc.)
            },
            
            disabledContainer: {
                // Example style for the container
                opacity: 0.5, // Make the container semi-transparent
            },

            disabledButton: {
                // Example style for the button
                backgroundColor: '#D3D3D3', // Change the background color to grey
            },

            activityIndicatorStyle: {
                position: 'absolute', // Use absolute positioning to overlay on the screen content
                left: 0,
                right: 0,
                top: 0,
                bottom: 0,
                alignItems: 'center', // Center horizontally
                justifyContent: 'center', // Center vertically
                backgroundColor: 'rgba(255,255,255,0.8)', // Optional: Add a semi-transparent overlay
            },

            container: {
                flex: 1, // Make sure this view takes up the full screen
            },

            inputWrapper: {
                backgroundColor: "red",
                flex: 1
            },

            instructions: {
                fontSize: 18,
                marginBottom: 20,
            },

            button: {
                backgroundColor: Colors.lightBlue,
                padding: 10,
                borderRadius: 5,
            },
        })
    )
};

// --------------------------------- Information Screen Styles ---------------------------------
export const infoScreenStyles = () => { 
    return (
        StyleSheet.create({

        })
    );
}

// --------------------------------- Language Screen Styles ---------------------------------

export const languageScreenStyles = () => { 
    return (
        StyleSheet.create({
  
        })
    )
};

// --------------------------------- Language Item Styles ---------------------------------

export const languageItemStyles = () => { 
    return(
        StyleSheet.create({

        })

    )
};

// --------------------------------- Platform Screen Styles ---------------------------------
export const platformScreenStyles = () => { 
    return(
        StyleSheet.create({

        })

    )
};


