import React from "react";
import Svg, { Path, Circle, Rect, G } from "react-native-svg";
import { COLORS } from "../../theme/tokens";

/**
 * Custom In-House Suxess SVG Icon Set
 * - Consistent 24x24 grid
 * - Chunky, rounded, FILLED silhouette + secondary offset duotone shape in a brand tint
 * - 2.5px rounded strokes/joins where needed; zero stock Lucide / FontAwesome / Ionicons
 */
export function resolveSubjectIconName(subjectName = "") {
  const s = subjectName.toLowerCase();
  if (s.includes("math") || s.includes("account") || s.includes("econom") || s.includes("commerce")) return "maths";
  if (s.includes("english") || s.includes("literat") || s.includes("writing") || s.includes("communicat")) return "english";
  if (s.includes("physic") || s.includes("chemis") || s.includes("biolog") || s.includes("science") || s.includes("agric")) return "sciences";
  if (s.includes("french") || s.includes("arabic") || s.includes("yoruba") || s.includes("hausa") || s.includes("igbo") || s.includes("language")) return "languages";
  if (s.includes("code") || s.includes("python") || s.includes("javascript") || s.includes("react") || s.includes("computer") || s.includes("ict") || s.includes("digital") || s.includes("data")) return "coding";
  if (s.includes("waec") || s.includes("jamb") || s.includes("neco") || s.includes("utme") || s.includes("exam")) return "exam-prep";
  return "book";
}

const SuxessIcon = ({
  name = "home",
  size = 24,
  color = COLORS.ink,
  accentColor = COLORS.yellow,
  style,
}) => {
  const renderGlyph = () => {
    switch (name) {
      case "home":
        return (
          <G>
            {/* Offset duotone roof accent */}
            <Path
              d="M4 11.2L12 4.5L20 11.2V19.5C20 20.6 19.1 21.5 18 21.5H6C4.9 21.5 4 20.6 4 19.5V11.2Z"
              fill={accentColor}
              opacity={0.38}
              transform="translate(1.2, 1)"
            />
            <Path
              d="M3.4 10.6L11.1 3.9C11.6 3.4 12.4 3.4 12.9 3.9L20.6 10.6C21.1 11 21.3 11.7 21.3 12.3V19.2C21.3 20.5 20.3 21.5 19 21.5H14.8V15.8C14.8 14.8 14 14 13 14H11C10 14 9.2 14.8 9.2 15.8V21.5H5C3.7 21.5 2.7 20.5 2.7 19.2V12.3C2.7 11.7 2.9 11 3.4 10.6Z"
              fill={color}
            />
          </G>
        );

      case "requests":
        return (
          <G>
            <Rect x="6.5" y="4.5" width="14" height="17" rx="4" fill={accentColor} opacity={0.45} />
            <Rect x="3.5" y="2.5" width="14.5" height="18" rx="4" fill={color} />
            <Rect x="6.8" y="7" width="8" height="2.6" rx="1.3" fill={COLORS.white} />
            <Rect x="6.8" y="11.5" width="8" height="2.6" rx="1.3" fill={accentColor} />
            <Rect x="6.8" y="16" width="5.2" height="2.6" rx="1.3" fill={COLORS.white} />
          </G>
        );

      case "account":
        return (
          <G>
            <Circle cx="13.2" cy="8.2" r="4.6" fill={accentColor} opacity={0.5} />
            <Circle cx="11.5" cy="7.8" r="4.5" fill={color} />
            <Path
              d="M4 19.4C4 15.9 7.2 13.5 11.5 13.5C15.8 13.5 19 15.9 19 19.4C19 20.6 18 21.5 16.8 21.5H6.2C5 21.5 4 20.6 4 19.4Z"
              fill={color}
            />
            <Circle cx="17.5" cy="17.5" r="3.5" fill={accentColor} />
          </G>
        );

      case "search":
        return (
          <G>
            <Circle cx="11.5" cy="11.5" r="7.2" fill={accentColor} opacity={0.4} />
            <Path
              d="M10.8 4C14.6 4 17.6 7 17.6 10.8C17.6 12.3 17.1 13.7 16.3 14.8L20.4 18.9C21.1 19.6 21.1 20.8 20.4 21.5C19.7 22.2 18.5 22.2 17.8 21.5L13.7 17.4C12.8 17.8 11.8 18 10.8 18C7 18 4 14.6 4 10.8C4 7 7 4 10.8 4ZM10.8 7.2C8.8 7.2 7.2 8.8 7.2 10.8C7.2 12.8 8.8 14.4 10.8 14.4C12.8 14.4 14.4 12.8 14.4 10.8C14.4 8.8 12.8 7.2 10.8 7.2Z"
              fill={color}
            />
          </G>
        );

      case "tutor":
        return (
          <G>
            <Path d="M12 4.5L22 9.2L12 13.9L2 9.2L12 4.5Z" fill={color} />
            <Path
              d="M6.2 12.2V16.6C6.2 18.8 8.8 20.5 12 20.5C15.2 20.5 17.8 18.8 17.8 16.6V12.2L12 15L6.2 12.2Z"
              fill={accentColor}
            />
            <Path
              d="M20.2 10.2V16.2"
              stroke={color}
              strokeWidth={2.5}
              strokeLinecap="round"
            />
            <Circle cx="20.2" cy="17.2" r="1.8" fill={accentColor} />
          </G>
        );

      case "parent":
        return (
          <G>
            <Circle cx="8.8" cy="7.5" r="3.6" fill={color} />
            <Path
              d="M3 18.8C3 15.8 5.5 13.8 8.8 13.8C12.1 13.8 14.6 15.8 14.6 18.8C14.6 20 13.7 20.8 12.5 20.8H5.1C3.9 20.8 3 20 3 18.8Z"
              fill={color}
            />
            <Circle cx="16.6" cy="10.2" r="3" fill={accentColor} />
            <Path
              d="M13 19.2C13 16.9 14.6 15.4 17 15.4C19.4 15.4 21 16.9 21 19.2C21 20.1 20.3 20.8 19.4 20.8H14.6C13.7 20.8 13 20.1 13 19.2Z"
              fill={accentColor}
            />
          </G>
        );

      case "maths":
        return (
          <G>
            <Rect x="3" y="3" width="18" height="18" rx="5" fill={accentColor} opacity={0.35} />
            <Rect x="3" y="3" width="8.5" height="8.5" rx="3" fill={color} />
            <Rect x="12.5" y="12.5" width="8.5" height="8.5" rx="3" fill={accentColor} />
            <Path
              d="M7.25 5.4V9.1M5.4 7.25H9.1"
              stroke={COLORS.white}
              strokeWidth={2.2}
              strokeLinecap="round"
            />
            <Path
              d="M14.8 15.6H18.7M14.8 18.1H18.7"
              stroke={color}
              strokeWidth={2.2}
              strokeLinecap="round"
            />
          </G>
        );

      case "english":
        return (
          <G>
            <Rect x="5" y="3.5" width="15" height="18" rx="4" fill={accentColor} opacity={0.45} />
            <Rect x="3.5" y="2.5" width="14.5" height="18" rx="3.8" fill={color} />
            <Path
              d="M8.2 14.8L10.8 7.5L13.4 14.8M9 12.8H12.6"
              stroke={COLORS.white}
              strokeWidth={2.3}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </G>
        );

      case "sciences":
        return (
          <G>
            <Path
              d="M9.5 3.5H14.5V8.2L19.4 16.6C20.4 18.3 19.2 20.5 17.2 20.5H6.8C4.8 20.5 3.6 18.3 4.6 16.6L9.5 8.2V3.5Z"
              fill={color}
            />
            <Path
              d="M6.8 14.5H17.2L18.6 17C19.2 18.1 18.4 19.4 17.1 19.4H6.9C5.6 19.4 4.8 18.1 5.4 17L6.8 14.5Z"
              fill={accentColor}
            />
            <Path d="M8 3.5H16" stroke={color} strokeWidth={2.6} strokeLinecap="round" />
            <Circle cx="11" cy="16.5" r="1.3" fill={color} />
            <Circle cx="14.2" cy="17.6" r="1" fill={color} />
          </G>
        );

      case "languages":
        return (
          <G>
            <Rect x="9.5" y="8.5" width="12" height="10" rx="4" fill={accentColor} />
            <Path d="M18.5 18.5L20.5 21L15.5 18.5" fill={accentColor} />
            <Rect x="2.5" y="3.5" width="13" height="10.5" rx="4.2" fill={color} />
            <Path d="M5.5 14L3.5 17L9 14" fill={color} />
            <Circle cx="6.8" cy="8.8" r="1.2" fill={COLORS.white} />
            <Circle cx="10.8" cy="8.8" r="1.2" fill={COLORS.white} />
          </G>
        );

      case "coding":
        return (
          <G>
            <Rect x="3" y="4" width="18" height="15" rx="4" fill={color} />
            <Rect x="7" y="20" width="10" height="2.4" rx="1.2" fill={accentColor} />
            <Path
              d="M8.8 9.2L6.2 11.5L8.8 13.8M15.2 9.2L17.8 11.5L15.2 13.8M12.8 8.4L11.2 14.6"
              stroke={accentColor}
              strokeWidth={2.2}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </G>
        );

      case "exam-prep":
        return (
          <G>
            <Circle cx="12" cy="10.2" r="6.8" fill={color} />
            <Circle cx="12" cy="10.2" r="3.6" fill={accentColor} />
            <Path
              d="M8.5 15.8L7 21.5L12 19L17 21.5L15.5 15.8"
              fill={accentColor}
            />
          </G>
        );

      case "book":
        return (
          <G>
            <Path
              d="M4 5.5C4 4.1 5.1 3 6.5 3H18.5C19.6 3 20.5 3.9 20.5 5V18.5C20.5 19.9 19.4 21 18 21H6.5C5.1 21 4 19.9 4 18.5V5.5Z"
              fill={color}
            />
            <Path d="M13 3H17V11L15 9.4L13 11V3Z" fill={accentColor} />
            <Rect x="6.5" y="16.8" width="11.5" height="2.4" rx="1.2" fill={COLORS.white} />
          </G>
        );

      case "shield":
        return (
          <G>
            <Path
              d="M13 3.5L20 6.2V12.2C20 16.8 16.9 20.4 13 21.8C9.1 20.4 6 16.8 6 12.2V6.2L13 3.5Z"
              fill={accentColor}
              opacity={0.45}
            />
            <Path
              d="M11.5 2.8L19 5.8V11.8C19 16.6 15.8 20.4 11.5 21.8C7.2 20.4 4 16.6 4 11.8V5.8L11.5 2.8Z"
              fill={color}
            />
            <Path
              d="M8.4 12.2L10.6 14.4L14.8 9.8"
              stroke={accentColor}
              strokeWidth={2.6}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </G>
        );

      case "crown":
        return (
          <G>
            <Rect x="4.5" y="17.5" width="15" height="3" rx="1.5" fill={accentColor} />
            <Path
              d="M3.5 8.2L7.8 12L12 5.5L16.2 12L20.5 8.2L19 16H5L3.5 8.2Z"
              fill={color}
            />
            <Circle cx="12" cy="4.8" r="1.8" fill={accentColor} />
          </G>
        );

      case "calendar":
        return (
          <G>
            <Rect x="3.5" y="5" width="17" height="16" rx="4" fill={color} />
            <Path
              d="M3.5 9C3.5 6.8 5.3 5 7.5 5H16.5C18.7 5 20.5 6.8 20.5 9V10H3.5V9Z"
              fill={accentColor}
            />
            <Path d="M8 3.2V6.5M16 3.2V6.5" stroke={color} strokeWidth={2.5} strokeLinecap="round" />
            <Circle cx="8.8" cy="14" r="1.5" fill={COLORS.white} />
            <Circle cx="13" cy="14" r="1.5" fill={accentColor} />
            <Circle cx="16.5" cy="17.2" r="1.5" fill={COLORS.white} />
          </G>
        );

      case "chat":
        return (
          <G>
            <Path
              d="M8 8.5H18.5C20.2 8.5 21.5 9.8 21.5 11.5V16.5C21.5 18.2 20.2 19.5 18.5 19.5H17L19.2 22L14.2 19.5H8C6.3 19.5 5 18.2 5 16.5V11.5C5 9.8 6.3 8.5 8 8.5Z"
              fill={accentColor}
            />
            <Path
              d="M5.5 3.5H15.5C17.2 3.5 18.5 4.8 18.5 6.5V11.5C18.5 13.2 17.2 14.5 15.5 14.5H9.2L4.8 17.5L5.8 14.5H5.5C3.8 14.5 2.5 13.2 2.5 11.5V6.5C2.5 4.8 3.8 3.5 5.5 3.5Z"
              fill={color}
            />
            <Circle cx="8" cy="9" r="1.3" fill={COLORS.white} />
            <Circle cx="12.5" cy="9" r="1.3" fill={accentColor} />
          </G>
        );

      case "star":
        return (
          <G>
            <Path
              d="M12.8 3.6L15.4 8.6L21 9.5L17 13.4L17.9 19L12.8 16.3L7.7 19L8.6 13.4L4.6 9.5L10.2 8.6L12.8 3.6Z"
              fill={accentColor}
              opacity={0.45}
              transform="translate(1, 1)"
            />
            <Path
              d="M12 2.8L14.7 8.1L20.5 9L16.3 13.1L17.3 18.9L12 16.1L6.7 18.9L7.7 13.1L3.5 9L9.3 8.1L12 2.8Z"
              fill={color}
              stroke={color}
              strokeWidth={1.6}
              strokeLinejoin="round"
            />
          </G>
        );

      case "location":
        return (
          <G>
            <Circle cx="12" cy="20" r="3" fill={accentColor} opacity={0.55} />
            <Path
              d="M12 2.8C7.9 2.8 4.6 6.1 4.6 10.2C4.6 15.2 10.6 20.5 11.2 21C11.7 21.4 12.3 21.4 12.8 21C13.4 20.5 19.4 15.2 19.4 10.2C19.4 6.1 16.1 2.8 12 2.8Z"
              fill={color}
            />
            <Circle cx="12" cy="10" r="3.2" fill={accentColor} />
          </G>
        );

      case "online":
        return (
          <G>
            <Rect x="2.5" y="4.5" width="14.5" height="13.5" rx="3.8" fill={color} />
            <Path
              d="M17.5 9.2L21.5 6.8V15.8L17.5 13.4V9.2Z"
              fill={accentColor}
            />
            <Circle cx="9.8" cy="11.2" r="2.6" fill={accentColor} />
          </G>
        );

      case "notifications":
        return (
          <G>
            <Circle cx="12" cy="19.5" r="2.5" fill={accentColor} />
            <Path
              d="M12 3.2C8.4 3.2 5.8 5.9 5.8 9.5V13.6L4.1 15.8C3.5 16.6 4.1 17.8 5.1 17.8H18.9C19.9 17.8 20.5 16.6 19.9 15.8L18.2 13.6V9.5C18.2 5.9 15.6 3.2 12 3.2Z"
              fill={color}
            />
            <Circle cx="16.8" cy="6.2" r="3" fill={accentColor} />
          </G>
        );

      case "news":
        return (
          <G>
            <Path
              d="M4 9.5L17.5 4.2C18.4 3.8 19.5 4.5 19.5 5.5V17.5C19.5 18.5 18.4 19.2 17.5 18.8L4 13.5V9.5Z"
              fill={color}
            />
            <Rect x="5.5" y="13.5" width="4" height="6.5" rx="2" fill={accentColor} />
            <Circle cx="20" cy="11.5" r="2.2" fill={accentColor} />
          </G>
        );

      case "settings":
        return (
          <G>
            <Path
              d="M4 7.5H20M4 16.5H20"
              stroke={color}
              strokeWidth={2.8}
              strokeLinecap="round"
            />
            <Circle cx="9" cy="7.5" r="3.3" fill={accentColor} stroke={color} strokeWidth={2} />
            <Circle cx="15" cy="16.5" r="3.3" fill={accentColor} stroke={color} strokeWidth={2} />
          </G>
        );

      case "support":
        return (
          <G>
            <Path
              d="M5 13V11C5 7.1 8.1 4 12 4C15.9 4 19 7.1 19 11V13"
              stroke={color}
              strokeWidth={2.8}
              strokeLinecap="round"
            />
            <Rect x="3" y="11.5" width="4.5" height="7" rx="2.2" fill={accentColor} />
            <Rect x="16.5" y="11.5" width="4.5" height="7" rx="2.2" fill={accentColor} />
            <Path
              d="M18.5 18.2C18.5 19.9 16.2 21 13 21"
              stroke={color}
              strokeWidth={2.5}
              strokeLinecap="round"
            />
          </G>
        );

      case "wallet":
      case "bank":
        return (
          <G>
            <Rect x="3" y="6" width="18" height="14" rx="3.8" fill={color} />
            <Rect x="3" y="9" width="18" height="3" fill={accentColor} />
            <Circle cx="16.5" cy="15.2" r="2.2" fill={accentColor} />
          </G>
        );

      case "lock":
        return (
          <G>
            <Path
              d="M8 10V7.2C8 5 9.8 3.2 12 3.2C14.2 3.2 16 5 16 7.2V10"
              stroke={color}
              strokeWidth={2.8}
              strokeLinecap="round"
            />
            <Rect x="4.5" y="9.5" width="15" height="11.5" rx="4" fill={color} />
            <Circle cx="12" cy="15.2" r="2.2" fill={accentColor} />
          </G>
        );

      case "key":
        return (
          <G>
            <Circle cx="8.8" cy="12" r="5.2" fill={color} />
            <Circle cx="8.8" cy="12" r="2" fill={accentColor} />
            <Path
              d="M13.5 12H21M18 12V15.5M21 12V14.5"
              stroke={color}
              strokeWidth={2.8}
              strokeLinecap="round"
            />
          </G>
        );

      case "mail":
        return (
          <G>
            <Rect x="3" y="5" width="18" height="14" rx="3.8" fill={color} />
            <Path
              d="M4.5 7L12 12.6L19.5 7"
              stroke={accentColor}
              strokeWidth={2.6}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </G>
        );

      case "phone":
        return (
          <G>
            <Rect x="6" y="2.5" width="12" height="19" rx="3.5" fill={color} />
            <Circle cx="12" cy="17.8" r="1.6" fill={accentColor} />
            <Rect x="9" y="5.5" width="6" height="8.5" rx="1.5" fill={accentColor} opacity={0.45} />
          </G>
        );

      case "id-card":
        return (
          <G>
            <Rect x="2.5" y="5" width="19" height="14" rx="3.6" fill={color} />
            <Circle cx="8.2" cy="11.2" r="2.4" fill={accentColor} />
            <Rect x="13" y="9.2" width="5.8" height="2.2" rx="1.1" fill={COLORS.white} />
            <Rect x="13" y="13" width="4.2" height="2.2" rx="1.1" fill={accentColor} />
          </G>
        );

      case "clock":
        return (
          <G>
            <Circle cx="12" cy="12" r="9" fill={color} />
            <Circle cx="12" cy="12" r="6.6" fill={accentColor} opacity={0.22} />
            <Path
              d="M12 7.5V12.2L15.2 14.2"
              stroke={accentColor}
              strokeWidth={2.6}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </G>
        );

      case "delete":
        return (
          <G>
            <Path
              d="M6.2 7.5H17.8L16.9 19.2C16.8 20.4 15.8 21.2 14.6 21.2H9.4C8.2 21.2 7.2 20.4 7.1 19.2L6.2 7.5Z"
              fill={color}
            />
            <Rect x="4.5" y="4.8" width="15" height="2.8" rx="1.4" fill={accentColor} />
            <Path d="M9.8 3H14.2" stroke={color} strokeWidth={2.5} strokeLinecap="round" />
            <Path d="M10.4 11V17M13.6 11V17" stroke={COLORS.white} strokeWidth={2} strokeLinecap="round" />
          </G>
        );

      case "sign-out":
        return (
          <G>
            <Path
              d="M11 4H6.8C5.3 4 4 5.3 4 6.8V17.2C4 18.7 5.3 20 6.8 20H11"
              stroke={color}
              strokeWidth={2.8}
              strokeLinecap="round"
            />
            <Path
              d="M9.5 12H20M16.2 8L20.2 12L16.2 16"
              stroke={accentColor}
              strokeWidth={2.8}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </G>
        );

      case "check":
        return (
          <G>
            <Circle cx="12" cy="12" r="9.2" fill={accentColor} opacity={0.35} />
            <Path
              d="M6.8 12.5L10.4 16L17.4 8.5"
              stroke={color}
              strokeWidth={3}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </G>
        );

      case "alert":
        return (
          <G>
            <Path
              d="M10.4 4.2C11.1 2.9 12.9 2.9 13.6 4.2L20.8 17.4C21.5 18.7 20.6 20.2 19.2 20.2H4.8C3.4 20.2 2.5 18.7 3.2 17.4L10.4 4.2Z"
              fill={color}
            />
            <Path d="M12 9.2V13.4" stroke={accentColor} strokeWidth={2.6} strokeLinecap="round" />
            <Circle cx="12" cy="16.8" r="1.4" fill={accentColor} />
          </G>
        );

      case "send":
        return (
          <G>
            <Path
              d="M3.6 10.6L19.4 3.8C20.5 3.3 21.6 4.4 21.1 5.5L14.3 21.3C13.8 22.5 12.1 22.4 11.7 21.2L9.8 15.1L3.7 13.2C2.5 12.8 2.4 11.1 3.6 10.6Z"
              fill={color}
            />
            <Path d="M9.8 15.1L15.6 9.3" stroke={accentColor} strokeWidth={2.4} strokeLinecap="round" />
          </G>
        );

      case "copy":
        return (
          <G>
            <Rect x="8" y="3" width="12.5" height="14.5" rx="3.2" fill={accentColor} />
            <Rect x="3.5" y="6.5" width="12.5" height="14.5" rx="3.2" fill={color} />
          </G>
        );

      case "eye":
        return (
          <G>
            <Path
              d="M2.5 12C4.6 7.4 8 5.2 12 5.2C16 5.2 19.4 7.4 21.5 12C19.4 16.6 16 18.8 12 18.8C8 18.8 4.6 16.6 2.5 12Z"
              fill={color}
            />
            <Circle cx="12" cy="12" r="3.4" fill={accentColor} />
          </G>
        );

      case "eye-off":
        return (
          <G>
            <Path
              d="M2.5 12C4.6 7.4 8 5.2 12 5.2C16 5.2 19.4 7.4 21.5 12C19.4 16.6 16 18.8 12 18.8C8 18.8 4.6 16.6 2.5 12Z"
              fill={color}
              opacity={0.45}
            />
            <Path d="M4 4L20 20" stroke={color} strokeWidth={2.8} strokeLinecap="round" />
          </G>
        );

      case "arrow-left":
        return (
          <Path
            d="M19 12H5.5M11 6.2L5 12L11 17.8"
            stroke={color}
            strokeWidth={2.8}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        );

      case "arrow-right":
        return (
          <Path
            d="M5 12H18.5M13 6.2L19 12L13 17.8"
            stroke={color}
            strokeWidth={2.8}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        );

      case "chevron-right":
        return (
          <Path
            d="M9.5 6L15.5 12L9.5 18"
            stroke={color}
            strokeWidth={2.8}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        );

      case "chevron-down":
        return (
          <Path
            d="M6 9.5L12 15.5L18 9.5"
            stroke={color}
            strokeWidth={2.8}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        );

      case "chevron-up":
        return (
          <Path
            d="M6 14.5L12 8.5L18 14.5"
            stroke={color}
            strokeWidth={2.8}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        );

      case "close":
        return (
          <Path
            d="M6.8 6.8L17.2 17.2M17.2 6.8L6.8 17.2"
            stroke={color}
            strokeWidth={2.8}
            strokeLinecap="round"
          />
        );

      case "plus":
        return (
          <Path
            d="M12 5.5V18.5M5.5 12H18.5"
            stroke={color}
            strokeWidth={2.8}
            strokeLinecap="round"
          />
        );

      case "arrow-up-right":
        return (
          <Path
            d="M7 17L17 7M9.5 7H17V14.5"
            stroke={color}
            strokeWidth={2.4}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        );

      case "bell-outline":
        return (
          <G>
            <Path
              d="M12 3.8C8.8 3.8 6.4 6.2 6.4 9.5V13.4L4.7 15.6C4.2 16.3 4.7 17.2 5.6 17.2H18.4C19.3 17.2 19.8 16.3 19.3 15.6L17.6 13.4V9.5C17.6 6.2 15.2 3.8 12 3.8Z"
              stroke={color}
              strokeWidth={1.9}
              strokeLinejoin="round"
              fill="none"
            />
            <Path
              d="M9.8 17.6C10.1 18.9 11 19.8 12 19.8C13 19.8 13.9 18.9 14.2 17.6"
              stroke={color}
              strokeWidth={1.9}
              strokeLinecap="round"
              fill="none"
            />
          </G>
        );

      case "menu-lines":
        return (
          <Path
            d="M4.8 7.5H19.2M4.8 12H19.2M4.8 16.5H19.2"
            stroke={color}
            strokeWidth={2}
            strokeLinecap="round"
          />
        );

      case "article":
        return (
          <G>
            <Rect
              x="4.5"
              y="3.8"
              width="15"
              height="16.4"
              rx="3.4"
              stroke={color}
              strokeWidth={1.8}
              fill="none"
            />
            <Rect
              x="7.4"
              y="6.8"
              width="9.2"
              height="3.4"
              rx="1.2"
              fill={accentColor}
            />
            <Path
              d="M7.6 13H16.4M7.6 16H13.4"
              stroke={color}
              strokeWidth={1.8}
              strokeLinecap="round"
            />
          </G>
        );

      case "filter":
        return (
          <Path
            d="M4.5 7H19.5M7.5 12H16.5M10.5 17H13.5"
            stroke={color}
            strokeWidth={2.3}
            strokeLinecap="round"
          />
        );

      case "camera":
        return (
          <G>
            <Path
              d="M4 8.5C4 7.4 4.9 6.5 6 6.5H8L9.3 4.8C9.7 4.3 10.3 4 10.9 4H13.1C13.7 4 14.3 4.3 14.7 4.8L16 6.5H18C19.1 6.5 20 7.4 20 8.5V17.5C20 18.6 19.1 19.5 18 19.5H6C4.9 19.5 4 18.6 4 17.5V8.5Z"
              fill={color}
            />
            <Circle cx="12" cy="13" r="3.4" fill={accentColor} />
          </G>
        );

      default:
        return <Circle cx="12" cy="12" r="8" fill={color} />;
    }
  };

  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" style={style}>
      {renderGlyph()}
    </Svg>
  );
};

export default SuxessIcon;
