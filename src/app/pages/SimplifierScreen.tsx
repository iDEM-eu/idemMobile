import React, { useContext, useEffect, useState } from "react";
import { SafeAreaView, View, Text, TouchableOpacity, StyleSheet, Alert, ActivityIndicator } from "react-native";
import { Stack } from "expo-router";
import FeatherIcon from "@expo/vector-icons/Feather";
import { colorTheme } from "@styles/ColorTheme";
import Colors from "@styles/Colors";
import CustomTextInput from "@components/platform/CustomTextInput";
import { I18nContext } from "@app/_layout";
import { SimplifierProvider, useSimplifierSettings } from "@context/SimplifierContextProvider";
import { useLanguageSimplifier } from "@hooks/useLanguageSimplifier";

const SimplifierScreen = () => {
  const { i18n } = useContext(I18nContext);
  const themeColors = colorTheme();
  const { settings, updateProvider, updateEndpoint } = useSimplifierSettings();
  const { checkIdemHealth, warmupIdem } = useLanguageSimplifier();
  const [endpoint, setEndpoint] = useState(settings.idemEndpoint);
  const [isChecking, setIsChecking] = useState(false);

  useEffect(() => {
    setEndpoint(settings.idemEndpoint);
  }, [settings.idemEndpoint]);

  const options: Array<{ key: SimplifierProvider; title: string; subtitle: string }> = [
    {
      key: "capito",
      title: i18n("simplifier_capito_label"),
      subtitle: i18n("simplifier_capito_subtitle"),
    },
    {
      key: "idem",
      title: i18n("simplifier_idem_label"),
      subtitle: i18n("simplifier_idem_subtitle"),
    },
  ];

  const runHealthCheck = async (base?: string) => {
    setIsChecking(true);
    const healthy = await checkIdemHealth(base);
    setIsChecking(false);
    Alert.alert(
      healthy ? i18n("simplifier_health_ok_title", "Simplifier available") : i18n("simplifier_health_inactive_title", "Simplifier unavailable"),
      healthy
        ? `${i18n("simplifier_health_ok_message", "The iDEM simplifier endpoint responded successfully.")}\n${base || endpoint}`
        : `${i18n("simplifier_health_inactive_message")}\n${base || endpoint}`
    );
  };

  const handleSelectProvider = async (key: SimplifierProvider) => {
    await updateProvider(key);
    if (key === "idem") {
      warmupIdem(endpoint);
      Alert.alert(
        i18n("simplifier_health_prompt_title", "Check the iDEM endpoint?"),
        i18n("simplifier_health_prompt_message", "Do you want to check if the iDEM endpoint is reachable now?") + `\n${endpoint}`,
        [
          {
            text: i18n("simplifier_health_prompt_no", "No"),
            style: "cancel",
          },
          {
            text: i18n("simplifier_health_prompt_yes", "Yes, check"),
            onPress: () => runHealthCheck(endpoint),
          },
        ]
      );
    }
  };

  const handleEndpointBlur = async () => {
    await updateEndpoint(endpoint);
    if (settings.provider === "idem") {
      warmupIdem(endpoint);
    }
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: themeColors.background }]}>
      <Stack.Screen
        options={{
          title: i18n("simplifier_title"),
          headerStyle: { backgroundColor: themeColors.stackScreen },
          headerTitleStyle: { color: themeColors.text, fontWeight: "bold" },
          headerTintColor: themeColors.text,
        }}
      />

      <View style={styles.headerRow}>
        <FeatherIcon name="help-circle" size={22} color={Colors.lightBlue} />
        <Text style={[styles.heading, { color: themeColors.text }]}>{i18n("simplifier_heading")}</Text>
      </View>

      <Text style={[styles.subheading, { color: themeColors.mutedText || Colors.midGrey }]}>
        {i18n("simplifier_description")}
      </Text>

      <View style={styles.cardContainer}>
        {options.map((option, index) => {
          const selected = settings.provider === option.key;
          const isLast = index === options.length - 1;
          return (
            <TouchableOpacity
              key={option.key}
              style={[
                styles.optionRow,
                {
                  borderColor: selected ? Colors.lightBlue : themeColors.border,
                  backgroundColor: themeColors.card,
                  marginBottom: isLast ? 0 : 12,
                },
              ]}
              onPress={() => handleSelectProvider(option.key)}
              accessibilityLabel={option.title}
            >
              <View
                style={[
                  styles.radioOuter,
                  { borderColor: selected ? Colors.lightBlue : themeColors.border },
                ]}
              >
                {selected ? <View style={[styles.radioInner, { backgroundColor: Colors.lightBlue }]} /> : null}
              </View>
              <View style={styles.optionCopy}>
                <Text style={[styles.optionTitle, { color: themeColors.text }]}>{option.title}</Text>
                <Text style={[styles.optionSubtitle, { color: themeColors.mutedText || Colors.midGrey }]}>
                  {option.subtitle}
                </Text>
              </View>
            </TouchableOpacity>
          );
        })}
      </View>

      {settings.provider === "idem" && (
        <View style={styles.endpointSection}>
          <CustomTextInput
            label={i18n("simplifier_endpoint_label")}
            value={endpoint}
            onChangeText={setEndpoint}
            onBlur={handleEndpointBlur}
            placeholder={i18n("simplifier_endpoint_placeholder")}
            iconName="link-outline"
          />
          <Text style={[styles.helper, { color: themeColors.mutedText || Colors.midGrey }]}>
            {i18n("simplifier_endpoint_helper")}
          </Text>
          {isChecking && (
            <View style={{ flexDirection: "row", alignItems: "center", marginTop: 8 }}>
              <ActivityIndicator size="small" color={Colors.lightBlue} />
              <Text style={{ marginLeft: 8, color: themeColors.mutedText || Colors.midGrey }}>
                {i18n("simplifier_health_checking", "Checking endpoint...")}
              </Text>
            </View>
          )}
        </View>
      )}

      <Text style={[styles.helper, { color: themeColors.mutedText || Colors.midGrey }]}>
        {i18n("simplifier_scores_notice")}
      </Text>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 24,
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 8,
    marginTop: 10,
  },
  heading: {
    fontSize: 22,
    fontWeight: "700",
    marginLeft: 8,
  },
  subheading: {
    fontSize: 14,
    marginBottom: 16,
  },
  cardContainer: {
    marginBottom: 20,
  },
  optionRow: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderRadius: 14,
    padding: 14,
  },
  radioOuter: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  radioInner: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  optionCopy: {
    flex: 1,
  },
  optionTitle: {
    fontSize: 16,
    fontWeight: "700",
    marginBottom: 4,
  },
  optionSubtitle: {
    fontSize: 13,
    lineHeight: 18,
  },
  endpointSection: {
    marginBottom: 20,
  },
  helper: {
    fontSize: 13,
    lineHeight: 18,
    marginTop: 6,
  },
});

export default SimplifierScreen;
