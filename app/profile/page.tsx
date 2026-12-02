import type { Metadata } from "next";
import Profile from "@/components/Profile";
import "../profile.css";

export const metadata: Metadata = { title: "Profile - Keystroke" };

export default function ProfilePage() {
  return <Profile />;
}
