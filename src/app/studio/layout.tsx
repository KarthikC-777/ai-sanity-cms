import { preloadModule } from "react-dom";

export const metadata = {
  title: "Code and Theory",
  description: "Sanity CMS",
};

const bridgeScript = "https://core.sanity-cdn.com/bridge.js";

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // Preload the script for optimal performance.
  preloadModule(bridgeScript, { as: "script" });

  return (
    <html lang="en">
      <body>
        {/*  Add the Sanity bridge script within the body.  */}
        <script src={bridgeScript} async type="module" />
        {children}
      </body>
    </html>
  );
}
