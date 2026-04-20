import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { ToastContainer } from "react-toastify";
import ApolloProvider from "@/queries/apolloProvider";
import { apolloClient } from "@/queries/apolloClient";
import { MonitorProvider } from "@/context/MonitorContext";
import dayjs from "dayjs";
import relativeTime from "dayjs/plugin/relativeTime";
import "./globals.css";

dayjs.extend(relativeTime);

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Uptimer",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <ApolloProvider client={apolloClient}>
          <ToastContainer />
          <MonitorProvider>{children}</MonitorProvider>
        </ApolloProvider>
      </body>
    </html>
  );
}
