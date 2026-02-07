import "./globals.css";

export const metadata = {
  title: "Tài Chính Gia Đình",
  description: "Quản lý tài chính minh bạch giữa 2 vợ chồng",
  manifest: "/manifest.json",
  themeColor: "#0a0a1a",
  viewport: "width=device-width, initial-scale=1, maximum-scale=1",
};

export default function RootLayout({ children }) {
  return (
    <html lang="vi">
      <head>
        <meta name="mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
      </head>
      <body>{children}</body>
    </html>
  );
}
