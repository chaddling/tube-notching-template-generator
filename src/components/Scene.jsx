import { Canvas } from "@react-three/fiber";
import { OrbitControls, PerspectiveCamera } from "@react-three/drei";
import {
  Cylinder,
  OvalizedCylinder,
  IntersectionCurve,
  TaperedCylinder,
} from "./Geometry";
import { post_process } from "../utils/transforms";

export default function Scene({
  mainTube,
  cutTube,
  intersectionAngle = 90,
  rotationAngle = 0,
  offset = 0,
  intersectionCurve = [],
}) {
  const inputs = post_process(
    intersectionAngle,
    rotationAngle,
    offset,
    intersectionCurve,
  );

  return (
    <Canvas shadows>
      <PerspectiveCamera makeDefault position={[100, 100, 100]} />
      <OrbitControls />

      {/* Ambient Light for soft lighting */}
      <ambientLight intensity={0.5} />

      {/* Directional Light for depth */}
      <directionalLight position={[50, 50, 50]} intensity={2} castShadow />

      {/* Main tube */}
      {mainTube.profile == "cylindrical" && (
        <Cylinder inputs={mainTube} color="blue" show_axes={true} />
      )}
      {mainTube.profile == "tapered" && (
        <TaperedCylinder
          inputs={mainTube}
          color="blue"
          length={20}
          show_axes={true}
        />
      )}

      {/* Cut tube */}
      {cutTube.profile == "cylindrical" && (
        <Cylinder
          inputs={cutTube}
          length={200}
          intersection_angle={intersectionAngle}
          rotation_angle={rotationAngle}
          position={[0, 0, offset]}
          color="red"
          show_axes={false}
        />
      )}
      {cutTube.profile == "ovalized" && (
        <OvalizedCylinder
          inputs={cutTube}
          length={200}
          intersection_angle={intersectionAngle}
          rotation_angle={rotationAngle}
          position={[0, 0, offset]}
          color="red"
          show_axes={true}
        />
      )}

      {/* Intersection curve */}
      {intersectionCurve.length > 0 && (
        <IntersectionCurve inputs={inputs} color="green" />
      )}
    </Canvas>
  );
}
