import { File, Paths } from "expo-file-system";
import { ImageManipulator, SaveFormat } from "expo-image-manipulator";
import * as ImagePicker from "expo-image-picker";
import { workspaceStorage } from "./supabase";

const maxPhotoBytes = 2 * 1024 * 1024;
export type PhotoSource = "camera" | "library";

export function removeCachedPhoto(file?: File) {
  try {
    if (file?.uri.startsWith(Paths.cache.uri.replace(/\/?$/, "/")) && file.exists) file.delete();
  } catch {
    // The OS may have evicted the copy.
  }
}

export async function chooseEvidencePhoto(source: PhotoSource) {
  if (source === "camera") {
    const permission = await ImagePicker.requestCameraPermissionsAsync();
    if (!permission.granted) {
      throw new Error(
        "Camera permission is unavailable. Choose a photo, or allow camera access in Android Settings.",
      );
    }
  }
  const picker =
    source === "camera" ? ImagePicker.launchCameraAsync : ImagePicker.launchImageLibraryAsync;
  const selection = await picker({ mediaTypes: ["images"], exif: false });
  if (selection.canceled) return;
  const asset = selection.assets[0];
  if (!asset) return;

  const original = new File(asset.uri);
  let result: File | undefined;
  const context = ImageManipulator.manipulate(asset.uri);
  try {
    const maxDimension = Math.max(asset.width, asset.height);
    if (maxDimension > 1920)
      context.resize(asset.width >= asset.height ? { width: 1920 } : { height: 1920 });
    const image = await context.renderAsync();
    try {
      const encoded = await image.saveAsync({ format: SaveFormat.JPEG, compress: 0.72 });
      result = new File(encoded.uri);
      if (!result.exists || !result.size || result.size > maxPhotoBytes) {
        throw new Error("Choose a smaller photo. Evidence is limited to 2 MB.");
      }
      return result;
    } finally {
      image.release();
    }
  } catch (reason) {
    removeCachedPhoto(result);
    throw reason;
  } finally {
    context.release();
    removeCachedPhoto(original);
  }
}

export async function uploadEvidencePhoto(grant: string, path: string, file: File) {
  if (!file.exists) throw new Error("The temporary photo is unavailable. Select it again.");
  const result = await workspaceStorage(grant).upload(path, await file.arrayBuffer(), {
    contentType: "image/jpeg",
    upsert: true,
  });
  if (result.error) throw new Error(result.error.message);
}
