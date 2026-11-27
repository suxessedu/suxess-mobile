import React, { useRef, useState, useEffect, useCallback } from "react";
import {
  ScrollView,
  Keyboard,
  Platform,
  TextInput,
  Dimensions,
  StyleSheet,
} from "react-native";

/**
 * Solves keyboard blocking inputs on long forms across both Android (even with edgeToEdgeEnabled)
 * and iOS by dynamically tracking keyboard height, expanding bottom scroll padding, and
 * auto-scrolling focused TextInputs cleanly above the keyboard.
 */
const KeyboardSafeScrollView = ({
  children,
  contentContainerStyle,
  extraScrollHeight = 110,
  ...rest
}) => {
  const scrollRef = useRef(null);
  const scrollOffsetY = useRef(0);
  const [keyboardHeight, setKeyboardHeight] = useState(0);

  const scrollFocusedInputIntoView = useCallback(
    (kbHeight) => {
      const activeHeight = kbHeight ?? keyboardHeight;
      if (!activeHeight) return;

      const focusedInput = TextInput.State.currentlyFocusedInput
        ? TextInput.State.currentlyFocusedInput()
        : null;

      if (focusedInput && typeof focusedInput.measureInWindow === "function") {
        setTimeout(() => {
          focusedInput.measureInWindow((_x, y, _width, height) => {
            const windowHeight = Dimensions.get("window").height;
            const visibleLimit = windowHeight - activeHeight - 36;
            const inputBottom = y + height;

            if (inputBottom > visibleLimit && scrollRef.current) {
              const delta = inputBottom - visibleLimit + 48;
              scrollRef.current.scrollTo({
                y: Math.max(0, scrollOffsetY.current + delta),
                animated: true,
              });
            }
          });
        }, 80);
      }
    },
    [keyboardHeight]
  );

  useEffect(() => {
    const showEvent = Platform.OS === "ios" ? "keyboardWillShow" : "keyboardDidShow";
    const hideEvent = Platform.OS === "ios" ? "keyboardWillHide" : "keyboardDidHide";

    const showSub = Keyboard.addListener(showEvent, (e) => {
      const h = e.endCoordinates?.height || 300;
      setKeyboardHeight(h);
      scrollFocusedInputIntoView(h);
    });

    const hideSub = Keyboard.addListener(hideEvent, () => {
      setKeyboardHeight(0);
    });

    return () => {
      showSub.remove();
      hideSub.remove();
    };
  }, [scrollFocusedInputIntoView]);

  return (
    <ScrollView
      ref={scrollRef}
      keyboardShouldPersistTaps="handled"
      keyboardDismissMode={Platform.OS === "ios" ? "interactive" : "on-drag"}
      showsVerticalScrollIndicator={false}
      onScroll={(e) => {
        scrollOffsetY.current = e.nativeEvent.contentOffset.y;
      }}
      scrollEventThrottle={16}
      onTouchEnd={() => {
        if (keyboardHeight > 0) {
          scrollFocusedInputIntoView(keyboardHeight);
        }
      }}
      contentContainerStyle={[
        styles.baseContent,
        contentContainerStyle,
        keyboardHeight > 0 && {
          paddingBottom: keyboardHeight + extraScrollHeight,
        },
      ]}
      {...rest}
    >
      {children}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  baseContent: {
    flexGrow: 1,
  },
});

export default KeyboardSafeScrollView;
