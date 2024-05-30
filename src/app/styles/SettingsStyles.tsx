import {StyleSheet} from 'react-native';
import Colors from '@styles/Colors';
import { colorTheme } from '@styles/ColorTheme';

/* ----------------------------- MAIN PAGE FOR SETTINGS STYLES ----------------------------- */

// --------------------------------- Settings Styles ---------------------------------
export const settingsStyles = () => {
    
    return(
        StyleSheet.create({
        container: {
            padding: 0,
            flexGrow: 1,
            flexShrink: 1,
            flexBasis: 0,
            backgroundColor: colorTheme().background,
        },
        // /** Profile */
        // profile: {
        //   padding: 24,
        //   backgroundColor: '#fff',
        //   flexDirection: 'column',
        //   alignItems: 'center',
        //   justifyContent: 'center',
        // },
        // profileAvatarWrapper: {
        //   position: 'relative',
        // },
        // profileAvatar: {
        //   width: 72,
        //   height: 72,
        //   borderRadius: 20,
        // },
        // profileAction: {
        //   position: 'absolute',
        //   right: -4,
        //   bottom: -10,
        //   alignItems: 'center',
        //   justifyContent: 'center',
        //   width: 28,
        //   height: 28,
        //   borderRadius: 20,
        //   backgroundColor: '#007bff',
        // },
        // profileName: {
        //   marginTop: 20,
        //   fontSize: 19,
        //   fontWeight: '600',
        //   color: '#414d63',
        //   textAlign: 'center',
        // },
        // profileAddress: {
        //   marginTop: 5,
        //   fontSize: 16,
        //   color: '#989898',
        //   textAlign: 'center',
        // },
        /** Section */
        section: {
            paddingHorizontal: 24,
        },

        sectionTitle: {
            paddingVertical: 12,
            fontSize: 12,
            fontWeight: '600',
            color: Colors.sectionTitles,
            textTransform: 'uppercase',
            letterSpacing: 1.1,
        },

        /** Row */
        row: {
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'flex-start',
            height: 50,
            backgroundColor: colorTheme().card,
            borderRadius: 8,
            marginBottom: 12,
            paddingLeft: 12,
            paddingRight: 12,
        },

        rowIcon: {
            width: 32,
            height: 32,
            borderRadius: 20,
            marginRight: 12,
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'center',
        },

        rowLabel: {
            fontSize: 17,
            fontWeight: '400',
            color: colorTheme().text,
        },

        rowSpacer: {
            flexGrow: 1,
            flexShrink: 1,
            flexBasis: 0,
        },
    })
    )
};

// --------------------------------- Information Screen Styles ---------------------------------
export const infoScreenStyles = () => { 
    return (
        StyleSheet.create({
        container: {
            flex: 1,
            backgroundColor: colorTheme().background,
        },

        header: {
            flexDirection: 'row',
            alignItems: 'center',
            paddingHorizontal: 10,
            paddingTop: 20,
            justifyContent: 'space-between', // Ensures space distribution between elements
        },

        backButton: {
            width: 36, // Define width similar to the icon size for symmetry
        },

        headerTextContainer: {
            flex: 1,
            alignItems: 'center',
        },

        headerTitle: {
            fontWeight: 'bold',
            fontSize: 18,
            color: colorTheme().text,
        },

        headerVersion: {
            fontSize: 12,
            color:colorTheme().text,
        },

        banner: {
            width: '100%',
            alignItems: 'center',
            marginTop: 10,
            marginBottom: 10,
        },

        bannerImage: {
            width: '90%',
            aspectRatio: 1,
            borderRadius: 10,
            resizeMode: 'contain',
        },

        textContainer: {
            paddingHorizontal: 20,
        },

        TextInfo: {
            fontFamily: 'InterSemi',
            fontSize: 13,
            textAlign: 'justify',
            lineHeight: 30,
            color: colorTheme().text,
        }
        })
    );
}

// --------------------------------- Language Screen Styles ---------------------------------

export const languageScreenStyles = () => { 
    return (
        StyleSheet.create({
            container: 
            {
                flex: 1,
                padding: 10,
                justifyContent: 'center',
                alignItems: 'center',
                backgroundColor: colorTheme().background,
            },
        
            titleDefaultAppLanguage: 
            {
                fontSize: 18,
                fontFamily: 'Archivo-Regular',
                marginBottom: 10,
                marginTop: 10,
                color: colorTheme().text,
            },
        
            titleChangeLanguages: 
            {
                fontSize: 18,
                fontFamily: 'Archivo-Regular',
                marginTop: 10,
                marginBottom: 10,
                color: colorTheme().text,
            },
        
            flatListDefaultAppLanguage: 
            {
                flexDirection: 'row',
                flexWrap: 'wrap', 
                justifyContent: 'center', 
                fontFamily: 'Archivo-Regular',
            },
        
            flatListChangeLanguages: 
            {
                flexDirection: 'row',
                flexWrap: 'wrap', 
                justifyContent: 'center', 
                fontFamily: 'Archivo-Regular',
                gap: 5
            },
  
        })
    )
};

// --------------------------------- Language Item Styles ---------------------------------

export const languageItemStyles = () => { 
    return(
        StyleSheet.create({
            container: {
                width: 100,
                alignItems: 'center',
                justifyContent: 'center',
                marginVertical: 5,
                marginHorizontal: 0,
            },
        
            background: {
                alignItems: 'center',
                justifyContent: 'center',
                paddingVertical: 10,
                paddingHorizontal: 20,
                borderRadius: 10,
                borderWidth: 0.5,
                borderColor: colorTheme().border,
                backgroundColor: colorTheme().card,
                shadowColor: 'black', 
                shadowOffset: {
                    width: 0,
                    height: 2,
                },
                shadowOpacity: 0.25, 
                shadowRadius: 3.84, 
                elevation: 5, 
            },
        
            flag: {
                width: 40,
                height: 40,
                marginBottom: 10,
                borderRadius: 20, 
                borderWidth: 1.5,
                borderColor: colorTheme().border,
                shadowColor: colorTheme().border, 
                shadowOffset: {
                    width: 0,
                    height: 2,
                },
                shadowOpacity: 0.25, 
                shadowRadius: 3.84, 
                elevation: 5, 
            },
        
            label: {
                fontSize: 14,
                fontWeight: 'bold',
                color: colorTheme().text,
                textAlign: 'center',
            },
        })

    )
};

// --------------------------------- Platform Screen Styles - Custom TextInput---------------------------------
export const platformScreenStyles = () => { 
    return(
        StyleSheet.create({
            container: {
                flex: 1,
                paddingLeft: 20,
                paddingRight: 20,
                paddingTop: 50,
                backgroundColor: colorTheme().background,
            },

            headerText: {
                color: colorTheme().text,
                fontSize: 20,
                alignSelf: 'center',
                fontWeight: '700',
            },

            backButton: {
                width: 36, // Define width similar to the icon size for symmetry
            },

            radioGroup: { 
                marginTop: 20, 
                borderRadius: 8, 
                backgroundColor: colorTheme().card, 
                padding: 16, 
                elevation: 4, 
                shadowColor: colorTheme().border, 
                shadowOffset: { 
                    width: 0, 
                    height: 2, 
                }, 
                shadowOpacity: 0.25, 
                shadowRadius: 3.84, 
            },

            radioButton: { 
                flexDirection: 'row', 
                alignItems: 'center', 
            }, 

            radioLabel: { 
                marginLeft: 8, 
                fontSize: 16, 
                color: colorTheme().text, 
            }, 

            flag:{
                width: 25,
                height: 25,
                margin: 10,
            },

            addIcon:{
                alignItems: 'flex-end',
                alignSelf: 'flex-end',
            },

            icons:{
                padding: 5,
                borderRadius: 20,
                backgroundColor: colorTheme().addButtonPress,
                color: colorTheme().text,
            },

            headerContainer: {
                flexDirection: 'row',
                justifyContent: 'space-between',
                margin: 5
            },

            emptyArrayText: {
                color: colorTheme().text,
                alignSelf: 'center',
                fontWeight: '400',
            },

            flatListContainer:{
                padding: 10,
                margin:5,
                backgroundColor: colorTheme().card,
                borderRadius: 30,
            },

            radioChecked : {
                color: Colors.lightBlue,
            },

            radioUnchecked:{
                color: colorTheme().text,
            },

            /* MODAL STYLES */
            modalContainer:{
                backgroundColor: colorTheme().card,
                borderRadius: 20, 
                margin: 10, 
                padding: 20
            },

            buttonContainer: {
                flexDirection: 'row',
                justifyContent: 'space-between',
                marginTop: 20,
            },

            modalLabel: {
                fontSize: 16,
                fontWeight: '600',
                color: colorTheme().text,
                margin:5,
                textAlign: 'center',
            },
            noWebViewContainer: {
                flex: 1,
                justifyContent: 'center',
                alignItems: 'center',
              },
              noWebViewText: {
                fontSize: 18,
                color: '#333',
              },
            textInputContainer:{
                padding: 5,
                margin:10,
            },

            textInput:{
                borderWidth: 0.5,
                borderColor: colorTheme().border,
                borderRadius: 40,
                padding: 15,
                backgroundColor: colorTheme().textInput,
                color: colorTheme().text,
            },
               /** Row */
        row: {
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'flex-start',
            height: 50,
            backgroundColor: colorTheme().card,
            borderRadius: 8,
            marginBottom: 12,
            paddingLeft: 12,
            paddingRight: 12,
        },

        rowIcon: {
            width: 32,
            height: 32,
            borderRadius: 20,
            marginRight: 12,
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'center',
        },

        rowLabel: {
            fontSize: 17,
            fontWeight: '400',
            color: colorTheme().text,
        },

        rowSpacer: {
            flexGrow: 1,
            flexShrink: 1,
            flexBasis: 0,
        },



        })

    )
};

export const customTextInputStyles = () => { 
    return(
        StyleSheet.create({
            container: {
                marginVertical: 12,
                marginTop: 20,
              },
              animatedContainer: {
                flexDirection: 'row',
                alignItems: 'center',
                borderRadius: 10,
                borderWidth: 1,
                padding: 10,
                position: 'relative',
                backgroundColor: colorTheme().textInput,
              },
              icon: {
                marginRight: 8,
              },
              textInput: {
                flex: 1,
                fontSize: 16,
                color: colorTheme().text,
                height: 40,
              },
              errorText: {
                color: Colors.red,
                margin: 5,
                fontSize: 12,
              },
        })

    )
};



