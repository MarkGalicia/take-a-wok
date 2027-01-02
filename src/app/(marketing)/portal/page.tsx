import type { Metadata } from "next";
import { TakeAWokPortalView } from "@/components/auth/take-a-wok-portal-view";

export const metadata: Metadata = {
  title: "Staff & Owner Portal · TAKE A WOK",
  robots: {
    index: false,
    follow: false,
  },
};

export default function PortalPage() {
  return <TakeAWokPortalView />;
}
