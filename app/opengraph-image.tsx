import { ImageResponse } from "next/og";

export const alt = "Macs In Stock Apple inventory tracker";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function SocialImage() {
  return new ImageResponse(
    <div style={{
      width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "center",
      padding: 80, background: "linear-gradient(125deg,#0c1425,#122744)", color: "white", fontFamily: "sans-serif",
    }}>
      <div style={{ display: "flex", alignItems: "center", fontSize: 28, color: "#a6c7ff", marginBottom: 24 }}>MACS IN STOCK</div>
      <div style={{ display: "flex", flexDirection: "column", fontWeight: 700, fontSize: 92, lineHeight: 1.06, letterSpacing: -5 }}>
        <span>Apple stock,</span><span style={{ color: "#8bb7ff" }}>at a glance.</span>
      </div>
      <div style={{ display: "flex", fontSize: 30, color: "#d1dbeb", marginTop: 36 }}>Mac and iPhone pickup · Certified refurbished stock</div>
    </div>,
    size,
  );
}
