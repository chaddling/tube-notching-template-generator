import { ellipseArcLength } from "./transforms";

class Surface {
  constructor(profile) {
    this.profile = profile;
  }

  #sanitize(key) {
    const sanitized = key
      .split("_")
      .map((x) => x.charAt(0).toUpperCase() + x.slice(1).toLowerCase())
      .join(" ");
    return sanitized;
  }

  toLabels() {
    const labels = [];
    for (const key of Object.keys(this)) {
      if (key != "profile") {
        labels.push(this.#sanitize(key));
      }
    }
    return labels;
  }

  toDict() {
    const proto = Object.getPrototypeOf(this);
    const descriptors = Object.getOwnPropertyDescriptors(proto);
    const results = {};

    for (const [key, descriptor] of Object.entries(descriptors)) {
      if (typeof descriptor.get === "function") {
        results[key] = this[key];
      }
    }
    return results;
  }

  info() {
    throw new Error("Implement info() method for miter template texts.");
  }
}

class Cylinder extends Surface {
  constructor({ profile, diameter }) {
    super(profile);
    this.diameter = diameter;
  }

  get r() {
    return 0.5 * this.diameter;
  }

  get perimeter() {
    return 2 * this.r * Math.PI;
  }

  info() {
    return `diam=${this.diameter}mm, circumference=${Number(this.perimeter).toFixed(2)}mm`;
  }
}

class OvalizedCylinder extends Surface {
  constructor({ profile, width, length }) {
    super(profile);
    this.width = width;
    this.length = length;
  }

  get a() {
    return 0.5 * this.width;
  }

  get b() {
    return 0.5 * this.length;
  }

  get perimeter() {
    return ellipseArcLength(this.a, this.b, 0, 2 * Math.PI);
  }

  info() {
    return `width=${this.width}mm, length=${this.length}mm, circumference=${Number(this.perimeter).toFixed(2)}mm`;
  }
}

class TaperedCylinder extends Surface {
  constructor({ profile, diameter_top, diameter_bottom, taper_length }) {
    super(profile);
    this.diameter_top = diameter_top;
    this.diameter_bottom = diameter_bottom;
    this.taper_length = taper_length;
  }

  get r_top() {
    return 0.5 * this.diameter_top;
  }

  get r_bot() {
    return 0.5 * this.diameter_bottom;
  }

  get l_taper() {
    return this.taper_length;
  }

  info() {
    return `diam top=${this.diamter_top}, diam bot=${this.diameter_bot}, taper=${this.taper_length}`;
  }
}

function sanitize_args(args) {
  const sanitized_args = {};
  for (const [key, value] of Object.entries(args)) {
    const sanitized_key = key.toLowerCase().replace(" ", "_");
    sanitized_args[sanitized_key] = value;
  }
  return sanitized_args;
}

function surfaceFactory(profile, params) {
  const profile_params = { profile: profile };
  const sanitized_params = sanitize_args(params);
  const init_params = { ...profile_params, ...sanitized_params };

  if (profile == "cylindrical") {
    return new Cylinder(init_params);
  } else if (profile == "ovalized") return new OvalizedCylinder(init_params);
  else if (profile == "tapered") return new TaperedCylinder(init_params);
}

export { Cylinder, OvalizedCylinder, TaperedCylinder, surfaceFactory };
