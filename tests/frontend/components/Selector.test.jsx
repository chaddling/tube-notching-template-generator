import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import TubeProfileSelector from "../../../src/components/Selector";
import { PARAMS } from "../../../src/constants";

describe("test_TubeProfileSelector", () => {
  const params = PARAMS.map((x) => [x.profile, x.label]);

  it("Correct parameters show up", async () => {
    const [currentProfile, currentLabel] = params[0];
    const [nextProfile, nextLabel] = params[1];
    const [notAllowedProfile, notAllowedLabel] = params[2];

    const user = userEvent.setup();
    const mockOnChange = vi.fn();
    render(
      <TubeProfileSelector
        name={"foo"}
        profile={currentProfile}
        notAllowed={[notAllowedProfile]}
        onChange={mockOnChange}
      />,
    );

    const selectElement = screen.getByRole("combobox");
    expect(screen.getByRole("option", { name: currentLabel }).selected).toBe(
      true,
    );

    await user.selectOptions(selectElement, nextProfile);
    expect(mockOnChange).toHaveBeenCalledTimes(1)
    expect(screen.getByRole("option", { name: nextLabel }).selected).toBe(
      true,
    );
  });
});
