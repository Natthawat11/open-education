import type { Metadata } from "next";
import DemoLearning from "@/components/demo/demo-learning";

export const metadata: Metadata = {
  title: "Try a Lesson — OPEN EDUCATION",
  description: "Experience an interactive sample lesson without creating an account.",
};

export default function TryLearningPage() {
  return <DemoLearning />;
}
