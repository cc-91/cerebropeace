import a1 from "@/assets/avatar-1.png";
import a2 from "@/assets/avatar-2.png";
import a3 from "@/assets/avatar-3.png";
import a4 from "@/assets/avatar-4.png";
import a5 from "@/assets/avatar-5.png";
import a6 from "@/assets/avatar-6.png";
import a7 from "@/assets/avatar-7.png";
import a8 from "@/assets/avatar-8.png";

export interface AvatarOption {
  id: string;
  src: string;
  label: string;
}

export const AVATARS: AvatarOption[] = [
  { id: "a1", src: a1, label: "Wavy chestnut, lavender hoodie" },
  { id: "a2", src: a2, label: "Curly black hair, mint sweater" },
  { id: "a3", src: a3, label: "Afro curls, blush top" },
  { id: "a4", src: a4, label: "Black bob, cream cardigan" },
  { id: "a5", src: a5, label: "Ponytail, baby-blue shirt" },
  { id: "a6", src: a6, label: "Honey blonde, sunny tee" },
  { id: "a7", src: a7, label: "Lilac pixie, sage jacket" },
  { id: "a8", src: a8, label: "Low fade, rose hoodie" },
];

export const DEFAULT_AVATAR_ID = "a1";

export const getAvatar = (id?: string | null): AvatarOption => {
  if (!id) return AVATARS[0];
  return AVATARS.find((a) => a.id === id) ?? AVATARS[0];
};

export const getAvatarSrc = (id?: string | null): string => getAvatar(id).src;
