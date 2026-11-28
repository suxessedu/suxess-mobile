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
import { hapticSelect, hapticTap } from "../../utils/haptics";

const CHART_PALETTES = {
  green: {
    cardBg: "#EFFBF3",
    stroke: COLORS.green,
    fillTop: COLORS.green,
    badgeBg: COLORS.white,
    badgeText: COLORS.greenEdge,
  },
  yellow: {
    cardBg: "#FFFBEB",
    stroke: COLORS.yellowEdge,
    fillTop: COLORS.yellow,
    badgeBg: COLORS.white,
    badgeText: TONES.yellow.subInk,
  },
  purple: {
    cardBg: "#F5F2FF",
    stroke: COLORS.purple,
    fillTop: COLORS.purple,
    badgeBg: COLORS.white,
    badgeText: COLORS.purpleEdge,
  },
  blue: {
    cardBg: "#EFF8FF",
    stroke: COLORS.blue,
    fillTop: COLORS.blue,
    badgeBg: COLORS.white,
    badgeText: COLORS.blueEdge,
  },
};

function buildSmoothWavePaths(points = [], width = 136, height = 42) {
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

/**
 * Airy Borderless Sparkline KPI Card (Suxess Assured box style — zero borders, soft pastel surface + corner swirl)
 */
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
  const pressed = useSharedValue(0);
  const gradId = `spark-${tone}-${label.replace(/\s+/g, "")}`;
  const { lineD, areaD } = buildSmoothWavePaths(points, 136, 42);

  const animStyle = useAnimatedStyle(() => ({
    transform: [{ scale: 1 - pressed.value * 0.02 }],
  }));

  return (
    <Pressable
      onPressIn={() => {
        pressed.value = withSpring(1, SPRINGS.snappy);
      }}
      onPressOut={() => {
        pressed.value = withSpring(0, SPRINGS.snappy);
      }}
      onPress={() => {
        hapticTap();
        onPress?.();
      }}
    >
      <Animated.View
        style={[
          styles.kpiCard,
          { backgroundColor: palette.cardBg },
          animStyle,
        ]}
      >
        {/* Subtle Suxess Assured corner loop */}
        <Svg width={72} height={72} viewBox="0 0 72 72" style={styles.kpiSwirl}>
          <Path
            d="M18 2C36 4 50 18 46 32C42 42 28 40 28 30C28 18 46 14 64 26"
            stroke={palette.stroke}
            strokeWidth={3.5}
            strokeLinecap="round"
            fill="none"
            opacity={0.14}
          />
        </Svg>

        <View style={styles.sparkWrap}>
          <Svg width="100%" height={42} viewBox="0 0 136 42" preserveAspectRatio="none">
            <Defs>
              <LinearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
                <Stop offset="0%" stopColor={palette.fillTop} stopOpacity="0.22" />
                <Stop offset="100%" stopColor={palette.fillTop} stopOpacity="0.0" />
              </LinearGradient>
            </Defs>
            <Path d={areaD} fill={`url(#${gradId})`} />
            <Path
              d={lineD}
              fill="none"
              stroke={palette.stroke}
              strokeWidth="2.2"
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
            <View style={[styles.trendBadge, { backgroundColor: palette.badgeBg }]}>
              <Text style={[styles.trendBadgeText, { color: palette.badgeText }]} numberOfLines={1}>
                {badge}
              </Text>
            </View>
          ) : null}
        </View>

        <Text style={styles.kpiLabel} numberOfLines={1}>
          {label}
        </Text>
      </Animated.View>
    </Pressable>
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
        <Svg width="100%" height="100%" viewBox="0 0 36 124" style={StyleSheet.absoluteFill}>
          <Defs>
            <ClipPath id={clipId}>
              <Rect x="0" y="0" width="36" height="124" rx="10" />
            </ClipPath>
          </Defs>
          <Rect x="0" y="0" width="36" height="124" rx="10" fill={COLORS.white} />
          {[0, 20, 40, 60, 80, 100, 120, 140].map((yPos) => (
            <Line
              key={yPos}
              x1="-8"
              y1={yPos}
              x2="44"
              y2={yPos - 28}
              stroke={COLORS.greenTint}
              strokeWidth="2.5"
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
                : "#DDF5E5",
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
    <View style={styles.weeklyCard}>
      <Svg width={130} height={120} viewBox="0 0 130 120" style={styles.weeklySwirl}>
        <Path
          d="M36 4C68 8 90 32 82 54C75 72 50 70 50 52C50 34 80 26 108 46"
          stroke={COLORS.green}
          strokeWidth={5}
          strokeLinecap="round"
          fill="none"
          opacity={0.12}
        />
      </Svg>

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
    </View>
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
    borderRadius: RADII.xl,
    padding: 15,
    justifyContent: "space-between",
    overflow: "hidden",
    position: "relative",
  },
  kpiSwirl: {
    position: "absolute",
    top: -6,
    right: -6,
  },
  sparkWrap: {
    width: "100%",
    height: 42,
    marginBottom: 6,
  },
  valueRow: {
    flexDirection: "row",
    alignItems: "center",
    flexWrap: "wrap",
    gap: 6,
  },
  bigValue: {
    fontFamily: FONTS.extraBold,
    fontSize: 25,
    color: COLORS.ink,
    lineHeight: 29,
  },
  trendBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: RADII.pill,
  },
  trendBadgeText: {
    fontFamily: FONTS.bold,
    fontSize: 10,
  },
  kpiLabel: {
    ...TYPE.caption,
    fontSize: 13,
    marginTop: 2,
  },
  weeklyCard: {
    backgroundColor: COLORS.surfaceCard,
    borderRadius: RADII.xl,
    padding: SPACE.lg,
    marginBottom: SPACE.md,
    overflow: "hidden",
    position: "relative",
  },
  weeklySwirl: {
    position: "absolute",
    top: -10,
    right: -10,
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
    backgroundColor: COLORS.white,
    borderRadius: RADII.pill,
    paddingHorizontal: 13,
    paddingVertical: 6,
  },
  totalText: {
    fontFamily: FONTS.extraBold,
    fontSize: 13.5,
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
    borderRadius: RADII.sm,
    paddingHorizontal: 8,
    paddingVertical: 4,
    alignItems: "center",
    zIndex: 20,
  },
  calloutTitle: {
    fontFamily: FONTS.bold,
    fontSize: 9,
    color: COLORS.inkSoft,
  },
  calloutValue: {
    fontFamily: FONTS.extraBold,
    fontSize: 10,
    color: COLORS.ink,
  },
  barTrack: {
    width: "100%",
    maxWidth: 36,
    height: 120,
    borderRadius: 10,
    overflow: "hidden",
    justifyContent: "flex-end",
  },
  barFill: {
    width: "100%",
    borderRadius: 10,
  },
  dayLabel: {
    fontFamily: FONTS.body,
    fontSize: 11,
    color: COLORS.inkMuted,
    marginTop: 7,
  },
  dayLabelActive: {
    fontFamily: FONTS.extraBold,
    color: COLORS.ink,
  },
});
