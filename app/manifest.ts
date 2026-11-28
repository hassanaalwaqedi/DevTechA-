import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "HIRZEXA Flow",
    short_name: "Flow",
    description: "Speak naturally. Work effortlessly.",
    start_url: "/",
    display: "standalone",
    background_color: "#FFF9F5",
    theme_color: "#FFF9F5",
    icons: [
      { src: "/brand/flow-icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/brand/flow-icon-512.png", sizes: "512x512", type: "image/png" },
    ],
  };
}
