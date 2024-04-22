// useCameraOCR.js
import { useRef, useState, useEffect } from 'react';
import * as MediaLibrary from 'expo-media-library';
import * as ImagePicker from 'expo-image-picker';
import { Camera, useCameraDevices, useCameraPermission } from 'react-native-vision-camera';

export const useCameraOCR = () => {
    type FlashMode = 'off' | 'on' | 'auto' | undefined;
    const cameraRef = useRef<Camera | null>(null); 
    const devices = useCameraDevices();
    const { hasPermission, requestPermission } = useCameraPermission();
    const [hasMediaLibraryPermission, setHasMediaLibraryPermission] = useState(false);
    const [imageSource, setImageSource] = useState('');
    const [imageSourceFromCamera, setImageSourceFromCamera] = useState(false);
    const [recognisedText, setRecognisedText] = useState('');
    const [showCamera, setShowCamera] = useState(true);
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
        console.log("OCR Recognized Text: ", recognisedText); // Check what this logs
 
    }, [recognisedText]); // Dependency on recognizedText is correct

    const resetImage =  async () => {
        setImageSource('');
    };
    const takePicture = async () => {
        if (cameraRef.current) {
          try {
            const photo = await cameraRef.current.takePhoto({ flash: flashMode });
            setImageSource(photo.path);  // Using 'path' instead of 'uri'
            setImageSourceFromCamera(true);
            console.log("Photo saved at:", photo.path);
          } catch (error) {
            console.error('Failed to take photo:', error);
          }
        }
      };

    const openGallery = async () => {
        const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();
        if (permissionResult.granted) {
            const pickerResult = await ImagePicker.launchImageLibraryAsync({
                mediaTypes: ImagePicker.MediaTypeOptions.Images,
                allowsEditing: false,
                aspect: [16, 9],
                quality: 1,
            });
            if (!pickerResult.canceled) {
                setImageSource(pickerResult.assets[0].uri);
                setImageSourceFromCamera(false);
            }
        }
    };

    const savePictureToGallery = async () => {
        if (imageSource) {
            await MediaLibrary.createAssetAsync(imageSource);
            alert("Picture saved successfully");
        }
    };

    return {
        cameraRef,
        backCamera,
        takePicture,
        openGallery,
        savePictureToGallery,
        imageSource,
        imageSourceFromCamera,
        setImageSourceFromCamera,
        resetImage,
        showCamera,
        setShowCamera,
        recognisedText,
        setRecognisedText,
        flashMode,
        setFlashMode,
        hasPermission,
        hasMediaLibraryPermission,
        isCameraAvailable: !!backCamera,
    };
};
