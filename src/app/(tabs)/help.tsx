import React, { useRef, useState, useCallback, useContext } from 'react';
import { SafeAreaView, View, Image, ActivityIndicator, StyleSheet, TouchableOpacity, Text, Alert, Platform } from 'react-native';
import { Stack } from 'expo-router';
import { colorTheme } from "@styles/ColorTheme";
import FeatherIcon from '@expo/vector-icons/Feather';
import * as Linking from 'expo-linking';
import bannerImage from '@assets/images/bannerlogo.png';
import { I18nContext } from '@app/_layout';
import { LanguageContext } from '../context/LanguageContextProvider';

const TARGET = 'https://chatgpt.com/g/g-854bc3oOO-idem-expert';

function toChromeUrl(url: string) {
  // googlechrome:// for http, googlechromes:// for https
  const isHttps = url.startsWith('https://');
  const isHttp  = url.startsWith('http://');
  if (!isHttps && !isHttp) return null;
  return (isHttps ? 'googlechromes://' : 'googlechrome://') + url.replace(/^https?:\/\//, '');
}

async function openInPreferredBrowser(url: string, preferChrome = true) {
  if (Platform.OS === 'ios' && preferChrome) {
    try {
      const chromeProbe = await Linking.canOpenURL('googlechromes://example.com');
      if (chromeProbe) {
        const chromeUrl = toChromeUrl(url);
        if (chromeUrl) {
          console.log('[HELP] iOS: opening in Chrome…', chromeUrl);
          await Linking.openURL(chromeUrl);
          return;
        }
      }
    } catch (e) {
      console.log('[HELP] iOS: Chrome probe failed, falling back to Safari.', e);
    }
  }
  if (Platform.OS === 'ios') {
    console.log('[HELP] iOS: opening in Safari (Linking.openURL)…', url);
    await Linking.openURL(url);
  } else {
    console.log('[HELP] Android: opening with default browser…', url);
    await Linking.openURL(url);
  }
}

const HelpScreen = () => {
  const themeColors = colorTheme();
  const { i18n } = useContext(I18nContext) || { i18n: (k: string) => k };
  const { language } = useContext(LanguageContext);

  const [isLoading, setIsLoading] = useState(false);
  const bannerImageUri = Image.resolveAssetSource(bannerImage).uri;

  // Show the “leaving app / Private Browsing hint” once per mount
  const warnedOnceRef = useRef(false);

  const openHelpPage = useCallback(async () => {
    console.log('[HELP] openHelpPage called');
    console.log('[HELP] TARGET =', TARGET);

    const showPrivateHintAndOpen = async () => {
      // A single “heads‑up” to reduce confusion in Private Browsing
      if (!warnedOnceRef.current) {
        warnedOnceRef.current = true;
        await new Promise<void>((resolve) => {
          Alert.alert(
            i18n('leaving_app_title'),  // e.g. "iDEM App"
            // Tell users what to expect in Private Mode
            i18n('leaving_app_message') + '\n\n' +
            '• If Safari is in Private Browsing, login may not stick.\n' +
            '• If you see a “Sign up to chat” page, log in, then return here and tap “Let’s Chat” again.\n' +
            '• You can also try opening in Chrome.',
            [
              { text: i18n('cancel_button'), style: 'cancel', onPress: () => resolve() },
              { text: i18n('continue_button'), onPress: () => resolve() },
            ]
          );
        });
      }

      // Offer Chrome when available on iOS
      if (Platform.OS === 'ios') {
        try {
          const canChrome = await Linking.canOpenURL('googlechromes://example.com');
          if (canChrome) {
            Alert.alert(
              i18n('leaving_app_title'),
              'Open the iDEM Help page with:',
              [
                { text: 'Safari', onPress: () => openInPreferredBrowser(TARGET, /*preferChrome*/ false) },
                { text: 'Chrome', onPress: () => openInPreferredBrowser(TARGET, /*preferChrome*/ true) },
                { text: i18n('cancel_button'), style: 'cancel' },
              ],
            );
            return;
          }
        } catch {
          // ignore, fall through to Safari
        }
      }

      // Default: just open in the platform’s default browser
      await openInPreferredBrowser(TARGET);
      console.log('[HELP] Finished opening TARGET');
    };

    try {
      setIsLoading(true);
      await showPrivateHintAndOpen();
    } catch (e) {
      console.error('[HELP] Error opening help page:', e);
      Alert.alert(i18n('error_title') || 'Error', i18n('error_opening_help') || 'Could not open help page.');
    } finally {
      setIsLoading(false);
    }
  }, [i18n]);

  return (
    <SafeAreaView
      style={[styles.container, { backgroundColor: themeColors.background }]}
      accessible
      accessibilityLabel={i18n('help_screen_accessibility_label')}
    >
      <Stack.Screen options={{ headerShown: false }} />
      <View style={styles.headerContainer}>
        <View style={styles.banner}>
          <Image
            style={{ width: 140, height: 45 }}
            source={{ uri: bannerImageUri }}
            accessibilityLabel={i18n('banner_image_label')}
          />
        </View>
      </View>

      <View style={styles.contentContainer}>
        <Text style={[styles.textInfo, { backgroundColor: themeColors.background, color: themeColors.text }]}>
          {i18n('help_screen_intro')}
        </Text>

        <TouchableOpacity
          style={styles.chatButton}
          onPress={openHelpPage}
          accessibilityLabel={i18n('lets_chat_button_accessibility_label')}
        >
          <FeatherIcon name="message-circle" size={24} color="#fff" />
          <Text style={styles.chatButtonText}>{i18n('lets_chat_button')}</Text>
        </TouchableOpacity>
      </View>

      {isLoading && (
        <View style={styles.loadingOverlay}>
          <ActivityIndicator size="large" color="#48cee1" accessibilityLabel={i18n('loading_indicator_label')} />
        </View>
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  headerContainer: { alignItems: 'center', justifyContent: 'center', paddingTop: 25, paddingHorizontal: 10, marginBottom: 10 },
  banner: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', padding: 10 },
  contentContainer: { paddingHorizontal: 20, paddingVertical: 10 },
  textInfo: { fontSize: 16, lineHeight: 22, marginBottom: 20 },
  chatButton: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', backgroundColor: '#48cee1', padding: 15, borderRadius: 10 },
  chatButtonText: { color: '#fff', fontSize: 18, marginLeft: 10 },
  loadingOverlay: { ...StyleSheet.absoluteFillObject, justifyContent: 'center', alignItems: 'center', backgroundColor: 'rgba(255,255,255,0.5)' },
});

export default HelpScreen;
