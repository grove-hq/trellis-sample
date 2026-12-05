import type { Metadata } from "next";
import "@/styles/tokens.css";

export const metadata: Metadata = {
  title: "Notes · Trellis sample",
  description: "A sample app showing Trellis patterns in a real repo.",
};

// Runs before first paint so a dark choice never flashes light. ThemeToggle writes `theme`.
const themeScript = `document.documentElement.classList.toggle("dark", localStorage.theme === "dark" || (!localStorage.theme && matchMedia("(prefers-color-scheme: dark)").matches))`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    // The script above changes the class before React hydrates.
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="min-h-dvh antialiased">{children}</body>
    </html>
  );
}
