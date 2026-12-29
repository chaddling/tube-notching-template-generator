import { jsPDF } from "jspdf";

// CHECK THIS calculation, it might be bad at large curvatures?
function ellipseArcLength(a, b, startAngle, endAngle, segments = 10000) {
  if (segments % 2 !== 0) segments += 1; // Simpson's rule requires an even count

  const speed = (t) => Math.hypot(a * Math.sin(t), b * Math.cos(t));
  const h = (endAngle - startAngle) / segments;

  let sum = speed(startAngle) + speed(endAngle);
  for (let i = 1; i < segments; i++) {
    const t = startAngle + i * h;
    sum += (i % 2 === 0 ? 2 : 4) * speed(t);
  }
  return (h / 3) * sum;
}

function drawBoundaries(doc, u_start, pv, perimeter, d) {
  doc.line(u_start, pv, u_start, pv + 100, "S");
  doc.line(u_start + perimeter, pv, u_start + perimeter, pv + 100, "S");
  doc.line(u_start, pv + 100, u_start + perimeter, pv + 100, "S");

  // pi/4 interval indicators
  doc.line(
    u_start + 0.25 * perimeter,
    pv - d,
    u_start + 0.25 * perimeter,
    pv + 100,
    "S",
  );
  doc.line(
    u_start + 0.5 * perimeter,
    pv,
    u_start + 0.5 * perimeter,
    pv + 100,
    "S",
  );
  doc.line(
    u_start + 0.75 * perimeter,
    pv - d,
    u_start + 0.75 * perimeter,
    pv + 100,
    "S",
  );
}

export default function generate_miter_curve(intersection_curve, cut_tube) {
  // Initialize jsPDF in portrait mode, millimeters, A4 paper
  const doc = new jsPDF({
    orientation: "portrait",
    unit: "mm",
    format: "a4",
  });

  doc.setDrawColor(0, 102, 204);
  doc.setLineWidth(0.5); // 0.5mm stroke width
  const u_start = 30;
  const v_start = 30;
  let perimeter;

  const increments = [];
  let transformed = [];

  if (cut_tube.profile == "cylindrical") {
    perimeter = 2 * Math.PI * cut_tube.r;

    transformed = intersection_curve.map((x) => [
      cut_tube.r * (Math.atan2(x[2], x[0]) + 0.5 * Math.PI),
      x[1],
    ]);
  } else if (cut_tube.profile == "ovalized") {
    perimeter = ellipseArcLength(cut_tube.a, cut_tube.b, 0, 2 * Math.PI);

    // Geometric angle
    let u = Array.from(
      { length: intersection_curve.length },
      (_, i) => -0.5 * Math.PI + (2 * Math.PI * i) / intersection_curve.length,
    );

    // Parametric angle
    u = u.map((x) =>
      Math.atan2(cut_tube.b * Math.sin(x), cut_tube.a * Math.cos(x)),
    );

    // Now the computated array of arclengths will correspond to
    // -pi..pi geometric angles
    for (let i = 0; i < intersection_curve.length; i++) {
      transformed.push([
        ellipseArcLength(cut_tube.a, cut_tube.b, u[0], u[i]),
        intersection_curve[i][1],
      ]);
    }
  }

  transformed.sort((a, b) => a[0] - b[0]);

  for (let i = 1; i < transformed.length; i++) {
    increments.push([
      transformed[i][0] - transformed[i - 1][0],
      transformed[i][1] - transformed[i - 1][1],
    ]);
  }

  const pu = transformed[0][0] + u_start;
  const pv = transformed[0][1] + v_start;

  const v_max = Math.max(...transformed.map((x) => x[1]));
  const v_min = Math.min(...transformed.map((x) => x[1]));
  // tbd, have to work on QOL first
  const d = v_max - v_min;

  doc.lines(increments, pu, pv, [1, 1], "S", false);

  drawBoundaries(doc, pu, pv, perimeter, d);

  // Add scale verification label
  doc.setFontSize(10);
  doc.text(
    "Print at 100% scale (Actual Size) for exact mm dimensions.",
    20,
    180,
  );

  doc.save("mm-scale-curve.pdf");
}
