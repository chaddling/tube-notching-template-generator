import { Line } from "@react-three/drei";

export function Cylinder({
  inputs,
  length = 200,
  intersectionAngle = 0,
  rotationAngle = 0,
  position = [0, 0, 0],
  color = "blue",
  show_axes = false,
}) {
  return (
    <mesh
      position={position}
      rotation={[
        0,
        (rotationAngle * Math.PI) / 180,
        (intersectionAngle * Math.PI) / 180,
      ]}
      castShadow
    >
      <cylinderGeometry args={[inputs.r, inputs.r, length, 32]} />
      <meshStandardMaterial color={color} transparent opacity={0.5} />
      {show_axes && <axesHelper args={[100]} />}
    </mesh>
  );
}

export function OvalizedCylinder({
  inputs,
  length,
  intersectionAngle,
  rotationAngle,
  position,
  color,
  show_axes = false,
}) {
  return (
    <mesh
      scale={[inputs.a, 1, inputs.b]}
      position={position}
      rotation={[
        0,
        (rotationAngle * Math.PI) / 180,
        (intersectionAngle * Math.PI) / 180,
      ]}
      castShadow
    >
      <cylinderGeometry args={[1, 1, length, 32]} />
      <meshStandardMaterial color={color} transparent opacity={0.5} />
      {show_axes && (
        <axesHelper args={[100]} scale={[1 / inputs.a, 1, 1 / inputs.b]} />
      )}
    </mesh>
  );
}

export function TaperedCylinder({ inputs, color, length, show_axes }) {
  const lTop = length;
  const lBot = length;

  return (
    <group>
      <mesh position={[0, -0.5 * lBot, 0]} castShadow>
        <cylinderGeometry args={[inputs.r_bot, inputs.r_bot, lBot, 32]} />
        <meshStandardMaterial color={color} transparent opacity={0.5} />
      </mesh>
      <mesh position={[0, 0.5 * inputs.l_taper, 0]} castShadow>
        <cylinderGeometry
          args={[inputs.r_top, inputs.r_bot, inputs.l_taper, 32]}
        />
        <meshStandardMaterial color={color} transparent opacity={0.5} />
        <mesh position={[0, 0.5 * inputs.l_taper + 0.5 * lTop, 0]} castShadow>
          <cylinderGeometry args={[inputs.r_top, inputs.r_top, lTop, 32]} />
          <meshStandardMaterial color={color} transparent opacity={0.5} />
        </mesh>
        {show_axes && <axesHelper args={[100]} />}
      </mesh>
    </group>
  );
}

export function IntersectionCurve({ inputs, color }) {
  /* NO ROTATIONS/DISPLACEMENTS if curve is computed from numerical algo */
  return (
    <mesh castShadow>
      <Line points={inputs} color={color} lineWidth={3} />
    </mesh>
  );
}
