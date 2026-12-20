import type { Metadata } from "next";

export const metadata: Metadata = {
  metadataBase: new URL("https://abdiel.works"),
  title: "Muhammad Abdiel Al Hafiz | AI Engineer in Indonesia",
  description:
    "Muhammad Abdiel Al Hafiz is an AI engineer and project manager in Indonesia. See his work in RAG, agent harnesses, LLM evaluation, and on-prem inference.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
