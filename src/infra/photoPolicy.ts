import { queryRpc } from "./supabase";

export type PhotoUploadPolicy = {
  enabled: boolean;
  maxInputBytes: number;
  maxUploadBytes: number;
  maxDimension: number;
};

export function readPhotoUploadPolicy(grant: string, signal?: AbortSignal) {
  return queryRpc<PhotoUploadPolicy>("photo_upload_policy", { p_grant: grant }, signal);
}
