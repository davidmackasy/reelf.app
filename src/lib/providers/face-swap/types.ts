export interface FaceSwapInput {
  imageUrl: string;
  videoUrl: string;
  resolution?: "720p" | "1080p";
  mode?: "person";
}

export interface FaceSwapResult {
  videoUrl: string;
  requestId: string;
  durationSeconds?: number;
}

export interface FaceSwapProvider {
  name: string;
  run(input: FaceSwapInput): Promise<FaceSwapResult>;
}
