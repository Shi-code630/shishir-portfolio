import { ImageResponse } from "next/og";

export const alt = "Shishir Kumar Chaudhary — Portfolio";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          background: "#d9ff00",
          color: "#171717",
          fontSize: 84,
          fontWeight: 800,
          letterSpacing: "-0.06em",
        }}
      >
        <span>SHISHIR</span>
        <span style={{ fontSize: 28, fontWeight: 500, letterSpacing: "0.08em", marginTop: 12 }}>
          SHISHIR KUMAR CHAUDHARY · PORTFOLIO
        </span>
      </div>
    ),
    size,
  );
}
