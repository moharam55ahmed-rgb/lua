import type { Metadata } from "next";
import { AboutContent } from "@/components/sections/AboutContent";

export const metadata: Metadata = {
  title: "من نحن",
  description:
    "تعرّف على لوا لتأجير السيارات — رؤيتنا، رسالتنا، قيمنا في الجودة والشفافية والابتكار، وتغطيتنا لأبرز مدن المملكة العربية السعودية.",
};

export default function AboutPage() {
  return <AboutContent />;
}
