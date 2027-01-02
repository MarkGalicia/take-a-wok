import type { Metadata } from "next";
import { TakeAWokSignInModal } from "@/components/auth/take-a-wok-signin-modal";

export const metadata: Metadata = {
  title: "Sign in · TAKE A WOK",
  description:
    "Private customer ordering with Name + Password (no email required), plus Employee ID and Admin Owner access.",
};

export default function LoginPage() {
  return <TakeAWokSignInModal open mode="page" initialCustomerMode="signin" />;
}
