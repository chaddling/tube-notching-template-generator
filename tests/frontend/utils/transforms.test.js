import { describe, expect, it } from "vitest";
import { cos, sin, matrix, add, multiply, transpose } from "mathjs";
import {
  ellipseArcLength,
  project,
  unroll,
} from "../../../src/utils/transforms";

const NUM_DIGITS = 10;

describe("test_ellipseArcLength", () => {
  it("Unit circle circumference", () => {
    expect(ellipseArcLength(1, 1, 0, 2 * Math.PI)).toBeCloseTo(
      2 * Math.PI,
      NUM_DIGITS,
    );
  });

  it("Discrete symmetry (a, b) <=> (b, a)", () => {
    expect(ellipseArcLength(1, 2, 0, 2 * Math.PI)).toBeCloseTo(
      ellipseArcLength(2, 1, 0, 2 * Math.PI),
      NUM_DIGITS,
    );
  });

  it("Rotation symmetry (0, 2pi) == (-pi/2, 3pi/2)", () => {
    expect(ellipseArcLength(1, 2, 0, 2 * Math.PI)).toBeCloseTo(
      ellipseArcLength(1, 2, -0.5 * Math.PI, 1.5 * Math.PI),
      NUM_DIGITS,
    );
  });
});

describe("test_project", () => {
  // Forward transformation: rotate first (R = Ry*Rz) then translate.
  const Rz = (theta) => {
    const thetaRad = (theta * Math.PI) / 180;
    return matrix([
      [cos(thetaRad), -sin(thetaRad), 0],
      [sin(thetaRad), cos(thetaRad), 0],
      [0, 0, 1],
    ]);
  };

  const Ry = (phi) => {
    const phiRad = (phi * Math.PI) / 180;
    return matrix([
      [cos(phiRad), 0, sin(phiRad)],
      [0, 1, 0],
      [-sin(phiRad), 0, cos(phiRad)],
    ]);
  };

  it("Undoes forward transformation", () => {
    const theta = 54;
    const phi = 23;
    const d = 2;

    const v = [[0, 1, 0]];
    let forward;
    forward = multiply(v, transpose(Rz(theta)));
    forward = multiply(forward, transpose(Ry(phi)));
    forward = add(forward, [[0, 0, d]]);

    const backward = project(theta, phi, d, forward._data);
    backward[0].forEach((x, i) => expect(x).toBeCloseTo(v[0][i], NUM_DIGITS));
  });
});

describe("test_unroll", () => {
  const data = [
    [-1, 2, -1],
    [0, 3, 1],
    [1, 8, 1],
    [1, 4, 0],
  ];

  const args = [
    { profile: "cylindrical", r: 1.0 },
    { profile: "ovalized", a: 1.0, b: 2.0 },
  ];

  for (const arg of args) {
    it(`${arg.profile} unroll returns array sorted in its first component`, () => {
      const transformed = unroll(data, arg);

      for (let i = 1; i < transformed.length; i++) {
        expect(transformed[i][0]).toBeGreaterThanOrEqual(transformed[i - 1][0]);
      }
    });
  }
});
