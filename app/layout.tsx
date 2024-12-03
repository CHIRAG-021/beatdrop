import type { Metadata } from "next";
import Sidebar from "../components/Sidebar"
import { Figtree } from "next/font/google"; // Import Figtree from next/font/google
import localFont from "next/font/local";
import "./globals.css";
import SupabaseProvider from "@/providers/SupabaseProvider";
import UserProvider from "@/providers/UserProvider";
import ModalProvider from "@/providers/ModalProvider";
import ToasterProvider from "@/providers/ToasterProvider";
import getSongs from "@/actions/getSongs";
import getSongsByUserId from "@/actions/getSongsByUserId";
import Player from "@/components/Player";
import getActiveProductsWithPrices from "@/actions/getActiveProductsWithPrices";

// Local fonts
const geistSans = localFont({
  src: "./fonts/GeistVF.woff",
  variable: "--font-geist-sans",
  weight: "100 900",
});
const geistMono = localFont({
  src: "./fonts/GeistMonoVF.woff",
  variable: "--font-geist-mono",
  weight: "100 900",
});

// Google font: Figtree
const figtree = Figtree({
  subsets: ["latin"], // Specify subsets
  variable: "--font-figtree", // Define a CSS variable for the font
  weight: ["400", "700"], // Add the weights you need
});

export const metadata: Metadata = {
  title: "BeatDrop",
  description: "Listen to Music",
};
export const revalidate=0;

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const userSongs=await getSongsByUserId();
  const products=await  getActiveProductsWithPrices();
  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} ${figtree.variable} antialiased`}
      >
        <ToasterProvider/>
        <SupabaseProvider>
          <UserProvider>
            <ModalProvider products={products}/>
        <Sidebar songs={userSongs}>
        {children}
        </Sidebar>
        <Player/>
        </UserProvider>
        </SupabaseProvider>
      </body>
    </html>
  );
}
