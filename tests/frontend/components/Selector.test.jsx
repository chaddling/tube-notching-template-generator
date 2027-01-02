import { describe, it, expect } from "vitest";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import TubeProfileSelector from "../../../src/components/Selector";
import { PARAMS } from "../../../src/constants";

describe("test_Selector", () => {
  it("Test correct tube profile options appear", async () => {
    const allowedLabel = PARAMS[0].label
    const notAllowedprofiles = PARAMS.slice(1).map(x => x.profile)
    const notAllowedLabels = PARAMS.slice(1).map(x => x.label)

    const mockOnChange = vi.fn();
    const user = userEvent.setup();
    render(
      <TubeProfileSelector
        name="foo"
        profile=""
        notAllowed={notAllowedprofiles}
        onChange={mockOnChange}
      />,
    );

    for(const label of notAllowedLabels){
      expect(within(screen.getByRole("combobox")).queryByRole(
        "option",
        { name: label },
      )).toBeNull();

    }

    await user.selectOptions(screen.getByRole("combobox"), allowedLabel);
    expect(mockOnChange).toHaveBeenCalledTimes(1);
  });
});
