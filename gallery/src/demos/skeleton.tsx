import { View } from "nsh";
import { ToneSkeleton } from "nsh-tone";

/**
 * Gallery demo for `skeleton` (ToneSkeleton): text lines, rounded card block,
 * circle avatar and pill/rect blocks.
 */
export function SkeletonDemo() {
  return (
    <View testID="demo-skeleton" style={{ flexDirection: "row", flexWrap: "wrap", gap: 14, alignItems: "flex-start" }}>
      <View style={{ width: 220, gap: 8 }}>
        <ToneSkeleton testID="demo-skeleton-lines" lines={3} />
      </View>
      <ToneSkeleton testID="demo-skeleton-card" variant="rounded" width={112} height={56} />
      <ToneSkeleton testID="demo-skeleton-circle" variant="circle" size={44} />
      <ToneSkeleton testID="demo-skeleton-rect" variant="rect" width={96} height={28} radius="md" />
    </View>
  );
}
