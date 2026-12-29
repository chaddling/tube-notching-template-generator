import { atan2, cos, sin, sqrt, pi } from "mathjs";

// Add the solution for tapered main tube:
// 0. Outside of 0 < y < l, solve normally
// 1. Parametrize R(y) for 0 < y < l_tapered
// 2. At each y, computed the parametric curve solution for that R(y)
// and then compute the level set y=c of the curve
// 3. Merge the solutions at each level set, and merge the solution from
// outside of the tapered region

// Complexity: number of times we run would be N_level_set * N_samples,
// For each level set we have to run a search which is O(log(N_samples)),
// Should really try our best to get the level set solution as good as it can be (interpolate, then find intersection?)
// Also: unrolling the curve *might* be a bit messy?

function parametric_curve({ main_tube_r, cut_tube, theta, phi, d, n_samples }) {
  const r = main_tube_r;
  const a = cut_tube.a;
  const b = cut_tube.b;

  // The + branch prints the correctly oriented miter curve
  // but the - branch "looks correct" on React Three
  // Another case is when the two closed branches meet and form a single one,
  // in that case both + and - branches are needed
  function v(u) {
    return (
      (a * cos(theta) * cos(u) - d * sin(phi)) / sin(theta) +
      sqrt(
        r ** 2 -
          (d * cos(phi)) ** 2 -
          (b * sin(u)) ** 2 -
          2 * b * d * cos(phi) * sin(u),
      ) /
        sin(theta)
    );
  }

  // Geometric angle
  // When we have a circle (a=b), the parametric angle and the geometric angle are the same.
  let u = Array.from(
    { length: n_samples },
    (_, i) => -pi / 2 + (2 * pi * i) / n_samples,
  );

  // In case of ellipse, we map the geometric angle to parametric angle
  if (cut_tube.profile == "ovalized") {
    u = u.map((x) => atan2(b * sin(x), a * cos(x)));
  }

  let intersection = u
    .map((x) => [a * cos(x), v(x), b * sin(x)])
    .filter((x) => !Number.isNaN(x[1]));
  return intersection;
}

export default function solve_intersection(
  main_tube,
  cut_tube,
  intersectionAngle,
  rotationAngle,
  offset,
) {
  const theta = (pi * intersectionAngle) / 180;
  const phi = (pi * rotationAngle) / 180;

  if (main_tube.profile == "cylindrical") {
    return parametric_curve({
      main_tube_r: main_tube.r,
      cut_tube: cut_tube,
      theta: theta,
      phi: phi,
      d: offset,
      n_samples: 1000,
    });
  } else if (main_tube.profile == "tapered") {
    const n_samples = 100;
    const eps = 1e-2;
    const y = Array.from(
      { length: n_samples },
      (_, i) => (i * main_tube.l_taper) / n_samples,
    );

    // Tapered part
    let curve_tapered = [];
    for (let h of y) {
      let lvl_set = parametric_curve({
        main_tube_r: main_tube.r(h),
        cut_tube: cut_tube,
        theta: theta,
        phi: phi,
        d: offset,
        n_samples: 5000,
      });

      lvl_set = lvl_set.filter((x) => h <= x[0] && x[0] < h + eps);
      curve_tapered.push(...lvl_set);
    }

    curve_tapered.sort((a, b) => a[2] - b[2]);

    let curve_bot = parametric_curve({
      main_tube_r: main_tube.r_bot,
      cut_tube: cut_tube,
      theta: theta,
      phi: phi,
      d: offset,
      n_samples: 1000,
    });

    const curve = [...curve_tapered, ...curve_bot.filter((x) => x[0] < 0)];
    return curve;
  }
}
