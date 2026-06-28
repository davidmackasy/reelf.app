export interface AvatarInput {
  prompt: string;
  style: "iphone_selfie" | "iphone_photo" | "studio" | "none";
}

export type AvatarStyle = AvatarInput["style"];

export interface AvatarResult {
  id: string;
  imageUrl: string;
}

export interface AvatarProvider {
  name: string;
  generate(input: AvatarInput): Promise<AvatarResult>;
}
