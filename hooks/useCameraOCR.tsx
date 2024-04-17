// useCameraOCR.js
import { useRef, useState, useEffect } from 'react';
import * as MediaLibrary from 'expo-media-library';
import * as ImagePicker from 'expo-image-picker';
import * as DocumentPicker from 'expo-document-picker';
import { Camera, useCameraDevices, useCameraPermission } from 'react-native-vision-camera';

export const useCameraOCR = () => {
    type FlashMode = 'off' | 'on' | 'auto' | undefined;
    const cameraRef = useRef<Camera | null>(null); 
    const devices = useCameraDevices();
    const { hasPermission, requestPermission } = useCameraPermission();
    const [imageSource, setImageSource] = useState('');
    const [showCamera, setShowCamera] = useState(true);
    const [flashMode, setFlashMode] = useState<FlashMode>('off');


    // Assuming devices is an array and we're finding the back camera:
    const backCamera = devices.find(device => device.position === 'back');  // Adjust based on how devices structure position information

    useEffect(() => {
        if (!hasPermission) {
            requestPermission();
        }
    }, [hasPermission]);


    const resetImage =  async () => {
        setImageSource('');
    };
    const takePicture = async () => {
        if (cameraRef.current) {
          try {
            const photo = await cameraRef.current.takePhoto({ flash: flashMode });
            setImageSource(photo.path);  // Using 'path' instead of 'uri'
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
                allowsEditing: true,
                aspect: [1, 1],
                quality: 1,
            });
            if (!pickerResult.canceled) {
                setImageSource(pickerResult.assets[0].uri);
                setShowCamera(false);
            }
        }
    };

    const savePictureToGallery = async () => {
        if (imageSource) {
            await MediaLibrary.createAssetAsync(imageSource);
            alert("Picture saved successfully");
        }
    };

    const openFileManager = async () => {
        const result = await DocumentPicker.getDocumentAsync({
            type: "application/*", // application/pdf for only PDF, asterisk for PDF, DOC and DOCX, "image/*" for images too
            multiple: false,
        });        
        if (!result.canceled && result.assets && result.assets.length > 0) {
            // handle document
        }
    };

    return {
        cameraRef,
        backCamera,
        takePicture,
        openGallery,
        savePictureToGallery,
        openFileManager,
        imageSource,
        resetImage,
        showCamera,
        setShowCamera,
        flashMode,
        setFlashMode,
        hasPermission,
        isCameraAvailable: !!backCamera,
    };
};
