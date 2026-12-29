import { jsPDF } from "jspdf"

function ellipseArcLength(a, b, startAngle, endAngle, segments = 1000) {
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

export default function generate_miter_curve(intersection_curve, cut_tube_profile, cut_tube_inputs) {
    // Initialize jsPDF in portrait mode, millimeters, A4 paper
    const doc = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: 'a4',
    });

    doc.setDrawColor(0, 102, 204);
    doc.setLineWidth(0.5); // 0.5mm stroke width
    const u_start = 30
    const v_start = 30
    let R, a, b, perimeter

    if (cut_tube_profile == "cylindrical") {
        R = cut_tube_inputs.Diameter / 2;
        R = cut_tube_inputs.Diameter / 2;

        perimeter = 2*Math.PI*R
    } else if (cut_tube_profile == "ovalized") {
        a = cut_tube_inputs.Width / 2;
        b = cut_tube_inputs.Length / 2;

        perimeter = ellipseArcLength(a, b, 0, 2*Math.PI)
    } else {
        /* Taper case */
    }

    const increments = []
    let transformed = []

    if(cut_tube_profile == "cylindrical"){
        transformed = intersection_curve.map(
            x => [
                R*(Math.atan2(x[2], x[0]) + Math.PI),
                x[1]
            ]
        )
    }else if(cut_tube_profile == "ovalized"){
        // Geometric angle
        let u = Array.from(
            { length: intersection_curve.length },
            (_, i) => -Math.PI + (2 * Math.PI * i) / intersection_curve.length,
        );

        // Parametric angle
        u = u.map(x => Math.atan2(b*Math.sin(x), a*Math.cos(x)))

        // Now the computated array of arclengths will correspond to
        // -pi..pi geometric angles 
        for(let i=0;i<intersection_curve.length;i++){
            transformed.push(
                [
                    ellipseArcLength(a, b, u[0], u[i]),
                    intersection_curve[i][1]
                ]
            )
        }
    }

    transformed.sort((a, b) => a[0] - b[0])

    for(let i=1;i<transformed.length;i++){
        increments.push(
            [
                transformed[i][0] - transformed[i-1][0],
                transformed[i][1] - transformed[i-1][1]
            ]
        )
    }

    const pu = transformed[0][0] + u_start
    const pv = transformed[0][1] + v_start

    // Curve orienatation QOL
    // the beginning (arclength = 0) always starts at the *lowest* miter

    // Borders
    doc.lines(increments, pu, pv, [1, 1], "S", false);
    doc.line(u_start, pv, u_start, pv+100, "S")
    doc.line(u_start+perimeter, pv, u_start+perimeter, pv+100, "S")
    doc.line(u_start, pv+100, u_start+perimeter, pv+100, "S") // not closed

    // pi/2 interval indicators
    const v_max = Math.max(...transformed.map(x => x[1]))
    const v_min = Math.min(...transformed.map(x => x[1]))
    // tbd, have to work on QOL first
    const d = v_max - v_min
    doc.line(u_start+0.25*perimeter, pv+d, u_start+0.25*perimeter, pv+100, "S")
    doc.line(u_start+0.5*perimeter, pv, u_start+0.5*perimeter, pv+100, "S")
    doc.line(u_start+0.75*perimeter, pv+d, u_start+0.75*perimeter, pv+100, "S")

    // Add scale verification label
    doc.setFontSize(10);
    doc.text('Print at 100% scale (Actual Size) for exact mm dimensions.', 20, 180);

    doc.save('mm-scale-curve.pdf');

}