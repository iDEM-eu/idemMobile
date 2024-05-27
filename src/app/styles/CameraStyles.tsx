
import { StyleSheet } from 'react-native';
import Colors from '@styles/Colors';

// --------------------------------- Camera Component Styles ---------------------------------
export const cameraCompStyles = () => { 
    return (
        StyleSheet.create({
            container: {
                flex:1,
                justifyContent: 'center', // This centers the camera view in the container vertically
                alignItems: 'center',
                backgroundColor: Colors.black,
              },
            
              cameraButtonsContainer: {
                backgroundColor: Colors.black,  // Red for visibility, adjust as needed
                position: 'absolute',
                bottom: 0,  // Positioned at the bottom
                width: '100%',  // Full width of the screen
                height: 100,  // Adjust based on your design preference
                flexDirection: 'row',  // Align children in a row
                justifyContent: 'space-between',  // Distribute children evenly
                alignItems: 'center',  // Center items vertically
                paddingHorizontal: 50,  // Padding on the sides
                borderColor: Colors.white,
                borderTopWidth: 3,
              }, 
              gallery:
              {
                position: 'absolute',
                bottom: -86,
                left: 45,
                padding: 10, 
                borderRadius: 50, 
                zIndex: 1
              },
              camButton: {
                height: 70, 
                width: 70, 
                borderRadius: 35, 
                backgroundColor: Colors.black,
                borderWidth: 3,
                borderColor: Colors.white,
              },
              
              // Make sure gallery and flash icons do not have positioning styles that conflict with the container
              galleryIcon: {
                padding: 10,
                borderRadius: 50,
              },
              
              flashIcon: {
                padding: 10,
                borderRadius: 50,
              },
              
              backToMainMenu:
              {
                position: 'absolute',
                top: 35,
                left: 10,
                paddingTop: 10, 
                borderRadius: 50, 
                backgroundColor:'transparent',
                zIndex: 1
              },
            
              flash: 
              {
                position: 'absolute',
                bottom: -86, 
                right: 50, 
                padding: 10, 
                borderRadius: 50, 
                zIndex: 1
              },
            
              image: 
              {
                width: '100%',
                height: '100%',
                aspectRatio: 9 / 16,
              },
        })
    );
}


export const photoOpStyles = () => { 
    return (
        StyleSheet.create({
            buttonOptionsContainer: 
            {
              backgroundColor: Colors.black,
              position: 'absolute',
              width: '100%',
              height: '17%',
              bottom: 0,
              paddingBottom: 10,
              paddingTop: 2,
              flexDirection: 'column',
              justifyContent: 'space-between',
              alignItems: 'center',
              borderColor: Colors.white,
              borderTopWidth: 3,
            },
          
            iconContainer: 
            {
              flexDirection: 'row',
              alignItems: 'center',
              marginVertical: '2%', 
            },
          
            iconText: 
            {
              color: 'white',
              marginLeft: '4%',
            },
        
            galleryIconContainer:
            {
              flexDirection: 'row',
              alignItems: 'center', 
              marginTop: '4%', 
              marginBottom: '3%', 
            },
        })
    );
}

// --------------------------------- Camera Screen Styles ---------------------------------

export const cameraScreenStyles = () => { 
    return (
        StyleSheet.create({
            outerContainer: {
                flex: 1,
                backgroundColor: 'black', // Set the background color for areas outside SafeAreaView
            },

            container: {
                flex: 1,
                backgroundColor: 'black',
            },
        })
    );
}
