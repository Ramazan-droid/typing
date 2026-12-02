import type { Metadata } from "next";
import TypingTest from "@/components/TypingTest";

export const metadata: Metadata = { title: "Typing test - Keystroke" };

export default function PracticePage() {
  return <TypingTest />;
}