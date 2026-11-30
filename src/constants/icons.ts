import { Icon } from '@expo/ui';

export const AppIcons = {
  active: Icon.select({
    ios: 'checkmark.circle.fill',
    android: require('@expo/material-symbols/check_circle.xml'),
  }),
  channel: Icon.select({
    ios: 'arrow.triangle.2.circlepath',
    android: require('@expo/material-symbols/sync.xml'),
  }),
  refresh: Icon.select({
    ios: 'arrow.clockwise',
    android: require('@expo/material-symbols/refresh.xml'),
  }),
  reset: Icon.select({
    ios: 'arrow.uturn.backward',
    android: require('@expo/material-symbols/undo.xml'),
  }),
  download: Icon.select({
    ios: 'arrow.down.circle',
    android: require('@expo/material-symbols/download.xml'),
  }),
  reload: Icon.select({
    ios: 'arrow.counterclockwise.circle',
    android: require('@expo/material-symbols/restart_alt.xml'),
  }),
  info: Icon.select({
    ios: 'info.circle',
    android: require('@expo/material-symbols/info.xml'),
  }),
  copy: Icon.select({
    ios: 'doc.on.doc',
    android: require('@expo/material-symbols/content_copy.xml'),
  }),
  copied: Icon.select({
    ios: 'checkmark',
    android: require('@expo/material-symbols/check.xml'),
  }),
  warning: Icon.select({
    ios: 'exclamationmark.triangle.fill',
    android: require('@expo/material-symbols/warning.xml'),
  }),
  tv: Icon.select({
    ios: 'tv.fill',
    android: require('@expo/material-symbols/tv.xml'),
  }),
  star: Icon.select({
    ios: 'star',
    android: require('@expo/material-symbols/star.xml'),
  }),
  starFilled: Icon.select({
    ios: 'star.fill',
    android: require('@expo/material-symbols/star.xml'),
  }),
  chevronUp: Icon.select({
    ios: 'chevron.up',
    android: require('@expo/material-symbols/keyboard_arrow_up.xml'),
  }),
  chevronDown: Icon.select({
    ios: 'chevron.down',
    android: require('@expo/material-symbols/keyboard_arrow_down.xml'),
  }),
  go: Icon.select({
    ios: 'arrow.right.circle.fill',
    android: require('@expo/material-symbols/arrow_forward.xml'),
  }),
} as const;
