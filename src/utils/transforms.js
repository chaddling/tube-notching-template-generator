import { cos, sin, matrix, multiply, add, transpose } from "mathjs";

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

function project(theta, phi, d, v) {
  // To project back to the y-aligned surface, we need to do the exact same
  // operation as in parametrizations::transform
  const thetaRad = (theta * Math.PI) / 180;
  const phiRad = (phi * Math.PI) / 180;

  const t = Array.from({ length: v.length }, (_, i) => [0, 0, -d]);
  const w = add(v, t);

  const m = matrix([
    [cos(thetaRad) * cos(phiRad), sin(thetaRad), -cos(thetaRad) * sin(phiRad)],
    [-sin(thetaRad) * cos(phiRad), cos(thetaRad), sin(thetaRad) * sin(phiRad)],
    [sin(phiRad), 0, cos(phiRad)],
  ]);

  const r = multiply(w, transpose(m));
  return r._data;
}

function unroll(intersecionCurve, cutTube) {
  let transformed;

  if (cutTube.profile == "cylindrical") {
    transformed = intersecionCurve.map((x) => [
      cutTube.r * Math.atan2(x[2], x[0]),
      x[1],
    ]);
    transformed.sort((i, j) => i[0] - j[0]);
  } else if (cutTube.profile == "ovalized") {
    transformed = intersecionCurve.map((x) => [Math.atan2(x[2], x[0]), x[1]]);
    transformed.sort((i, j) => i[0] - j[0]);

    const t0 = transformed[0][0];
    for (let i = 0; i < transformed.length; i++) {
      transformed[i][0] = ellipseArcLength(
        cutTube.a,
        cutTube.b,
        t0,
        transformed[i][0],
      );
    }
  }

  return transformed;
}

export { project, unroll, ellipseArcLength };
