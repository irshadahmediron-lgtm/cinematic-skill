import React from "react";
import { ThreeCanvas } from "@remotion/three";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { useThree } from "@react-three/fiber";
import { Chip, Grain, Vignette } from "../../components/fx";
import { Buffalo, Courtyard, Person3D } from "./three/actors";

const LookAt: React.FC<{ to: [number, number, number] }> = ({ to }) => {
  const camera = useThree((s) => s.camera);
  camera.lookAt(...to);
  return null;
};

export const BhainsStyleTest: React.FC = () => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const camX = Math.sin(frame / 40) * 0.25;
  return (
    <AbsoluteFill style={{ background: "linear-gradient(180deg, #7cc4f2 0%, #b9e2fb 45%, #f6e8c8 75%)" }}>
      <ThreeCanvas
        width={width}
        height={height}
        shadows
        camera={{ fov: 36, position: [camX, 2.7, 12.3], near: 0.1, far: 100 }}
        gl={{ alpha: true, antialias: true }}
      >
        <LookAt to={[0, 2.35, 0]} />
        <hemisphereLight args={["#dff1ff", "#c9a57a", 1.1]} />
        <directionalLight
          position={[4, 8, 6]}
          intensity={2.4}
          color="#fff1d6"
          castShadow
          shadow-mapSize-width={2048}
          shadow-mapSize-height={2048}
          shadow-camera-left={-8}
          shadow-camera-right={8}
          shadow-camera-top={8}
          shadow-camera-bottom={-8}
          shadow-bias={-0.0005}
        />
        <ambientLight intensity={0.25} />
        <Courtyard frame={frame} />
        <Buffalo frame={frame} p={[0.4, 0, -0.1]} ry={0.42} splitGlow={1} />
        <Person3D who="chhotu" frame={frame} p={[-1.65, 0, 0.2]} ry={0.55} armL={0.9} armR={1.0} holdR="chara" look={[0.4, 0]} seed={1} />
        <Person3D who="bablu" frame={frame} p={[1.5, 0, 1.4]} ry={-0.5} armL={0.15} holdL="bucket" armR={0.1} look={[-0.4, 0]} seed={2} />
      </ThreeCanvas>
      <Vignette strength={0.35} />
      <Grain opacity={0.05} />
      <Chip at={-5} x={520} y={250} text="1 BHAINS, 2 BHAI" bg="#FFE44D" size={84} />
      <Chip at={-2} x={520} y={400} text="AJEEB BATWARA" bg="#E74C3C" color="#fff" size={70} rotate={2} />
    </AbsoluteFill>
  );
};
