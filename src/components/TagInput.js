import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  TouchableOpacity,
} from "react-native";
import { COLORS } from "../constants/colors";
import { Ionicons } from "@expo/vector-icons";

const TagInput = ({ label, onTagsChange, placeholder = "e.g., Math, English" }) => {
  const [inputValue, setInputValue] = useState("");
  const [tags, setTags] = useState([]);

  const handleAddTag = () => {
    const trimmedInput = inputValue.trim();
    if (
      trimmedInput &&
      !tags.some((tag) => tag.toLowerCase() === trimmedInput.toLowerCase())
    ) {
      const newTags = [...tags, trimmedInput];
      setTags(newTags);
      onTagsChange(newTags.join(", "));
      setInputValue("");
    }
  };

  const handleRemoveTag = (tagToRemove) => {
    const newTags = tags.filter((tag) => tag !== tagToRemove);
    setTags(newTags);
    onTagsChange(newTags.join(", "));
  };

  return (
    <View style={styles.container}>
      {label && <Text style={styles.label}>{label}</Text>}
      <View style={styles.inputWrapper}>
        <TextInput
          style={styles.input}
          placeholder={placeholder}
          placeholderTextColor={COLORS.textPlaceholder}
          value={inputValue}
          onChangeText={setInputValue}
          onSubmitEditing={handleAddTag}
          cursorColor={COLORS.brandInk}
          selectionColor="rgba(255, 195, 0, 0.4)"
        />
        <TouchableOpacity style={styles.addButton} onPress={handleAddTag} activeOpacity={0.8}>
          <Text style={styles.addButtonText}>Add</Text>
        </TouchableOpacity>
      </View>
      <View style={styles.tagsContainer}>
        {tags.map((tag, index) => (
          <View key={index} style={styles.tag}>
            <Text style={styles.tagText}>{tag}</Text>
            <TouchableOpacity
              onPress={() => handleRemoveTag(tag)}
              style={styles.removeButton}
            >
              <Ionicons name="close" size={14} color={COLORS.textPrimary} />
            </TouchableOpacity>
          </View>
        ))}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { marginBottom: 15 },
  label: {
    fontSize: 13,
    fontWeight: "600",
    color: COLORS.textPrimary,
    marginBottom: 6,
    marginLeft: 2,
  },
  inputWrapper: {
    flexDirection: "row",
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: COLORS.border,
    height: 50,
  },
  input: {
    flex: 1,
    paddingHorizontal: 14,
    fontSize: 16,
    color: COLORS.textPrimary, // Explicit text color
  },
  addButton: {
    paddingHorizontal: 18,
    justifyContent: "center",
    backgroundColor: COLORS.brand,
    borderTopRightRadius: 10,
    borderBottomRightRadius: 10,
    borderLeftWidth: 1.5,
    borderLeftColor: COLORS.borderStrong,
  },
  addButtonText: {
    color: COLORS.brandInk,
    fontWeight: "700",
    fontSize: 14,
  },
  tagsContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    marginTop: 8,
  },
  tag: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.surfaceAlt,
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 12,
    marginRight: 6,
    marginBottom: 6,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  tagText: {
    color: COLORS.textPrimary,
    fontWeight: "600",
    fontSize: 13,
  },
  removeButton: {
    marginLeft: 6,
  },
});

export default TagInput;
