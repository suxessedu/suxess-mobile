import React, { useState, useEffect } from "react";
import { View, Text, StyleSheet, Pressable } from "react-native";
import Svg, { Path, Defs, LinearGradient, Stop, Line, Rect, ClipPath } from "react-native-svg";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  useReducedMotion,
} from "react-native-reanimated";
import { COLORS, TONES, FONTS, RADII, SPACE, TYPE, SPRINGS } from "../../theme/tokens";
import Card from "./Card";
import { hapticSelect } from "../../utils/haptics";

const CHART_PALETTES = {
  green: {
    stroke: COLORS.green,
    fillTop: COLORS.green,
    badgeBg: COLORS.greenTint,
    badgeBorder: COLORS.greenBorder,
    badgeText: COLORS.greenEdge,
  },
  yellow: {
    stroke: COLORS.yellowEdge,
    fillTop: COLORS.yellow,
    badgeBg: COLORS.yellowTint,
    badgeBorder: COLORS.yellowBorder,
    badgeText: TONES.yellow.subInk,
  },
  purple: {
    stroke: COLORS.purple,
    fillTop: COLORS.purple,
    badgeBg: COLORS.purpleTint,
    badgeBorder: COLORS.purpleBorder,
    badgeText: COLORS.purpleEdge,
  },
  blue: {
    stroke: COLORS.blue,
    fillTop: COLORS.blue,
    badgeBg: COLORS.blueTint,
    badgeBorder: COLORS.blueBorder,
    badgeText: COLORS.blueEdge,
  },
};

/**
 * Generates a smooth cubic Bezier SVG path + closed area path from numeric points.
 */
function buildSmoothWavePaths(points = [], width = 132, height = 42) {
  const safe =
    Array.isArray(points) && points.length >= 2
      ? points.map((n) => Number(n) || 0)
      : [1, 2.2, 1.6, 2.8, 2.1, 3.4];

  const allZero = safe.every((v) => v === 0);
  const series = allZero ? [1.2, 2.0, 1.5, 2.4, 1.9, 2.9] : safe;

  const min = Math.min(...series);
  const max = Math.max(...series);
  const span = max - min || 1;
  const padTop = 7;
  const padBottom = 6;
  const usableH = height - padTop - padBottom;

  const coords = series.map((val, idx) => {
    const x = (idx / (series.length - 1)) * width;
    const norm = (val - min) / span;
    const y = padTop + usableH * (1 - norm);
    return { x, y };
  });

  let lineD = `M ${coords[0].x.toFixed(1)} ${coords[0].y.toFixed(1)}`;
  for (let i = 0; i < coords.length - 1; i++) {
    const curr = coords[i];
    const next = coords[i + 1];
    const ctrlX = ((curr.x + next.x) / 2).toFixed(1);
    lineD += ` C ${ctrlX} ${curr.y.toFixed(1)}, ${ctrlX} ${next.y.toFixed(1)}, ${next.x.toFixed(1)} ${next.y.toFixed(1)}`;
  }

  const areaD = `${lineD} L ${width} ${height} L 0 ${height} Z`;
  return { lineD, areaD };
}

export const SparklineKpiCard = ({
  label,
  value,
  suffix = "",
  badge,
  tone = "green",
  points,
  onPress,
}) => {
  const palette = CHART_PALETTES[tone] || CHART_PALETTES.green;
  const gradId = `spark-${tone}-${label.replace(/\s+/g, "")}`;
  const { lineD, areaD } = buildSmoothWavePaths(points, 136, 44);

  return (
    <Card onPress={onPress} padding={SPACE.sm + 2} radius={RADII.lg} style={styles.kpiCard}>
      <View style={styles.sparkWrap}>
        <Svg width="100%" height={44} viewBox="0 0 136 44" preserveAspectRatio="none">
          <Defs>
            <LinearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
              <Stop offset="0%" stopColor={palette.fillTop} stopOpacity="0.28" />
              <Stop offset="100%" stopColor={palette.fillTop} stopOpacity="0.0" />
            </LinearGradient>
          </Defs>
          <Path d={areaD} fill={`url(#${gradId})`} />
          <Path
            d={lineD}
            fill="none"
            stroke={palette.stroke}
            strokeWidth="2.8"
            strokeLinecap="round"
          />
        </Svg>
      </View>

      <View style={styles.valueRow}>
        <Text style={styles.bigValue} numberOfLines={1}>
          {value}
          {suffix}
        </Text>
        {badge ? (
          <View
            style={[
              styles.trendBadge,
              {
                backgroundColor: palette.badgeBg,
                borderColor: palette.badgeBorder,
              },
            ]}
          >
            <Text style={[styles.trendBadgeText, { color: palette.badgeText }]} numberOfLines={1}>
              {badge}
            </Text>
          </View>
        ) : null}
      </View>

      <Text style={styles.kpiLabel} numberOfLines={1}>
        {label}
      </Text>
    </Card>
  );
};

export const SparklineKpiGrid = ({ cards = [], onCardPress }) => {
  return (
    <View style={styles.gridWrap}>
      {cards.map((item) => (
        <View key={item.key || item.label} style={styles.gridCell}>
          <SparklineKpiCard
            label={item.label}
            value={item.value}
            suffix={item.suffix}
            badge={item.badge}
            tone={item.tone}
            points={item.points}
            onPress={() => onCardPress?.(item)}
          />
        </View>
      ))}
    </View>
  );
};

const BarColumn = ({ item, maxVal, isSelected, onSelect }) => {
  const reduceMotion = useReducedMotion();
  const rawRatio = maxVal > 0 ? item.value / maxVal : 0;
  // Give zero-hour days a subtle base pill height so the chart stays visually balanced
  const targetPct = item.value > 0 ? Math.max(0.24, rawRatio) : 0.14;
  const fillPct = useSharedValue(reduceMotion ? targetPct : 0.08);

  useEffect(() => {
    fillPct.value = withSpring(targetPct, SPRINGS.bouncy);
  }, [targetPct]);

  const fillAnimStyle = useAnimatedStyle(() => ({
    height: `${Math.round(fillPct.value * 100)}%`,
  }));

  const clipId = `hatch-${item.day}`;

  return (
    <Pressable
      onPress={() => {
        hapticSelect();
        onSelect();
      }}
      style={styles.barColumnWrap}
    >
      {isSelected && (
        <View style={styles.calloutBubble}>
          <Text style={styles.calloutTitle}>{item.fullDay || item.day}</Text>
          <Text style={styles.calloutValue}>
            {item.value > 0 ? `${item.value}h logged` : "0h logged"}
          </Text>
        </View>
      )}

      <View style={styles.barTrack}>
        {/* Diagonal Hatch Background inside Rounded Track */}
        <Svg width="100%" height="100%" viewBox="0 0 36 128" style={StyleSheet.absoluteFill}>
          <Defs>
            <ClipPath id={clipId}>
              <Rect x="0" y="0" width="36" height="128" rx="10" />
            </ClipPath>
          </Defs>
          <Rect x="0" y="0" width="36" height="128" rx="10" fill={COLORS.greenTint} />
          {[0, 18, 36, 54, 72, 90, 108, 126, 144].map((yPos) => (
            <Line
              key={yPos}
              x1="-8"
              y1={yPos}
              x2="44"
              y2={yPos - 28}
              stroke={COLORS.greenBorder}
              strokeWidth="1.6"
              opacity={0.55}
              clipPath={`url(#${clipId})`}
            />
          ))}
        </Svg>

        <Animated.View
          style={[
            styles.barFill,
            {
              backgroundColor: isSelected
                ? COLORS.yellow
                : item.value > 0
                ? COLORS.green
                : COLORS.greenSoft,
              borderColor: isSelected ? COLORS.yellowEdge : COLORS.greenEdge,
            },
            fillAnimStyle,
          ]}
        />
      </View>

      <Text style={[styles.dayLabel, isSelected && styles.dayLabelActive]}>
        {item.day}
      </Text>
    </Pressable>
  );
};

export const WeeklyActivityChart = ({
  title = "Weekly Analytics",
  total = 0,
  unit = "hrs",
  bars = [],
}) => {
  const safeBars =
    Array.isArray(bars) && bars.length === 7
      ? bars
      : [
          { day: "MON", fullDay: "Monday", value: 0 },
          { day: "TUE", fullDay: "Tuesday", value: 0 },
          { day: "WED", fullDay: "Wednesday", value: 0 },
          { day: "THU", fullDay: "Thursday", value: 0 },
          { day: "FRI", fullDay: "Friday", value: 0 },
          { day: "SAT", fullDay: "Saturday", value: 0 },
          { day: "SUN", fullDay: "Sunday", value: 0, isToday: true },
        ];

  const defaultIdx = Math.max(
    0,
    safeBars.findIndex((b) => b.isToday) !== -1
      ? safeBars.findIndex((b) => b.isToday)
      : safeBars.length - 1
  );
  const [selectedIdx, setSelectedIdx] = useState(defaultIdx);

  const maxVal = Math.max(...safeBars.map((b) => Number(b.value) || 0), 2);

  return (
    <Card style={styles.weeklyCard}>
      <View style={styles.weeklyHeader}>
        <View>
          <Text style={styles.weeklyOverline}>7-DAY ACTIVITY</Text>
          <Text style={styles.weeklyTitle}>{title}</Text>
        </View>
        <View style={styles.totalPill}>
          <Text style={styles.totalText}>
            {total} {unit}
          </Text>
        </View>
      </View>

      <View style={styles.barsRow}>
        {safeBars.map((bar, idx) => (
          <BarColumn
            key={`${bar.day}-${idx}`}
            item={bar}
            maxVal={maxVal}
            isSelected={selectedIdx === idx}
            onSelect={() => setSelectedIdx(idx)}
          />
        ))}
      </View>
    </Card>
  );
};

const styles = StyleSheet.create({
  gridWrap: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    rowGap: SPACE.sm,
    marginBottom: SPACE.md,
  },
  gridCell: {
    width: "48.4%",
  },
  kpiCard: {
    minHeight: 122,
    justifyContent: "space-between",
  },
  sparkWrap: {
    width: "100%",
    height: 44,
    marginBottom: 6,
  },
  valueRow: {
    flexDirection: "row",
    alignItems: "center",
    flexWrap: "wrap",
    gap: 6,
  },
  bigValue: {
    fontFamily: FONTS.black,
    fontSize: 26,
    color: COLORS.ink,
    lineHeight: 30,
  },
  trendBadge: {
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: RADII.pill,
    borderWidth: 1.5,
  },
  trendBadgeText: {
    fontFamily: FONTS.black,
    fontSize: 10,
  },
  kpiLabel: {
    ...TYPE.caption,
    fontSize: 13,
    marginTop: 2,
  },
  weeklyCard: {
    marginBottom: SPACE.md,
  },
  weeklyHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: SPACE.lg + 6,
  },
  weeklyOverline: {
    ...TYPE.overline,
    fontSize: 10,
  },
  weeklyTitle: {
    ...TYPE.h2,
  },
  totalPill: {
    backgroundColor: COLORS.yellowTint,
    borderWidth: 2,
    borderColor: COLORS.yellowBorder,
    borderRadius: RADII.pill,
    paddingHorizontal: 12,
    paddingVertical: 5,
  },
  totalText: {
    fontFamily: FONTS.black,
    fontSize: 14,
    color: COLORS.ink,
  },
  barsRow: {
    flexDirection: "row",
    alignItems: "flex-end",
    justifyContent: "space-between",
    gap: 6,
  },
  barColumnWrap: {
    flex: 1,
    alignItems: "center",
    position: "relative",
  },
  calloutBubble: {
    position: "absolute",
    top: -36,
    minWidth: 74,
    backgroundColor: COLORS.yellow,
    borderWidth: 2,
    borderColor: COLORS.yellowEdge,
    borderRadius: RADII.sm,
    paddingHorizontal: 7,
    paddingVertical: 3,
    alignItems: "center",
    zIndex: 20,
  },
  calloutTitle: {
    fontFamily: FONTS.bold,
    fontSize: 9,
    color: COLORS.inkSoft,
  },
  calloutValue: {
    fontFamily: FONTS.black,
    fontSize: 10,
    color: COLORS.ink,
  },
  barTrack: {
    width: "100%",
    maxWidth: 36,
    height: 124,
    borderRadius: 10,
    overflow: "hidden",
    justifyContent: "flex-end",
    borderWidth: 1.5,
    borderColor: COLORS.greenBorder,
  },
  barFill: {
    width: "100%",
    borderRadius: 9,
    borderTopWidth: 2,
  },
  dayLabel: {
    fontFamily: FONTS.bold,
    fontSize: 11,
    color: COLORS.inkMuted,
    marginTop: 7,
  },
  dayLabelActive: {
    fontFamily: FONTS.black,
    color: COLORS.ink,
  },
});
