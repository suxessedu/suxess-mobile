import React, { useState, useEffect } from "react";
import { View, Text, Image, StyleSheet, Pressable, ScrollView } from "react-native";
import { COLORS, FONTS, RADII, SPACE } from "../theme/tokens";
import SuxessIcon, { resolveSubjectIconName } from "./icons/SuxessIcon";
import { getSubjectCover } from "../utils/subjectAssets";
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
          <SkeletonBar height={54} borderRadius={RADII.md} />
          <SkeletonBar height={54} borderRadius={RADII.md} />
          <SkeletonBar height={54} borderRadius={RADII.md} />
        </View>
      ) : (
        <ScrollView style={styles.listContainer} showsVerticalScrollIndicator={false}>
          {Object.entries(categories).map(([category, subjects]) => {
            const isOpen = expandedCategory === category;
            const thumbSource = getSubjectCover(`${category} ${(subjects || []).join(" ")}`);
            return (
              <View key={category} style={styles.categoryCard}>
                <Pressable
                  style={styles.categoryHeader}
                  onPress={() => toggleCategory(category)}
                >
                  <Image source={thumbSource} style={styles.categoryThumb} resizeMode="cover" />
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
    borderRadius: RADII.lg,
    backgroundColor: COLORS.surfaceCard,
    overflow: "hidden",
  },
  categoryHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 11,
    paddingHorizontal: 12,
    gap: 10,
  },
  categoryThumb: {
    width: 36,
    height: 36,
    borderRadius: 11,
    backgroundColor: COLORS.white,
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
    paddingHorizontal: 12,
    paddingBottom: 14,
    paddingTop: 4,
  },
});

export default SubjectPicker;
