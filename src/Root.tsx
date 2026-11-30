import "./fonts";
import { Composition } from "remotion";
import { Test } from "./videos/Test/Test";
import { ChaiPaheli } from "./videos/ChaiPaheli/ChaiPaheli";
import { DURATION as CHAI_DURATION } from "./videos/ChaiPaheli/timing";
import { BhainsBatwara } from "./videos/BhainsBatwara/BhainsBatwara";
import { ChaiJaadu } from "./videos/ChaiJaadu/ChaiJaadu";
import { LomdiStyleTest } from "./videos/LomdiAngoor/StyleTest";
import { PaperRabbit } from "./videos/PaperRabbit/PaperRabbit";
import { SheruChintu } from "./videos/SheruChintu/SheruChintu";
import { StorybookDemo } from "./videos/StorybookDemo/StorybookDemo";
import { NakliNote } from "./videos/NakliNote/NakliNote";
import { TeenDarwaze } from "./videos/TeenDarwaze/TeenDarwaze";
import { GayabDus } from "./videos/GayabDus/GayabDus";
import { DURATION as GAYAB_DURATION } from "./videos/GayabDus/timing";
import { DURATION as DARWAZE_DURATION } from "./videos/TeenDarwaze/timing";
import { DURATION as NAKLI_DURATION } from "./videos/NakliNote/timing";
import { DEMO_STORY } from "./videos/StorybookDemo/story";
import { DURATION as SHERU_DURATION } from "./videos/SheruChintu/timing";
import { DURATION as JAADU_DURATION } from "./videos/ChaiJaadu/timing";
import { DURATION as BHAINS_DURATION } from "./videos/BhainsBatwara/timing";

// One folder per video in src/videos/<name>/, each registered here.
export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition id="Test" component={Test} durationInFrames={150} fps={30} width={1080} height={1920} />
      <Composition id="ChaiPaheli" component={ChaiPaheli} durationInFrames={CHAI_DURATION} fps={30} width={1080} height={1920} />
      <Composition id="BhainsBatwara" component={BhainsBatwara} durationInFrames={BHAINS_DURATION} fps={30} width={1080} height={1920} />
      <Composition id="ChaiJaadu" component={ChaiJaadu} durationInFrames={JAADU_DURATION} fps={30} width={1080} height={1920} />
      <Composition id="LomdiStyleTest" component={LomdiStyleTest} durationInFrames={60} fps={30} width={1080} height={1920} />
      <Composition id="PaperRabbit" component={PaperRabbit} durationInFrames={180} fps={30} width={1080} height={1920} />
      <Composition id="SheruChintu" component={SheruChintu} durationInFrames={SHERU_DURATION} fps={30} width={1080} height={1920} />
      <Composition id="StorybookDemo" component={StorybookDemo} durationInFrames={Math.round(DEMO_STORY.duration * 30)} fps={30} width={1080} height={1920} />
      <Composition id="NakliNote" component={NakliNote} durationInFrames={NAKLI_DURATION} fps={30} width={1080} height={1920} />
      <Composition id="TeenDarwaze" component={TeenDarwaze} durationInFrames={DARWAZE_DURATION} fps={30} width={1080} height={1920} />
      <Composition id="GayabDus" component={GayabDus} durationInFrames={GAYAB_DURATION} fps={30} width={1080} height={1920} />
    </>
  );
};
