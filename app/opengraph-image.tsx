import { ImageResponse } from "next/og";

// Link preview image (Facebook, Zalo, Messenger, Google Discover) for pages without their own photo.
export const alt = "Jovies Korea – Quần áo Hàn Quốc chính hãng";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpengraphImage() {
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
          background: "#111111",
          color: "#ffffff",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ fontSize: 34, letterSpacing: 14, opacity: 0.6, marginBottom: 28 }}>SEOUL · HÀN QUỐC</div>
        <div style={{ fontSize: 110, fontWeight: 700, letterSpacing: 6 }}>JOVIES KOREA</div>
        <div style={{ fontSize: 46, marginTop: 28, opacity: 0.85 }}>Quần áo Hàn Quốc chính hãng</div>
      </div>
    ),
    size,
  );
}
