import React, { useState, useRef } from 'react';
import { SafeAreaView, View, Button, TextInput, StyleSheet, ActivityIndicator, Platform } from 'react-native';
import DocumentPicker from 'react-native-document-picker';
import * as FileSystem from 'expo-file-system';
import Pdf from 'react-native-pdf';
import ViewShot from 'react-native-view-shot';
import TextRecognition from '@react-native-ml-kit/text-recognition';

const PdfParser = () => {
  const [pdfPath, setPdfPath] = useState(null);
  const [extractedText, setExtractedText] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [numberOfPages, setNumberOfPages] = useState(0);
  const viewShotRef = useRef(null);
  const [currentPage, setCurrentPage] = useState(1);
  const processingCompleted = useRef(false); // Flag to check if processing is completed
  const fileDeleted = useRef(false); // Flag to ensure file deletion only happens once

  // Define a constant to limit the number of pages processed
  const PAGE_LIMIT = 10;

  // Function to handle PDF file selection
  const pickPdf = async () => {
    try {
      console.log('Opening document picker...');
      const result = await DocumentPicker.pick({
        type: [DocumentPicker.types.pdf],
      });

      if (result) {
        console.log('PDF selected:', result);
        setIsProcessing(true);

        const pickedUri = result[0].uri;
        const newPath = `${FileSystem.cacheDirectory}${result[0].name}`;
        await FileSystem.copyAsync({ from: pickedUri, to: newPath });

        console.log('File copied to:', newPath);

        setPdfPath(newPath);
        setCurrentPage(1);
        setExtractedText(''); // Clear previous extracted text
        processingCompleted.current = false; // Reset the processing completed flag
        fileDeleted.current = false; // Reset the file deletion flag
      }
    } catch (err) {
      if (DocumentPicker.isCancel(err)) {
        console.log('User canceled the picker');
      } else {
        console.warn('Error picking PDF file:', err);
      }
    }
  };

  // Helper function to capture and recognize text from the PDF page
  const captureAndRecognizeText = async () => {
    if (viewShotRef.current) {
      try {
        // Adding a delay before capturing
        await new Promise(resolve => setTimeout(resolve, 500));
        
        // Capture the screenshot of the current PDF page
        const uri = await viewShotRef.current.capture();
        console.log('Captured image URI:', uri);

        // Perform OCR on the captured image
        const result = await TextRecognition.recognize(uri);
        console.log('Extracted text from image:', result.text);

        // Append the recognized text to the existing extracted text
        setExtractedText((prevText) => prevText + '\n' + result.text);
      } catch (error) {
        console.error('Error recognizing text from image:', error);
      }
    }
  };

  // Called when the PDF has been loaded
  const onPdfLoadComplete = (numPages) => {
    console.log(`PDF loaded with ${numPages} pages.`);
    try{
    setNumberOfPages(numPages);

    // Start processing the pages
    processPdfPages(numPages);
  } catch (error) {
    console.error('Error processing PDF pages:', error);
  }
  };

  // Process all pages in the PDF (limited to PAGE_LIMIT)
  const processPdfPages = async (numPages) => {
    try {
      console.log('Starting to process PDF pages...');
      const pagesToProcess = Math.min(numPages, PAGE_LIMIT); // Limit the number of pages
      for (let i = 1; i <= pagesToProcess; i++) {
        console.log(`Processing page ${i} of ${pagesToProcess}...`);
        setCurrentPage(i); // Set the current page to be rendered
        await new Promise((resolve) => setTimeout(resolve, 1000)); // Wait for the page to render
        await captureAndRecognizeText(); // Capture and recognize text from the page
      }
    } catch (error) {
      console.error('Error processing PDF pages:', error);
    } finally {
      console.log('Finished processing all pages.');
      setIsProcessing(false); // Stop the processing indicator
      processingCompleted.current = true; // Mark processing as completed
      await deletePdfFile(); // Attempt to delete the PDF file
    }
  };

  // Function to delete the copied PDF file
  const deletePdfFile = async () => {
    if (pdfPath && processingCompleted.current && !fileDeleted.current) {
      try {
        console.log('Attempting to delete the PDF file...');
        await FileSystem.deleteAsync(pdfPath);
        console.log('Deleted PDF file from cache:', pdfPath);
        setPdfPath(null); // Clear the pdfPath state
        fileDeleted.current = true; // Mark the file as deleted
      } catch (error) {
        console.error('Error deleting PDF file:', error);
      }
    } else {
      console.log('PDF file not deleted: Either processing not completed or file already deleted.');
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <Button title="Pick PDF" onPress={pickPdf} />

      {pdfPath && (
        <ViewShot ref={viewShotRef} options={{ format: 'jpg', quality: 0.8 }}>
          <Pdf
            source={{ uri: pdfPath }}
            onLoadComplete={onPdfLoadComplete}
            page={currentPage}
            style={styles.pdf}
          />
        </ViewShot>
      )}

      {isProcessing ? (
        <ActivityIndicator size="large" color="#0000ff" />
      ) : (
        <TextInput
          style={styles.textBox}
          multiline
          value={extractedText}
          placeholder="Extracted text will appear here..."
        />
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    justifyContent: 'center',
  },
  pdf: {
    width: '100%',
    height: 400, // Adjust the height as needed
    opacity: 0.99, // Set opacity to ensure it's rendered but not visible
  },
  textBox: {
    marginTop: 20,
    borderWidth: 1,
    borderColor: '#ccc',
    padding: 10,
    borderRadius: 5,
    height: 300,
  },
});

export default PdfParser;
