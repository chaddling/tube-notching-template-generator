const DEFAULT_PROFILE = "cylindrical";

const CYLINDRICAL_PARAMS = {
  profile: "cylindrical",
  label: "Cylindrical",
  defaults: [{ label: "Diameter", value: 28.6 }],
};

const OVALIZED_PARAMS = {
  profile: "ovalized",
  label: "Ovalized",
  defaults: [
    { label: "Width", value: 5.0 },
    { label: "Length", value: 12.0 },
  ],
};

const TAPERED_PARAMS = {
  profile: "tapered",
  label: "Tapered",
  defaults: [
    { label: "Diameter Top", value: 40.0 },
    { label: "Diameter Bottom", value: 60.0 },
    { label: "Taper Length", value: 70.0 },
  ],
};

const INTERSECTION_PARAMS = {
  intersectionAngle: 90,
  rotationAngle: 0,
  clOffset: 0,
  compundMiter: 1,
};

const PARAMS = [CYLINDRICAL_PARAMS, OVALIZED_PARAMS, TAPERED_PARAMS];

export { DEFAULT_PROFILE, INTERSECTION_PARAMS, PARAMS };
