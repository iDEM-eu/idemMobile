// useCameraOCR.js
import { useRef, useState, useEffect, useCallback } from 'react';
import * as MediaLibrary from 'expo-media-library';
import * as ImagePicker from 'expo-image-picker';
import { Camera, useCameraDevices, useCameraPermission } from 'react-native-vision-camera';
// OCR
import TextRecognition from '@react-native-ml-kit/text-recognition';
export const useCameraOCR = () => {
    type FlashMode = 'off' | 'on' | 'auto' | undefined;
    const cameraRef = useRef<Camera | null>(null);
    const devices = useCameraDevices();
    const { hasPermission, requestPermission } = useCameraPermission();
    const [hasMediaLibraryPermission, setHasMediaLibraryPermission] = useState(false);
    const [imageSource, setImageSource] = useState('');
    const [photoSource, setPhotoPath] = useState('');
    const [isRecognising, setRecognise] = useState(false);
    const [recognisedText, setRecognisedText] = useState('');
    const [showCamera, setEnableCamera] = useState(false);
    const [flashMode, setFlashMode] = useState<FlashMode>('off');

    // Assuming devices is an array and we're finding the back camera:
    const backCamera = devices.find(device => device.position === 'back');  // Adjust based on how devices structure position information

    useEffect(() => {
        const requestPermissions = async () => {
            // Request camera permission
            if (!hasPermission) {
                await requestPermission();
            }
            // Request media library permission
            const mediaLibraryStatus = await MediaLibrary.requestPermissionsAsync();
            if (mediaLibraryStatus.status === 'granted') {
                setHasMediaLibraryPermission(true);
            } else {
                setHasMediaLibraryPermission(false);
            }
        };

        requestPermissions();
    }, [hasPermission]);

 
    
    useEffect(() => {

        const recognizeTextMethod = async () => {
            if (imageSource && imageSource.length > 0) { // Check if imageSource is not null and has content
                try {
                    setRecognisedText('');
                    setRecognise(true);
                    const resultFromUri = await TextRecognition.recognize(imageSource);
                    setRecognisedText(resultFromUri.text);
                    //console.log(resultFromUri.text); // Assuming you want to log or use the recognized text
                } catch (e) {
                    console.error("Error recognizing text:", e);
                }
                finally{
                    setEnableCamera(false);
                    setRecognise(false);
                }
            }else{
                console.log("NO IMAGE SOURCE");
            }
        };
    
        recognizeTextMethod(); // Call the function to recognize text if conditions are met
    
    }, [imageSource]); // Dependency array, ensures effect runs when imageSource changes

    const resetImageSource = async () => {
        setRecognisedText('');
        setImageSource('');
    };
    const resetPhotoPath = async () => {
        setPhotoPath('');
    };
    const selectImageURI = async (uri) => {
        setImageSource(uri);
    }

    // Custom hook definition
    const usePhoto = () => {
        // This function updates the image source based on the conditions
            console.log('USE PHOTO');
            if (photoSource && photoSource.length > 0) {
         
               // console.log(`file://${photoSource}`);
               setImageSource(photoSource)
               // setImageSource(`file://${photoSource}`);
            }
      
    };

    const takePicture = async () => {
        if (cameraRef.current) {
            try {
                resetPhotoPath();
                const photo = await cameraRef.current.takePhoto({ flash: flashMode });
                setPhotoPath(`file://${photo.path}`);
               // setPhotoPath(photo.path);
                //  setImageSource(photo.path);  // Using 'path' instead of 'uri'
                console.log("Photo saved at:", photo.path);
            } catch (error) {
                console.error('Failed to take photo:', error);
            }
        }
    };

    const openGallery = async () => {
        const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();
        if (permissionResult.granted) {
            resetImageSource();
            const pickerResult = await ImagePicker.launchImageLibraryAsync({
                mediaTypes: ImagePicker.MediaTypeOptions.Images,
                allowsEditing: false,
                aspect: [16, 9],
                quality: 1,
            });
            if (!pickerResult.canceled) {
                setImageSource(pickerResult.assets[0].uri);
            }
        }
    };

    const savePictureToGallery = async () => {
        if (photoSource) {
            await MediaLibrary.createAssetAsync(photoSource);
            alert("Picture saved successfully");
        }
    };

    return {
        cameraRef,
        backCamera,
        takePicture,
        usePhoto,
        photoSource,
        imageSource,
        resetImageSource,
        resetPhotoPath,
        openGallery,
        savePictureToGallery,
        showCamera,
        setEnableCamera,
        recognisedText,
        flashMode,
        setFlashMode,
        isRecognising,
        hasPermission,
        hasMediaLibraryPermission,
        isCameraAvailable: !!backCamera,
    };
};
