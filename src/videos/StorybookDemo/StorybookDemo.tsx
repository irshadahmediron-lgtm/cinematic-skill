import React from "react";
import { StoryVideo } from "../../storybook/StoryVideo";
import { DEMO_STORY } from "./story";

export const StorybookDemo: React.FC = () => <StoryVideo story={DEMO_STORY} />;
