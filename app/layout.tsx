import type { Metadata } from "next";
import { Nunito, Montserrat_Alternates } from "next/font/google";
import Link from "next/link";
import "./globals.css";
import SignOutButton from "./ui/sign-out";

const nunito = Nunito({
  subsets: ["latin", "cyrillic"],
  display: "swap",
});
const montserratAlternates = Montserrat_Alternates({
  subsets: ["latin"],
  display: "swap",
  weight: ["100", "200", "300", "400", "500", "600", "700", "800", "900"],
  variable: "--font-montserrat-alternates",
});

export const metadata: Metadata = {
  title: "Book Tracker",
  description: "Track your reading progress",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${nunito.className} ${montserratAlternates.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <nav>
          <Link href="/">Home</Link>
          {" | "}
          <Link href="/library">Library</Link>
          {" | "}
          <Link href="/stats">Stats</Link>
          <SignOutButton />
        </nav>
        {children}
      </body>
    </html>
  );
}
