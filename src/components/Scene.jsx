import { Canvas } from "@react-three/fiber";
import { OrbitControls, PerspectiveCamera } from "@react-three/drei";
import {
  Cylinder,
  OvalizedCylinder,
  IntersectionCurve,
  TaperedCylinder,
} from "./Geometry";

export default function Scene({
  mainTubeProfile,
  cutTubeProfile,
  mainTubeInputs,
  cutTubeInputs,
  intersectionAngle = 90,
  rotationAngle = 0,
  offset = 0,
  intersectionCurve = [[0, 0, 0]],
}) {
  return (
    <Canvas shadows>
      <PerspectiveCamera makeDefault position={[100, 100, 100]} />
      <OrbitControls />

      {/* Ambient Light for soft lighting */}
      <ambientLight intensity={0.5} />

      {/* Directional Light for depth */}
      <directionalLight position={[50, 50, 50]} intensity={2} castShadow />

      {/* Main tube */}
      {mainTubeProfile == "cylindrical" && (
        <Cylinder inputs={mainTubeInputs} color="blue" />
      )}
      {mainTubeProfile == "tapered" && (
        <TaperedCylinder inputs={mainTubeInputs} color="blue" />
      )}

      {/* Cut tube */}
      {cutTubeProfile == "cylindrical" && (
        <Cylinder
          inputs={cutTubeInputs}
          length={200}
          intersection_angle={intersectionAngle}
          rotation_angle={rotationAngle}
          position={[0, 0, offset]}
          color="red"
          show_axes={true}
        />
      )}
      {cutTubeProfile == "ovalized" && (
        <OvalizedCylinder
          inputs={cutTubeInputs}
          length={200}
          intersection_angle={intersectionAngle}
          rotation_angle={rotationAngle}
          position={[0, 0, offset]}
          color="red"
          show_axes={true}
        />
      )}

      {/* Intersection curve */}
      <IntersectionCurve
        inputs={intersectionCurve}
        intersection_angle={intersectionAngle}
        rotation_angle={rotationAngle}
        position={[0, 0, offset]}
        color="green"
      />
    </Canvas>
  );
}
