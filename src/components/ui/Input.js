import React, { useState } from "react";
import { View, Text, TextInput, Pressable, StyleSheet } from "react-native";
import { COLORS, FONTS, RADII, SPACE } from "../../theme/tokens";
import SuxessIcon from "../icons/SuxessIcon";

const Input = ({
  label,
  placeholder,
  value,
  onChangeText,
  icon,
  secureTextEntry = false,
  multiline = false,
  keyboardType = "default",
  autoCapitalize = "sentences",
  maxLength,
  returnKeyType,
  onSubmitEditing,
  inputRef,
  error,
  rightElement,
  style,
}) => {
  const [focused, setFocused] = useState(false);
  const [hidden, setHidden] = useState(secureTextEntry);

  return (
    <View style={[styles.wrapper, style]}>
      {label ? <Text style={styles.label}>{label}</Text> : null}

      <View
        style={[
          styles.fieldBox,
          multiline && styles.multilineBox,
          focused && styles.fieldFocused,
          !!error && styles.fieldError,
        ]}
      >
        {icon ? (
          <View style={[styles.iconWrap, multiline && { marginTop: 4 }]}>
            <SuxessIcon
              name={icon}
              size={18}
              color={focused ? COLORS.ink : COLORS.inkMuted}
              accentColor={COLORS.yellow}
            />
          </View>
        ) : null}

        <TextInput
          ref={inputRef}
          style={[styles.input, multiline && styles.multilineInput]}
          placeholder={placeholder}
          placeholderTextColor={COLORS.placeholder}
          value={value}
          onChangeText={onChangeText}
          secureTextEntry={secureTextEntry ? hidden : false}
          multiline={multiline}
          keyboardType={keyboardType}
          autoCapitalize={autoCapitalize}
          maxLength={maxLength}
          returnKeyType={returnKeyType}
          onSubmitEditing={onSubmitEditing}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          cursorColor={COLORS.ink}
        />

        {secureTextEntry ? (
          <Pressable onPress={() => setHidden(!hidden)} style={styles.eyeBtn} hitSlop={8}>
            <SuxessIcon
              name={hidden ? "eye" : "eye-off"}
              size={19}
              color={COLORS.inkMuted}
              accentColor={COLORS.yellow}
            />
          </Pressable>
        ) : (
          rightElement
        )}
      </View>

      {error ? (
        <View style={styles.errorRow}>
          <SuxessIcon name="alert" size={14} color={COLORS.danger} accentColor={COLORS.white} />
          <Text style={styles.errorText}>{error}</Text>
        </View>
      ) : null}
    </View>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    marginBottom: SPACE.md,
  },
  label: {
    fontFamily: FONTS.bold,
    fontSize: 13,
    color: COLORS.inkSoft,
    marginBottom: 6,
    marginLeft: 2,
  },
  fieldBox: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.surface,
    borderRadius: RADII.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    minHeight: 54,
    paddingHorizontal: 16,
  },
  multilineBox: {
    minHeight: 96,
    alignItems: "flex-start",
    paddingVertical: 10,
  },
  fieldFocused: {
    borderColor: COLORS.yellowEdge,
    borderWidth: 1.5,
    backgroundColor: COLORS.white,
  },
  fieldError: {
    borderColor: COLORS.danger,
    backgroundColor: COLORS.dangerTint,
  },
  iconWrap: {
    marginRight: 10,
  },
  input: {
    flex: 1,
    fontFamily: FONTS.body,
    fontSize: 15.5,
    color: COLORS.ink,
    paddingVertical: 10,
  },
  multilineInput: {
    minHeight: 74,
    textAlignVertical: "top",
    paddingTop: 2,
  },
  eyeBtn: {
    padding: 6,
    marginLeft: 6,
  },
  errorRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginTop: 5,
    marginLeft: 2,
  },
  errorText: {
    fontFamily: FONTS.bold,
    fontSize: 12,
    color: COLORS.dangerEdge,
  },
});

export default Input;
