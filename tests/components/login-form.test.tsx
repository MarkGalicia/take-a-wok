import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { LoginForm } from "@/features/auth/components/login-form";

describe("LoginForm", () => {
  it("displays accessible validation errors when submitted empty", async () => {
    const user = userEvent.setup();
    const mockAction = vi.fn();

    render(<LoginForm onSubmitAction={mockAction} />);

    await user.click(screen.getByRole("button", { name: /sign in/i }));

    expect(await screen.findByText(/enter a valid email address/i)).toBeInTheDocument();
    expect(await screen.findByText(/enter your password/i)).toBeInTheDocument();
    expect(mockAction).not.toHaveBeenCalled();
  });

  it("submits valid credentials and surfaces safe server error messages", async () => {
    const user = userEvent.setup();
    const mockAction = vi.fn().mockResolvedValue({
      success: false,
      error: "Invalid email or password.",
    });

    render(<LoginForm onSubmitAction={mockAction} />);

    await user.type(screen.getByLabelText(/email address/i), "alex@example.com");
    await user.type(screen.getByLabelText(/password/i), "correct-horse-battery");
    await user.click(screen.getByRole("button", { name: /sign in/i }));

    expect(mockAction).toHaveBeenCalledWith(
      expect.objectContaining({
        email: "alex@example.com",
        password: "correct-horse-battery",
      })
    );
    expect(await screen.findByText(/invalid email or password/i)).toBeInTheDocument();
  });
});
