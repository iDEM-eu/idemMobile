import { useThemeContext } from '@context/ThemeContextProvider';
import Colors from '@styles/Colors';

const darkTheme = {
    background: Colors.bgColorAppDark,
    card: Colors.bgColorRowDark,
    text: Colors.white,
    border: Colors.lightGrey,
    tabBar: Colors.lightBlack,
    tabBarActive: Colors.bgColorRowDark,
    tabBarColor: Colors.white,
    stackScreen: Colors.lightBlack,
    bgDatePicker: Colors.darkGrey,
    langButton: Colors.darkGrey,
    langButtonPress: Colors.grey,
}

const lightTheme = {
    background: Colors.bgColorApp,
    card: Colors.bgColorRow,
    text: Colors.black,
    border: Colors.grey,
    tabBar: Colors.bgColorRow,
    tabBarActive: Colors.white,
    tabBarColor: Colors.lightBlue,
    stackScreen: Colors.bgColorRow,
    bgDatePicker: Colors.white,
    langButton: Colors.white,
    langButtonPress: Colors.lighterBlue,
}


export const colorTheme = () => {
    return useThemeContext() === 'light' ? lightTheme : darkTheme;
} 