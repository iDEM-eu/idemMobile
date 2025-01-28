import { useState, useRef } from "react";
import DocumentPicker from "react-native-document-picker";
import * as FileSystem from "expo-file-system";
import ViewShot from "react-native-view-shot";
import TextRecognition from "@react-native-ml-kit/text-recognition";

export const usePdfParser = () => {
  const [pdfPath, setPdfPath] = useState<string | null>(null);
  const [extractedText, setExtractedText] = useState<string>("");
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [numberOfPages, setNumberOfPages] = useState<number>(0);
  const [currentPage, setCurrentPage] = useState<number>(1);
  const viewShotRef = useRef<ViewShot>(null);
  const processingCompleted = useRef<boolean>(false);
  const fileDeleted = useRef<boolean>(false);
  const PAGE_LIMIT = 10;
  const parsePdf = async () => {
    try {
      const result = await DocumentPicker.pick({
        type: [DocumentPicker.types.pdf],
      });
      if (result) {
        const pickedUri = result[0].uri;
        const newPath = `${FileSystem.cacheDirectory}${result[0].name}`;
        console.log("Copying PDF to cache:", pickedUri, "->", newPath);
        await FileSystem.copyAsync({ from: pickedUri, to: newPath });
        setPdfPath(newPath);
        setCurrentPage(1);
        setExtractedText('');
        processingCompleted.current = false;
        fileDeleted.current = false;
      }
    } catch (err) {
      // Catch any error and handle cancellation cases
      console.warn("Error picking PDF file:", err);
      if (DocumentPicker.isCancel(err)) {
        console.log("User canceled PDF picking");
      }
      throw(err);
    }
  };
  

  const onPdfLoadComplete = (numPages: number) => {
    console.log(`PDF loaded with ${numPages} pages.`);
    setNumberOfPages(numPages);
    processPdfPages(numPages);
  };

  const processPdfPages = async (numPages: number) => {
    try {
      const pagesToProcess = Math.min(numPages, PAGE_LIMIT);
      for (let i = 1; i <= pagesToProcess; i++) {
        setCurrentPage(i);
        console.log(`Processing page ${i}...`);
        await new Promise(resolve => setTimeout(resolve, 1000));
        await captureAndRecognizeText();
      }
    } catch (error) {
      console.error("Error processing PDF pages:", error);
    } finally {
      setIsProcessing(false);
      processingCompleted.current = true;
      await deletePdfFile();
    }
  };

  const captureAndRecognizeText = async () => {
    if (viewShotRef.current) {
      try {
        console.log("Attempting to capture view...");
        await new Promise(resolve => setTimeout(resolve, 500));
        
        // Capture the view
        const uri = await viewShotRef.current.capture();
        console.log("Captured image URI:", uri);
  
        if (uri) {
          // Move the image to a safer directory
          const newImagePath = `${FileSystem.documentDirectory}captured_image.jpg`;
          console.log("Copying image to:", newImagePath);
          
          // Copy the file to the document directory
          await FileSystem.copyAsync({
            from: uri,
            to: newImagePath,
          });
  
          // Now run the TextRecognition on the new path
          console.log("Running TextRecognition on:", newImagePath);
          const result = await TextRecognition.recognize(newImagePath);
  
          console.log("Recognized text:", result.text);
          setExtractedText((prevText) => prevText + '\n' + result.text);
        } else {
          console.warn("Captured URI is null or undefined.");
        }
      } catch (error) {
        console.error("Error capturing or recognizing text:", error);
      }
    } else {
      console.warn("viewShotRef.current is null. Cannot capture.");
    }
  };
  

  const deletePdfFile = async () => {
    if (pdfPath && processingCompleted.current && !fileDeleted.current) {
      try {
        console.log("Deleting PDF file at path:", pdfPath);
        await FileSystem.deleteAsync(pdfPath);
        setPdfPath(null);
        fileDeleted.current = true;
      } catch (error) {
        console.error("Error deleting PDF file:", error);
      }
    }
  };

  return {
    pdfPath,
    extractedText,
    setExtractedText,
    isProcessing,
    numberOfPages,
    currentPage,
    viewShotRef,
    parsePdf, // Renamed from pickPdf to parsePdf
    onPdfLoadComplete,
  };
};
