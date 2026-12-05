import type { Metadata } from "next";
import "@/styles/tokens.css";

export const metadata: Metadata = {
  title: "Trellis sample",
  description: "A sample app showing Trellis patterns in a real repo.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en">
      <body className="bg-background p-4 text-foreground">{children}</body>
    </html>
  );
}
