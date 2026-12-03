import { ImageResponse } from "next/og";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        padding: "76px 88px",
        background: "linear-gradient(120deg, #0d1830 0%, #15294c 58%, #1e4eb7 100%)",
        color: "white",
        fontFamily: "Arial",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 16, color: "#ffd166", fontSize: 27, fontWeight: 700, letterSpacing: 3 }}>
        JGE <span style={{ color: "#ffffff80", fontWeight: 400 }}>/</span> JOVANY G. ESTINVIL
      </div>
      <div style={{ display: "flex", flexDirection: "column", marginTop: 35, fontSize: 68, fontWeight: 800, lineHeight: 1.05, letterSpacing: -3 }}>
        <span>Tax preparation</span>
        <span>&amp; business services</span>
      </div>
      <div style={{ marginTop: 28, color: "#e2eaff", fontSize: 27 }}>
        Professional service for individuals and businesses
      </div>
      <div style={{ marginTop: 45, color: "#ffd166", fontSize: 22, fontWeight: 700 }}>
        speakwithjovany.com
      </div>
    </div>,
    size,
  );
}
