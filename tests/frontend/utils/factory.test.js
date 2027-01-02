import { describe, expect, it } from "vitest";
import { surfaceFactory } from "../../../src/utils/factory";
import { PARAMS } from "../../../src/constants";

describe("test_surfaceFactory", () => {
  const args = {
    cylindrical: { diameter: 2.0 },
    ovalized: { width: 1.0, length: 2.0 },
    tapered: { diameter_top: 1.0, diameter_bottom: 2.0, taper_length: 3.0 },
  };

  for (const [k, v] of Object.entries(args)) {
    const surface = surfaceFactory(k, v);

    it(`${surface.constructor.name}: test toLabel() generates correct names.`, () => {
      const labels = PARAMS.filter((x) => x.profile == k)[0].defaults.map(
        (x) => x.label,
      );
      surface
        .toLabels()
        .forEach((x) => expect(x).not.toBeOneOf(["profile", "Profile"]));
      surface.toLabels().forEach((x) => expect(x).toBeOneOf(labels));
    });

    it(`${surface.constructor.name}: test toDict() calls all getters`, () => {
      const descriptors = Object.getOwnPropertyDescriptors(
        surface.constructor.prototype,
      );
      const spies = Object.entries(descriptors)
        .filter(([_, desc]) => typeof desc.get === "function")
        .map(([key]) => ({
          name: key,
          spy: vi.spyOn(surface, key, "get"),
        }));

      surface.toDict();
      spies.forEach(({ name, spy }) => {
        expect(spy, `Getter "${name}" was not called`).toHaveBeenCalled();
      });
    });
  }
});
