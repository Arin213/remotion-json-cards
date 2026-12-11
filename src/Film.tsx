import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import type {
  Card,
  EndCard,
  LowerThird,
  RecapCard,
  TextCard,
  Theme,
  VideoProps,
} from "./schema";
import { activeCards } from "./schema";

const clamp01 = (n: number) => Math.max(0, Math.min(1, n));
const ramp = (f: number, from: number, len: number) => clamp01((f - from) / len);

/** Fade in over 8 frames, hold, fade out over 8. Nothing pops. */
const alpha = (local: number, total: number) =>
  Math.min(ramp(local, 0, 8), 1 - ramp(local, total - 8, 8));

const Grid: React.FC<{ theme: Theme }> = ({ theme }) => (
  <AbsoluteFill
    style={{
      background: `radial-gradient(120% 90% at 50% 0%, ${theme.bg} 0%, #05080B 100%)`,
    }}
  >
    <svg width="100%" height="100%" aria-hidden>
      <defs>
        <pattern id="dots" width="40" height="40" patternUnits="userSpaceOnUse">
          <circle cx="1" cy="1" r="1" fill="rgba(242,245,247,0.07)" />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill="url(#dots)" />
    </svg>
  </AbsoluteFill>
);

const Label: React.FC<{ theme: Theme; text: string }> = ({ theme, text }) => (
  <div
    style={{
      fontFamily: theme.ui,
      fontSize: 26,
      letterSpacing: 6,
      fontWeight: 700,
      color: theme.muted,
      marginBottom: 28,
    }}
  >
    {text}
  </div>
);

const TextCardView: React.FC<{ card: TextCard; theme: Theme; o: number }> = ({ card, theme, o }) => (
  <div style={{ opacity: o, maxWidth: 1320 }}>
    <Label theme={theme} text={card.label} />
    <div
      style={{
        fontFamily: theme.ui,
        fontSize: 64,
        fontWeight: 700,
        color: theme.fg,
        lineHeight: 1.15,
        marginBottom: 40,
      }}
    >
      {card.title}
    </div>
    {card.lines.map((line, i) => (
      <div
        key={i}
        style={{
          fontFamily: theme.body,
          fontSize: 46,
          lineHeight: 1.45,
          color: theme.fg,
          opacity: 0.92,
          marginBottom: 18,
        }}
      >
        {line}
      </div>
    ))}
    {card.credit ? (
      <div
        style={{
          fontFamily: theme.ui,
          fontSize: 26,
          color: theme.muted,
          marginTop: 44,
          borderTop: `1px solid ${theme.muted}44`,
          paddingTop: 18,
        }}
      >
        {card.credit}
      </div>
    ) : null}
  </div>
);

const RecapCardView: React.FC<{ card: RecapCard; theme: Theme; o: number }> = ({ card, theme, o }) => (
  <div style={{ opacity: o, width: 1180 }}>
    <Label theme={theme} text={card.title.toUpperCase()} />
    {card.items.map((item, i) => (
      <div key={i} style={{ display: "flex", gap: 26, marginBottom: 30 }}>
        <div
          style={{
            fontFamily: theme.mono,
            fontSize: 38,
            color: theme.accent,
            minWidth: 56,
            fontWeight: 700,
          }}
        >
          {String(i + 1).padStart(2, "0")}
        </div>
        <div style={{ fontFamily: theme.ui, fontSize: 44, lineHeight: 1.3, color: theme.fg }}>
          {item}
        </div>
      </div>
    ))}
  </div>
);

const LowerThirdView: React.FC<{ card: LowerThird; theme: Theme; o: number }> = ({
  card,
  theme,
  o,
}) => (
  <AbsoluteFill style={{ justifyContent: "flex-end", alignItems: "flex-start", padding: 120 }}>
    <div
      style={{
        opacity: o,
        background: "rgba(5,8,11,0.86)",
        borderLeft: `6px solid ${theme.accent}`,
        padding: "22px 34px",
        minWidth: 620,
      }}
    >
      <div style={{ fontFamily: theme.ui, fontSize: 40, fontWeight: 700, color: theme.fg }}>
        {card.source}
      </div>
      {card.detail ? (
        <div style={{ fontFamily: theme.mono, fontSize: 26, color: theme.muted, marginTop: 10 }}>
          {card.detail}
        </div>
      ) : null}
    </div>
  </AbsoluteFill>
);

const EndCardView: React.FC<{ card: EndCard; theme: Theme; o: number }> = ({ card, theme, o }) => (
  <div style={{ opacity: o, textAlign: "center" }}>
    <div style={{ fontFamily: theme.ui, fontSize: 78, fontWeight: 700, color: theme.fg }}>
      {card.headline}
    </div>
    {card.url ? (
      <div
        style={{
          fontFamily: theme.mono,
          fontSize: 34,
          color: theme.accent,
          marginTop: 30,
          letterSpacing: 2,
        }}
      >
        {card.url}
      </div>
    ) : null}
  </div>
);

const CardView: React.FC<{ card: Card; theme: Theme; f: number }> = ({ card, theme, f }) => {
  const o = alpha(f, card.frames);
  switch (card.type) {
    case "text":
      return <TextCardView card={card} theme={theme} o={o} />;
    case "recap":
      return <RecapCardView card={card} theme={theme} o={o} />;
    case "lower-third":
      return <LowerThirdView card={card} theme={theme} o={o} />;
    case "end-card":
      return <EndCardView card={card} theme={theme} o={o} />;
  }
};

/** Where the frame sits: which card is on screen and how far into it. */
export const locate = (props: VideoProps, frame: number) => {
  const cards = activeCards(props);
  let start = 0;
  for (const card of cards) {
    if (frame < start + card.frames) return { card, local: frame - start };
    start += card.frames;
  }
  return { card: cards[cards.length - 1], local: cards[cards.length - 1].frames - 1 };
};

export const Film: React.FC<VideoProps> = (props) => {
  const frame = useCurrentFrame();
  const { card, local } = locate(props, frame);

  return (
    <AbsoluteFill style={{ backgroundColor: props.theme.bg }}>
      <Grid theme={props.theme} />
      <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", padding: 120 }}>
        <CardView card={card} theme={props.theme} f={local} />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
