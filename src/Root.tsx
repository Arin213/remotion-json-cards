import React from "react";
import { Composition } from "remotion";
import { Film } from "./Film";
import { VideoSchema, totalFrames, type VideoProps } from "./schema";
import episode from "../content/episode.json";

/**
 * One composition, any episode. `defaultProps` is the JSON file; the duration
 * is derived from it so adding a card never leaves a render short or long.
 */
export const RemotionRoot: React.FC = () => (
  <Composition
    id="Cards"
    component={Film}
    durationInFrames={totalFrames(episode as VideoProps)}
    fps={24}
    width={1920}
    height={1080}
    schema={VideoSchema}
    defaultProps={episode as VideoProps}
    calculateMetadata={({ props }) => ({
      durationInFrames: totalFrames(props as VideoProps),
      fps: (props as VideoProps).fps,
    })}
  />
);
