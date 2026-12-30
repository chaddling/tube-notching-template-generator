import { cos, sin, matrix, multiply, add, transpose } from "mathjs";

function rotate(theta, phi, v) {
  // Extrinsic rotation, R = Ry*Rz
  const m = matrix([
    [cos(phi) * cos(theta), -cos(phi) * sin(theta), sin(phi)],
    [sin(theta), cos(theta), 0],
    [-sin(phi) * cos(theta), sin(phi) * sin(theta), cos(phi)],
  ]);

  return multiply(v, transpose(m));
}

function translate(d, v) {
  // d = [dx, dy, dz]
  const w = Array.from({ length: v.size()[0] }, (_, i) => d);
  return add(v, w);
}

function post_process(theta, phi, d, v) {
  if (v.length == 0) {
    return [];
  }

  const theta_rad = (theta * Math.PI) / 180;
  const phi_rad = (phi * Math.PI) / 180;

  let w = rotate(theta_rad, phi_rad, v);
  w = translate([0, 0, d], w);

  return w._data;
}

export { post_process };
