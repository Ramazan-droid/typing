import type { Metadata } from "next";
import Learn from "@/components/Learn";
import "../learn.css";

export const metadata: Metadata = { title: "Learning mode - Keystroke" };

export default function LearnPage() {
  return <Learn />;
}
