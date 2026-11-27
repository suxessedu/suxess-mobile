import React, { useState, useEffect } from "react";
import { View, Text, StyleSheet, Pressable, ScrollView } from "react-native";
import { COLORS, FONTS, RADII, SPACE } from "../theme/tokens";
import SuxessIcon, { resolveSubjectIconName } from "./icons/SuxessIcon";
import BottomSheet from "./ui/BottomSheet";
import Chip from "./ui/Chip";
import { SkeletonBar } from "./SkeletonLoader";
import { hapticSelect } from "../utils/haptics";
import api from "../services/api";

const SubjectPicker = ({
  visible,
  onClose,
  onSelectSubjects,
  selectedSubjects = [],
}) => {
  const [categories, setCategories] = useState({});
  const [loading, setLoading] = useState(true);
  const [expandedCategory, setExpandedCategory] = useState(null);
  const [localSelected, setLocalSelected] = useState([]);

  useEffect(() => {
    if (visible) {
      setLocalSelected(selectedSubjects);
      fetchSubjects();
    }
  }, [visible]);

  const fetchSubjects = async () => {
    try {
      setLoading(true);
      const response = await api.get("/common/subjects");
      const data = response.data || {};
      setCategories(data);
      const firstKey = Object.keys(data)[0];
      if (firstKey && !expandedCategory) {
        setExpandedCategory(firstKey);
      }
    } catch (error) {
      console.error("Failed to fetch subjects", error);
    } finally {
      setLoading(false);
    }
  };

  const toggleSubject = (subject) => {
    hapticSelect();
    setLocalSelected((prev) =>
      prev.includes(subject)
        ? prev.filter((s) => s !== subject)
        : [...prev, subject]
    );
  };

  const handleConfirm = () => {
    onSelectSubjects(localSelected);
    onClose();
  };

  const toggleCategory = (category) => {
    hapticSelect();
    setExpandedCategory(expandedCategory === category ? null : category);
  };

  return (
    <BottomSheet
      visible={visible}
      onClose={onClose}
      title="Pick Your Subjects"
      subtitle="Tap any subject you teach confidently."
      primaryAction={{
        label: `Save Subjects (${localSelected.length})`,
        onPress: handleConfirm,
      }}
    >
      {loading ? (
        <View style={{ gap: 10, paddingVertical: 8 }}>
          <SkeletonBar height={50} borderRadius={RADII.md} />
          <SkeletonBar height={50} borderRadius={RADII.md} />
          <SkeletonBar height={50} borderRadius={RADII.md} />
        </View>
      ) : (
        <ScrollView style={styles.listContainer} showsVerticalScrollIndicator={false}>
          {Object.entries(categories).map(([category, subjects]) => {
            const isOpen = expandedCategory === category;
            return (
              <View key={category} style={styles.categoryCard}>
                <Pressable
                  style={styles.categoryHeader}
                  onPress={() => toggleCategory(category)}
                >
                  <Text style={styles.categoryTitle}>{category}</Text>
                  <SuxessIcon
                    name={isOpen ? "chevron-up" : "chevron-down"}
                    size={18}
                    color={COLORS.inkSoft}
                  />
                </Pressable>

                {isOpen && (
                  <View style={styles.chipsWrap}>
                    {subjects.map((subject) => {
                      const active = localSelected.includes(subject);
                      return (
                        <Chip
                          key={subject}
                          label={subject}
                          icon={resolveSubjectIconName(subject)}
                          tone="yellow"
                          selected={active}
                          onPress={() => toggleSubject(subject)}
                        />
                      );
                    })}
                  </View>
                )}
              </View>
            );
          })}
        </ScrollView>
      )}
    </BottomSheet>
  );
};

const styles = StyleSheet.create({
  listContainer: {
    maxHeight: 360,
  },
  categoryCard: {
    marginBottom: SPACE.xs,
    borderWidth: 2,
    borderColor: COLORS.border,
    borderRadius: RADII.md,
    backgroundColor: COLORS.surface,
    overflow: "hidden",
  },
  categoryHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 13,
    paddingHorizontal: 14,
    backgroundColor: COLORS.surfaceMuted,
  },
  categoryTitle: {
    fontFamily: FONTS.extraBold,
    fontSize: 15,
    color: COLORS.ink,
    flex: 1,
  },
  chipsWrap: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    padding: 12,
    backgroundColor: COLORS.surface,
  },
});

export default SubjectPicker;
