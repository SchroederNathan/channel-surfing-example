import type { RowProps } from '@expo/ui';
import { contentShape, fixedSize, shapes } from '@expo/ui/swift-ui/modifiers';

// On iOS, omitting percentage width inside Form/Section/DisclosureGroup lets SwiftUI
// propagate the real row width proposal so flexible Spacers stretch edge-to-edge.
export const fullRowWidthStyle: RowProps['style'] = undefined;
export const fullRowWidthModifiers: RowProps['modifiers'] = undefined;
export const fullRowHitModifiers = [contentShape(shapes.rectangle())];
export const multilineTextModifiers = [fixedSize({ vertical: true })];
