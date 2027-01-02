import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default async function AppleIcon() {
  const portrait = await readFile(join(process.cwd(), "public", "portrait.png"));
  const photo = `data:image/png;base64,${portrait.toString("base64")}`;
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        borderRadius: 42,
        overflow: "hidden",
        border: "6px solid #145DFF",
      }}
    >
      <img src={photo} alt="Jovany G. Estinvil" width="180" height="180" style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "center 18%" }} />
    </div>,
    size,
  );
}
