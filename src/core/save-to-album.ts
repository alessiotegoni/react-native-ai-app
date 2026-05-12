import { appConfig } from "@/config/app";
import * as MediaLibrary from "expo-media-library";

const ALBUM_NAME = appConfig.albumName ?? appConfig.name;

/** Request write access to the photo library; throws on denial. */
export async function ensurePhotosPermission() {
  const p = await MediaLibrary.getPermissionsAsync();
  if (!p.granted) {
    const r = await MediaLibrary.requestPermissionsAsync();
    if (!r.granted) throw new Error("Photos permission denied.");
  }
}

async function getOrCreateAlbumWith(asset: MediaLibrary.Asset) {
  let album = await MediaLibrary.getAlbumAsync(ALBUM_NAME);
  if (!album) {
    // Android: copy=true so item also appears in "Recents"
    album = await MediaLibrary.createAlbumAsync(ALBUM_NAME, asset, true);
  } else {
    await MediaLibrary.addAssetsToAlbumAsync([asset], album, false);
  }
  return album;
}

/** Save a file-URI image into Photos and into the app's named album. */
export async function saveToAlbum(fileUri: string) {
  await ensurePhotosPermission();

  const asset = await MediaLibrary.createAssetAsync(fileUri);
  const album = await getOrCreateAlbumWith(asset);

  return { assetId: asset.id, albumId: album.id, uri: asset.uri };
}

/** List assets from the app's album (for an in-app gallery / "recently saved"). */
export async function listAlbumAssets(limit = 100) {
  const album = await MediaLibrary.getAlbumAsync(ALBUM_NAME);
  if (!album) return [];

  const { assets } = await MediaLibrary.getAssetsAsync({
    album,
    sortBy: [MediaLibrary.SortBy.creationTime],
    mediaType: ["photo"],
    first: limit,
  });
  return assets;
}
