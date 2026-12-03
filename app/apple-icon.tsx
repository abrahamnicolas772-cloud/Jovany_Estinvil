import { ImageResponse } from "next/og";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        borderRadius: 42,
        background: "linear-gradient(145deg, #1b3158, #101b35)",
        color: "#ffffff",
        fontFamily: "Arial",
        fontSize: 64,
        fontWeight: 800,
        letterSpacing: -5,
      }}
    >
      JGE
    </div>,
    size,
  );
}
