import { File, Paths } from "expo-file-system";
import { ImageManipulator, SaveFormat } from "expo-image-manipulator";
import * as ImagePicker from "expo-image-picker";
import { workspaceStorage } from "./supabase";

const maxInputBytes = 20 * 1024 * 1024;
const maxPixels = 40_000_000;
const maxPhotoBytes = 2 * 1024 * 1024;
export type PhotoSource = "camera" | "library";

export function removeCachedPhoto(file?: File) {
  try {
    if (file?.uri.startsWith(Paths.cache.uri.replace(/\/?$/, "/")) && file.exists) file.delete();
  } catch {
    // The OS may already have removed the temporary file.
  }
}

export async function chooseEvidencePhoto(source: PhotoSource) {
  if (source === "camera") {
    const permission = await ImagePicker.requestCameraPermissionsAsync();
    if (!permission.granted)
      throw new Error("Camera permission is unavailable. Allow camera access in Android Settings.");
  }
  let selection: ImagePicker.ImagePickerResult;
  try {
    const picker =
      source === "camera" ? ImagePicker.launchCameraAsync : ImagePicker.launchImageLibraryAsync;
    selection = await picker({ mediaTypes: ["images"], exif: false, quality: 1 });
  } catch {
    throw new Error(
      "The photo picker could not open. Check Android photo or camera access and try again.",
    );
  }
  if (selection.canceled) return;
  const asset = selection.assets[0];
  if (!asset) return;
  const mime = asset.mimeType?.toLowerCase();
  const name = asset.fileName?.toLowerCase() ?? asset.uri.toLowerCase();
  const supported =
    (mime !== undefined &&
      ["image/jpeg", "image/png", "image/webp", "image/heic", "image/heif"].includes(mime)) ||
    /\.(jpe?g|png|webp|heic|heif)$/.test(name);
  if (!supported) throw new Error("Choose a JPEG, PNG, WebP or HEIC photo.");
  const original = new File(asset.uri);
  if (original.size > maxInputBytes)
    throw new Error("This photo is larger than 20 MB. Choose a smaller photo.");
  if (!asset.width || !asset.height || asset.width * asset.height > maxPixels)
    throw new Error("This photo is too large to process safely. Choose a smaller image.");
  if (Paths.availableDiskSpace < 10 * 1024 * 1024)
    throw new Error(
      "There is not enough free space to prepare this photo. Free some storage and try again.",
    );

  const longest = Math.max(asset.width, asset.height);
  const attempts = [
    { size: 1920, quality: 0.72 },
    { size: 1600, quality: 0.65 },
    { size: 1280, quality: 0.6 },
  ];
  let last: File | undefined;
  try {
    for (const attempt of attempts) {
      const context = ImageManipulator.manipulate(asset.uri);
      try {
        if (longest > attempt.size)
          context.resize(
            asset.width >= asset.height ? { width: attempt.size } : { height: attempt.size },
          );
        const image = await context.renderAsync();
        try {
          const encoded = await image.saveAsync({
            format: SaveFormat.JPEG,
            compress: attempt.quality,
          });
          last = new File(encoded.uri);
          if (!last.exists || !last.size) throw new Error("The photo could not be compressed.");
          if (last.size <= maxPhotoBytes) return last;
        } finally {
          image.release();
        }
      } finally {
        context.release();
      }
      removeCachedPhoto(last);
      last = undefined;
    }
  } catch (error) {
    removeCachedPhoto(last);
    if (error instanceof Error && /space|storage/i.test(error.message))
      throw new Error(
        "There is not enough free space to prepare this photo. Free some storage and try again.",
      );
    throw new Error("The photo could not be compressed. Choose another photo and try again.");
  }
  removeCachedPhoto(last);
  throw new Error("This photo could not be reduced below 2 MB. Choose a smaller photo.");
}

export async function uploadEvidencePhoto(grant: string, path: string, file: File) {
  if (!file.exists) throw new Error("The prepared photo is unavailable. Select it again.");
  if (file.size > maxPhotoBytes) throw new Error("Photo uploads are limited to 2 MB.");
  const result = await workspaceStorage(grant).upload(path, await file.arrayBuffer(), {
    contentType: "image/jpeg",
    upsert: true,
  });
  if (result.error) throw new Error(result.error.message);
}
