import type { Metadata } from "next";
import CodePractice from "@/components/CodePractice";

export const metadata: Metadata = { title: "Code practice - Keystroke" };

export default function CodePage() {
  return <CodePractice />;
}