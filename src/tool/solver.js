import { atan2, cos, sin, sqrt, pi } from "mathjs";

function parametric_curve({ r, a, b, theta, phi, d, n_samples }) {
  const theta_rad = (pi * theta) / 180; // Intersection angle
  const phi_rad = (pi * phi) / 180; // Rotation angle

  // The + branch prints the correctly oriented miter curve
  // but the - branch "looks correct" on React Three
  // Another case is when the two closed branches meet and form a single one, 
  // in that case both + and - branches are needed
  function v(u) {
    return (
      (a * cos(theta_rad) * cos(u) - d * sin(phi_rad)) / sin(theta_rad) +
      sqrt(
        r ** 2 -
          (d * cos(phi_rad)) ** 2 -
          (b * sin(u)) ** 2 -
          2 * b * d * cos(phi_rad) * sin(u),
      ) /
        sin(theta_rad)
    );
  }

  // Geometric angle from -pi to pi
  // When we have a circle (a=b), the parametric angle and the geometric angle are the same.
  let u = Array.from(
    { length: n_samples },
    (_, i) => -pi + (2 * pi * i) / n_samples,
  );

  // In case of ellipse, we map the geometric angle to parametric angle
  if(a != b){
    u = u.map(x => atan2(b*sin(x), a*cos(x)))

  }

  return u.map((x) => [a * cos(x), v(x), b * sin(x)]);
}

export function solve_intersection(
  cutTubeProfile,
  mainTubeInputs,
  cutTubeInputs,
  intersectionAngle,
  rotationAngle,
  offset,
) {
  {
    /* Non-tapered cases can be solved exactly */
  }
  let a, b;
  const r = mainTubeInputs.Diameter / 2;

  if (cutTubeProfile == "cylindrical") {
    a = cutTubeInputs.Diameter / 2;
    b = cutTubeInputs.Diameter / 2;
  } else if (cutTubeProfile == "ovalized") {
    a = cutTubeInputs.Width / 2;
    b = cutTubeInputs.Length / 2;
  } else {
    /* Raise error */
  }

  return parametric_curve({
    r: r,
    a: a,
    b: b,
    theta: intersectionAngle,
    phi: rotationAngle,
    d: offset,
    n_samples: 1000,
  });
}
