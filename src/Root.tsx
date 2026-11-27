import "./fonts";
import { Composition } from "remotion";
import { Test } from "./videos/Test/Test";
import { ChaiPaheli } from "./videos/ChaiPaheli/ChaiPaheli";
import { DURATION as CHAI_DURATION } from "./videos/ChaiPaheli/timing";
import { BhainsStyleTest } from "./videos/BhainsBatwara/StyleTest";

// One folder per video in src/videos/<name>/, each registered here.
export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition id="Test" component={Test} durationInFrames={150} fps={30} width={1080} height={1920} />
      <Composition id="ChaiPaheli" component={ChaiPaheli} durationInFrames={CHAI_DURATION} fps={30} width={1080} height={1920} />
      <Composition id="BhainsStyleTest" component={BhainsStyleTest} durationInFrames={60} fps={30} width={1080} height={1920} />
    </>
  );
};
