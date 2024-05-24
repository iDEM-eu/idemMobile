import {StyleSheet} from 'react-native';
import Colors from '@styles/Colors';
import { colorTheme } from '@styles/ColorTheme';

/* ----------------------------- FULL SCREEN STYLES ----------------------------- */

// --------------------------------- Information Screen Styles ---------------------------------
export const progressBarStyles = () => { 
    return (
        StyleSheet.create({
            progressBarContainer: {
                //width: '100%',
                height: 20,
                alignItems: 'center',
                justifyContent: 'center',
                backgroundColor: colorTheme().card,
                borderRadius: 20,
                overflow: 'hidden',
                margin: 10,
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
                zIndex: 1,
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




