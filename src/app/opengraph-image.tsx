import { ImageResponse } from "next/og";

export const alt = "Zeb Hazaragi: The Beauty of Hazara Heritage";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Image() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", background: "linear-gradient(160deg,#0b1633,#14264f 60%,#2a1a3a)", color: "#e6cf86", border: "14px solid #c9a227" }}>
        <div style={{ display: "flex", width: 120, height: 120, border: "6px solid #c9a227", transform: "rotate(45deg)", marginBottom: 70, alignItems: "center", justifyContent: "center" }}>
          <div style={{ width: 60, height: 60, background: "#8e1f2f" }} />
        </div>
        <div style={{ fontSize: 96, letterSpacing: 14, fontWeight: 700 }}>ZEB HAZARAGI</div>
        <div style={{ fontSize: 36, marginTop: 24, color: "#f6f0e4", letterSpacing: 6 }}>THE BEAUTY OF HAZARA HERITAGE</div>
        <div style={{ fontSize: 24, marginTop: 18, color: "#a7b0cc", letterSpacing: 8 }}>HAZARA CULTURE • FASHION • CRAFTS</div>
      </div>
    ),
    size,
  );
}
