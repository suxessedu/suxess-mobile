import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { COLORS, FONTS, SPACE } from "../../theme/tokens";
import DecoCard from "./DecoCard";
import Button from "./Button";
import SuxessIllustration from "../icons/SuxessIllustration";

const EmptyState = ({
  illustration = "empty-requests",
  tone = "cream",
  title,
  subtitle,
  actionLabel,
  onAction,
  style,
}) => {
  return (
    <DecoCard tone={tone} style={[styles.card, style]}>
      <View style={styles.inner}>
        <SuxessIllustration variant={illustration} size={140} />
        <Text style={styles.title}>{title}</Text>
        {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
        {actionLabel && onAction ? (
          <Button
            title={actionLabel}
            onPress={onAction}
            style={{ marginTop: SPACE.md, alignSelf: "stretch" }}
          />
        ) : null}
      </View>
    </DecoCard>
  );
};

const styles = StyleSheet.create({
  card: {
    marginVertical: SPACE.md,
  },
  inner: {
    alignItems: "center",
    paddingVertical: SPACE.xs,
  },
  title: {
    fontFamily: FONTS.black,
    fontSize: 21,
    color: COLORS.ink,
    textAlign: "center",
    marginTop: SPACE.sm,
  },
  subtitle: {
    fontFamily: FONTS.body,
    fontSize: 14,
    color: COLORS.inkSoft,
    textAlign: "center",
    lineHeight: 21,
    marginTop: 6,
    maxWidth: 280,
  },
});

export default EmptyState;
