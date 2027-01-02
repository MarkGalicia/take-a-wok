import type { Metadata } from "next";
import { TakeAWokSignInModal } from "@/components/auth/take-a-wok-signin-modal";

export const metadata: Metadata = {
  title: "Create account · TAKE A WOK",
  description:
    "Create your private Take A Wok customer profile in 5 seconds using just your name and password.",
};

export default function SignUpPage() {
  return <TakeAWokSignInModal open mode="page" initialCustomerMode="signup" />;
}
