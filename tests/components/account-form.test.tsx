import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { AccountForm } from "@/features/users/components/account-form";

describe("AccountForm", () => {
  it("keeps email read-only and saves validated display name updates", async () => {
    const user = userEvent.setup();
    const mockAction = vi.fn().mockResolvedValue({
      success: true,
      data: { displayName: "Jordan Lee", avatarUrl: null },
    });

    render(
      <AccountForm
        email="jordan@example.com"
        initialDisplayName="Jordan"
        initialAvatarUrl=""
        onSubmitAction={mockAction}
      />
    );

    const emailInput = screen.getByLabelText(/email address/i);
    expect(emailInput).toBeDisabled();

    const nameInput = screen.getByLabelText(/display name/i);
    await user.clear(nameInput);
    await user.type(nameInput, "Jordan Lee");
    await user.click(screen.getByRole("button", { name: /save profile/i }));

    expect(mockAction).toHaveBeenCalledWith({
      displayName: "Jordan Lee",
      avatarUrl: "",
    });
    expect(await screen.findByText(/profile changes saved/i)).toBeInTheDocument();
  });

  it("rejects invalid avatar URLs", async () => {
    const user = userEvent.setup();
    const mockAction = vi.fn();

    render(
      <AccountForm
        email="jordan@example.com"
        initialDisplayName="Jordan"
        initialAvatarUrl=""
        onSubmitAction={mockAction}
      />
    );

    await user.type(screen.getByLabelText(/avatar url/i), "not-a-valid-url");
    await user.click(screen.getByRole("button", { name: /save profile/i }));

    expect(await screen.findByText(/valid http\(s\) url/i)).toBeInTheDocument();
    expect(mockAction).not.toHaveBeenCalled();
  });
});
