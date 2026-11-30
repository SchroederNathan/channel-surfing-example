import { useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

// Thresholds tuned for standard iPhones (~393–440pt), iPhone Duo cover display
// (466×678pt / 678×466pt minus ~76pt system rail), iPhone Duo unfolded display
// (669×951pt / 951×669pt), and iPad.
const WIDE_USABLE_BREAKPOINT = 620;
const COMPACT_HEIGHT_BREAKPOINT = 720;

export function useAdaptiveLayout() {
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();

  const usableWidth = width - insets.left - insets.right;
  const isWide = usableWidth >= WIDE_USABLE_BREAKPOINT;
  const isCompactHeight = height < COMPACT_HEIGHT_BREAKPOINT;

  return {
    width,
    height,
    usableWidth,
    insets,
    isWide,
    isCompactHeight,
    maxContentWidth: 1080,
  };
}
