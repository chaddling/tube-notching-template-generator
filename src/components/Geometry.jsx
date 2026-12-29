import { Line } from "@react-three/drei";

export function Cylinder({
  inputs,
  length = 200,
  intersection_angle = 0,
  rotation_angle = 0,
  position = [0, 0, 0],
  color = "blue",
  show_axes = false,
}) {
  const radius = inputs["Diameter"] / 2;
  return (
    <mesh
      position={position}
      rotation={[
        0,
        (rotation_angle * Math.PI) / 180,
        (intersection_angle * Math.PI) / 180,
      ]}
      castShadow
    >
      <cylinderGeometry args={[radius, radius, length, 32]} />
      <meshStandardMaterial color={color} transparent opacity={0.5} />
      {show_axes && <axesHelper args={[100]} />}
    </mesh>
  );
}

export function OvalizedCylinder({
  inputs,
  length,
  intersection_angle,
  rotation_angle,
  position,
  color,
  show_axes = false,
}) {
  const a = inputs["Width"] / 2;
  const b = inputs["Length"] / 2;

  return (
    <mesh
      scale={[a, 1, b]}
      position={position}
      rotation={[
        0,
        (rotation_angle * Math.PI) / 180,
        (intersection_angle * Math.PI) / 180,
      ]}
      castShadow
    >
      <cylinderGeometry args={[1, 1, length, 32]} />
      <meshStandardMaterial color={color} transparent opacity={0.5} />
      {show_axes && <axesHelper args={[100]} scale={[1 / a, 1, 1 / b]} />}
    </mesh>
  );
}

export function TaperedCylinder({ inputs, color }) {
  const R_top = inputs["Diameter Top"] / 2;
  const L_top = inputs["Length Top"];
  const R_bot = inputs["Diameter Bottom"] / 2;
  const L_bot = inputs["Length Bottom"];
  const L_taper = inputs["Length"] - L_top - L_bot;

  return (
    <group>
      <mesh position={[0, L_bot / 2, 0]} castShadow>
        <cylinderGeometry args={[R_bot, R_bot, L_bot, 32]} />
        <meshStandardMaterial color={color} transparent opacity={0.5} />
      </mesh>
      <mesh position={[0, L_bot + L_taper / 2, 0]} castShadow>
        <cylinderGeometry args={[R_top, R_bot, L_taper, 32]} />
        <meshStandardMaterial color={color} transparent opacity={0.5} />
        <mesh position={[0, L_bot + L_taper + L_top / 2, 0]} castShadow>
          <cylinderGeometry args={[R_top, R_top, L_top, 32]} />
          <meshStandardMaterial color={color} transparent opacity={0.5} />
        </mesh>
      </mesh>
    </group>
  );
}

export function IntersectionCurve({
  inputs,
  intersection_angle,
  rotation_angle,
  position,
  color,
}) {
  /* NO ROTATIONS/DISPLACEMENTS if curve is computed from numerical algo */
  return (
    <mesh
      position={position}
      rotation={[0, (rotation_angle * Math.PI) / 180, (intersection_angle * Math.PI) / 180]}
      castShadow
    >
      <Line points={inputs} color={color} lineWidth={3} />
    </mesh>
  );
}
