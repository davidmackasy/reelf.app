import type { AvatarStyle } from "@/lib/providers/avatar/types";

/** Client-safe style tile metadata — no prompt modifiers. */
export const AVATAR_STYLE_TILES: {
  id: AvatarStyle;
  label: string;
  imageSrc: string;
}[] = [
  {
    id: "iphone_selfie",
    label: "iPhone selfie",
    imageSrc: "/avatars/presets/iphone-selfie.jpg",
  },
  {
    id: "iphone_photo",
    label: "iPhone photo",
    imageSrc: "/avatars/presets/iphone-photo.jpg",
  },
  {
    id: "studio",
    label: "Studio portrait",
    imageSrc: "/avatars/presets/studio.jpg",
  },
  {
    id: "none",
    label: "No style",
    imageSrc: "/avatars/presets/none.jpg",
  },
];
