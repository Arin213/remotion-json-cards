import { z } from "zod";

/**
 * Every card is described by data. Nothing in the compositions below is
 * hard-coded copy: the render reads a JSON file, validates it against these
 * schemas, and fails loudly if a field is missing or the wrong type.
 *
 * Legal and editorial text arrives verbatim from a data source and is never
 * retyped in a component.
 */

export const ThemeSchema = z.object({
  bg: z.string().default("#0B0F14"),
  fg: z.string().default("#F2F5F7"),
  accent: z.string().default("#F97066"),
  muted: z.string().default("#8A97A6"),
  body: z.string().default("Georgia, 'Times New Roman', serif"),
  ui: z.string().default("Inter, system-ui, -apple-system, sans-serif"),
  mono: z.string().default("ui-monospace, SFMono-Regular, Menlo, monospace"),
});

const common = {
  id: z.string().min(1),
  /** Frames this card holds. 30 fps, so 240 = 8 s. */
  frames: z.number().int().positive(),
  /** Set true to keep this card out of the feature cut. */
  stripInFeatureCut: z.boolean().default(false),
};

/** A fixed text block: disclosure, legal note, source credit. */
export const TextCardSchema = z.object({
  type: z.literal("text"),
  ...common,
  label: z.string().default("DISCLOSURE"),
  title: z.string().min(1),
  lines: z.array(z.string().min(1)).min(1),
  credit: z.string().optional(),
});

/** A recap: heading plus ordered points. */
export const RecapCardSchema = z.object({
  type: z.literal("recap"),
  ...common,
  title: z.string().default("Previously"),
  items: z.array(z.string().min(1)).min(1),
});

/** A source and date lower-third, positioned over live footage. */
export const LowerThirdSchema = z.object({
  type: z.literal("lower-third"),
  ...common,
  source: z.string().min(1),
  detail: z.string().optional(),
});

/** The end card. */
export const EndCardSchema = z.object({
  type: z.literal("end-card"),
  ...common,
  headline: z.string().min(1),
  url: z.string().optional(),
});

export const CardSchema = z.discriminatedUnion("type", [
  TextCardSchema,
  RecapCardSchema,
  LowerThirdSchema,
  EndCardSchema,
]);

export const VideoSchema = z.object({
  title: z.string().min(1),
  /** 24 = cinematic, 30 = broadcast, 60 = social. Set once per project. */
  fps: z.union([z.literal(24), z.literal(30), z.literal(60)]).default(24),
  /** Strip recap and end cards so the episodes re-cut as one feature. */
  featureCut: z.boolean().default(false),
  theme: ThemeSchema.prefault({}),
  cards: z.array(CardSchema).min(1),
});

export type Theme = z.infer<typeof ThemeSchema>;
export type TextCard = z.infer<typeof TextCardSchema>;
export type RecapCard = z.infer<typeof RecapCardSchema>;
export type LowerThird = z.infer<typeof LowerThirdSchema>;
export type EndCard = z.infer<typeof EndCardSchema>;
export type Card = z.infer<typeof CardSchema>;
export type VideoProps = z.infer<typeof VideoSchema>;

/** Cards that survive a given cut, in order. */
export const activeCards = (props: VideoProps): Card[] =>
  props.featureCut ? props.cards.filter((c) => !c.stripInFeatureCut) : props.cards;

export const totalFrames = (props: VideoProps): number =>
  activeCards(props).reduce((sum, c) => sum + c.frames, 0);
