import React from "react";
import { View, TouchableOpacity, Text } from "react-native";
import { Formik } from "formik";
import * as Yup from "yup";
import Modal from "react-native-modal";
import CustomTextInput from "@components/platform/CustomTextInput";
import { platformScreenStyles } from "@styles/SettingsStyles";
import { Ionicons } from "@expo/vector-icons";
import Colors from "@styles/Colors";
import { colorTheme } from "@styles/ColorTheme";
import Platform from "@customTypes/platform";

interface PlatformModalProps {
  isVisible: boolean;
  onClose: () => void;
  onSubmit: (values: { label: string; url: string }) => void;
  platforms: Platform[]; // Nuevas props para verificar duplicados
}

const PlatformModal: React.FC<PlatformModalProps> = ({
  isVisible,
  onClose,
  onSubmit,
  platforms,
}) => {
  const styles = platformScreenStyles();
  const themeColors = colorTheme();
  return (
    <Modal isVisible={isVisible}>
      <View style={[styles.modalContainer,{      backgroundColor: themeColors.card,}]}>
        <Formik
          initialValues={{ label: "", url: "" }}
          validationSchema={Yup.object({
            label: Yup.string()
              .required("Label is required")
              .test("unique-label", "Label already exists", function (value) {
                // Verificar si el label ya existe en la lista de plataformas
                return !platforms.some((platform) => platform.label === value);
              }),
            url: Yup.string()
              .matches(
                /(https?:\/\/[^\s]+)/gi,
                "Invalid URL: it must contain https:// or http://"
              )
              .required("URL is required")
              .test("unique-url", "URL already exists", function (value) {
                // Verificar si la URL ya existe en la lista de plataformas
                return !platforms.some((platform) => platform.url === value);
              }),
          })}
          onSubmit={(values, { resetForm }) => {
            onSubmit(values);
            resetForm();
          }}
        >
          {({
            handleChange,
            handleBlur,
            handleSubmit,
            values,
            errors,
            touched,
          }) => (
            <View style={styles.textInputContainer}>
              <Text style={styles.headerText}>
                Create a new platform {"\n"}
              </Text>
              <CustomTextInput
                label="Label"
                value={values.label}
                onChangeText={handleChange("label")}
                onBlur={handleBlur("label")}
                iconName={"pricetag"}
                errorMessage={touched.label && errors.label ? errors.label : ""}
              />
              <CustomTextInput
                label="URL"
                value={values.url}
                onChangeText={handleChange("url")}
                onBlur={handleBlur("url")}
                iconName={"link"}
                errorMessage={touched.url && errors.url ? errors.url : ""}
              />
              <View style={styles.buttonContainer}>
                <TouchableOpacity
                  style={[styles.icons, { backgroundColor: Colors.red }]}
                  onPress={onClose}
                >
                  <Ionicons
                    name="close-outline"
                    color={Colors.white}
                    size={30}
                  />
                </TouchableOpacity>
                <TouchableOpacity
                  style={[
                    styles.icons,
                    {
                      backgroundColor:
                        values.label &&
                        values.url &&
                        !errors.label &&
                        !errors.url
                          ? Colors.green
                          : Colors.grey,
                    },
                  ]}
                  onPress={handleSubmit as any}
                  disabled={
                    !values.label ||
                    !values.url ||
                    !!errors.label ||
                    !!errors.url
                  }
                >
                  <Ionicons
                    name="checkmark-outline"
                    color={Colors.white}
                    size={30}
                  />
                </TouchableOpacity>
              </View>
            </View>
          )}
        </Formik>
      </View>
    </Modal>
  );
};

export default PlatformModal;
