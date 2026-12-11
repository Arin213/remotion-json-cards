# remotion-json-cards

A props-driven card system for long-form films built in Remotion. Every graphic
on screen is a function of a JSON file: disclosure cards, recaps, source
lower-thirds and end cards. Rendered text is never hard-coded, so a legal or
editorial correction is a data edit, not a code change.

```
content/episode.json  ->  video
```

## What it does

- **Typed props.** `src/schema.ts` defines every card with zod. A missing or
  mistyped field fails at render time with the field name, not halfway through
  a 4K export.
- **JSON in, video out.** `content/episode.json` is the edit. Cards run in array
  order; each one declares its own duration in frames.
- **Toggleable modules.** Any card with `"stripInFeatureCut": true` disappears
  when the render is passed `{"featureCut": true}`. That is how episodes re-cut
  as one continuous feature without a second timeline.
- **Duration from data.** `calculateMetadata` derives the composition length by
  summing the cards, so adding a card never leaves a render short or long.
- **Verbatim text.** Lines render exactly as supplied, one string per line, no
  auto-wrapping of quoted material and no decorative motion over it.

## Run it

```bash
npm install
npm run studio                 # preview any JSON in the browser
npm run render                 # out/cards.mp4, 1920x1080, 24 fps
npm run render:feature         # same film with recap and end card stripped
npm run typecheck
```

For 4K, change `width`/`height` in `src/Root.tsx` to `3840`/`2160`, or pass
`--scale=2` to the render command. For a 29.97 or 30 fps delivery, set `fps` in
the JSON and it flows into the composition.

## The five questions

**1. How do you drive compositions from JSON so that copy edits need no code
change?**
`Film.tsx` receives `VideoProps` and switches on `card.type`. Nothing below that
point knows what the copy is. The JSON is imported as `defaultProps` and also
validated by the composition `schema`, so Studio shows a form per field and a
director can edit text without touching TypeScript.

**2. How would you sync card timing to a voice guide track?**
Each card carries an explicit `frames` value; the composition lays them out
sequentially. When the guide track arrives, the frame counts are measured from
the waveform rather than guessed -- see
[measure-timing](https://github.com/Arin213/measure-timing), which finds
sentence boundaries in a narration file and writes exactly these numbers. The
film and the audio then share one source of truth.

**3. How is the 4K render kept manageable on long timelines?**
Cards are independent components with no global animation state, so Remotion can
render them concurrently. Render only the segment you changed with
`--frames=START-END`, keep the export at the delivery resolution rather than
upscaling, and let the JSON hold frame counts so a change to one card never
re-times the rest of the film.

**4. How do you guarantee supplied text is rendered exactly?**
The schema takes `lines` as an array of strings and the component prints each
one without transformation. There is no text length rewriting, no ellipsis, and
no animation that could clip a legal phrase. A validator can be run over the JSON
in CI before a render is ever started.

**5. What happens when the episode set has to become one feature?**
One flag. `featureCut: true` filters out every card marked
`stripInFeatureCut`, and the total duration recomputes itself. No duplicate
project, no manual trims.

## Sample

`samples/cards.mp4` is the render of `content/episode.json`: a disclosure card, a
recap, a source lower-third and an end card, 22 seconds at 24 fps.
`samples/cards-feature-cut.mp4` is the same file rendered with
`--props=content/feature-cut.json`, 13 seconds, recap and end card gone.

## Licence

MIT.
