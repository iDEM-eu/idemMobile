import {StyleSheet} from 'react-native';
import Colors from '@styles/Colors';
import { colorTheme } from '@styles/ColorTheme';

/* ----------------------------- FULL SCREEN STYLES ----------------------------- */

// --------------------------------- Information Screen Styles ---------------------------------
export const progressBarStyles = () => { 
    return (
        StyleSheet.create({
            progressBarContainer: {
                width: '90%',
                height: 20,
                justifyContent: 'center',
                backgroundColor: colorTheme().card,
                borderRadius: 20,
                overflow: 'hidden',
                marginVertical: 10,
                position: 'relative', // Ensure the container is positioned relative
              },
              progressBarBackground: {
                width: '100%',
                height: '100%',
                overflow: 'hidden',
              },
              progressBarFill: {
                height: '100%',
              },
              textContainer: {
                position: 'absolute',
                zIndex: 1, // Ensure the text container has a higher zIndex
                justifyContent: 'center',
                alignItems: 'center',
                width: '100%',
                height: '100%',
              },
              text: {
                fontSize: 12,
                fontWeight: 'bold',
                color: colorTheme().progressBar,
              },
        })
    );
}




