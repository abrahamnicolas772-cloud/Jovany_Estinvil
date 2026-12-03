import { ImageResponse } from "next/og";

export const size = { width: 48, height: 48 };
export const contentType = "image/png";

export default function Icon() {
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        borderRadius: 13,
        background: "linear-gradient(145deg, #1b3158, #101b35)",
        color: "#ffffff",
        fontFamily: "Arial",
        fontSize: 16,
        fontWeight: 800,
        letterSpacing: -1.5,
      }}
    >
      JGE
    </div>,
    size,
  );
}
