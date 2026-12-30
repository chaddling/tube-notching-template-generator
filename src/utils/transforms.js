import { cos, sin, matrix, multiply, add } from "mathjs";

function ellipseArcLength(a, b, startAngle, endAngle, segments = 10000) {
  if (segments % 2 !== 0) segments += 1; // Simpson's rule requires an even count

  const speed = (t) => Math.hypot(a * Math.cos(t), b * Math.sin(t));
  const h = (endAngle - startAngle) / segments;

  let sum = speed(startAngle) + speed(endAngle);
  for (let i = 1; i < segments; i++) {
    const t = startAngle + i * h;
    sum += (i % 2 === 0 ? 2 : 4) * speed(t);
  }
  return (h / 3) * sum;
}

function rotate(theta, phi, v) {
  // Extrinsic rotation, R = Ry*Rz
  const m = matrix([
    [cos(phi) * cos(theta), -cos(phi) * sin(theta), sin(phi)],
    [sin(theta), cos(theta), 0],
    [-sin(phi) * cos(theta), sin(phi) * sin(theta), cos(phi)],
  ]);

  return multiply(v, m);
}

function translate(d, v) {
  // d = [dx, dy, dz]
  const w = Array.from({ length: v.size()[0] }, (_, i) => d);
  return add(v, w);
}

function project(theta, phi, d, v) {
  const theta_rad = (theta * Math.PI) / 180;
  const phi_rad = (phi * Math.PI) / 180;

  let w = rotate(theta_rad, phi_rad, v);
  w = translate([0, 0, d], w);

  return w._data;
}

function unroll(intersection_curve, cut_tube) {
  let transformed;

  if (cut_tube.profile == "cylindrical") {
    transformed = intersection_curve.map((x) => [
      cut_tube.r * Math.atan2(x[2], x[0]),
      x[1],
    ]);
    transformed.sort((i, j) => i[0] - j[0]);
  } else if (cut_tube.profile == "ovalized") {
    transformed = intersection_curve.map((x) => [Math.atan2(x[2], x[0]), x[1]]);
    transformed.sort((i, j) => i[0] - j[0]);

    const t0 = transformed[0][0];
    for (let i = 0; i < transformed.length; i++) {
      transformed[i][0] = ellipseArcLength(
        cut_tube.a,
        cut_tube.b,
        t0,
        transformed[i][0],
      );
    }
  }

  return transformed;
}

export { project, unroll, ellipseArcLength };
