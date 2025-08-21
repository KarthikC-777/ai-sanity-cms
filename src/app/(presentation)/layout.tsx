export const metadata = {
  title: "C&T Content Preview",
  description: "Preview content for the CMS",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body style={{ backgroundColor: "#161616", color: "white" }}>
        <main>{children}</main>
      </body>
    </html>
  );
}
