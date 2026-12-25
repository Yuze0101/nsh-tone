import { signal, Text, token, View } from "nsh";
import { ToneIcon, ToneStickyActionBar } from "nsh-tone";

const muted = () => String(token("tone-ink-muted"));
const ink = () => String(token("tone-ink"));
const border = () => String(token("tone-border"));
const secondary = () => String(token("tone-ink-secondary"));

/**
 * Gallery demo for `sticky-action-bar` (ToneStickyActionBar): a static
 * commerce bar with reactive favorite/cart icon actions, a price summary and
 * two CTA buttons, plus a feedback readout and reset.
 */
export function StickyActionBarDemo() {
  const liked = signal(false);
  const cart = signal(2);
  const feedback = signal("Tap an action");

  return (
    <View testID="demo-sab-wrap" style={{ gap: 8, alignItems: "stretch" }}>
      <View
        style={{
          borderRadius: 16,
          borderWidth: 1,
          borderColor: border(),
          backgroundColor: String(token("tone-bg-subtle")),
          overflow: "hidden",
          paddingTop: 20,
        }}
      >
        <ToneStickyActionBar
          testID="demo-sab"
          position="static"
          locale="en"
          icons={[
            {
              id: "save",
              label: "Save",
              icon: "heart",
              active: liked(),
              onClick: () => {
                const next = !liked();
                liked.set(next);
                feedback.set(next ? "Saved to favorites" : "Removed from favorites");
              },
            },
            {
              id: "bag",
              label: "Bag",
              icon: "layers",
              badge: cart(),
              onClick: () => feedback.set(`Bag holds ${cart()} items`),
            },
          ]}
          summary={
            <Text style={{ fontSize: 14, fontWeight: 600, color: ink() }}>$24.00</Text>
          }
          secondaryAction={{
            label: "Add to Bag",
            onClick: () => {
              cart.update((n) => n + 1);
              feedback.set(`Added to bag (${cart()})`);
            },
          }}
          primaryAction={{
            label: "Buy Now",
            onClick: () => feedback.set(`Checkout started (${cart()} items)`),
          }}
        />
      </View>
      <Text testID="demo-sab-status" style={{ fontSize: 12, color: muted() }}>
        <Text style={{ fontSize: 12, color: ink() }}>{feedback()}</Text>
        {` · liked ${liked() ? "yes" : "no"} · bag ${cart()}`}
      </Text>
    </View>
  );
}
