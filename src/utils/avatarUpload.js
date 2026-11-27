import * as ImagePicker from "expo-image-picker";
import api from "../services/api";

/**
 * Launches a 1:1 square photo picker, compresses to a crisp portrait JPEG,
 * uploads to POST /api/users/upload-avatar, and returns the live HTTPS avatarUrl.
 */
export async function pickAndUploadAvatar({ showToast } = {}) {
  const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
  if (!perm.granted) {
    showToast?.({
      title: "Photo Access Needed",
      message: "Allow photo library access to upload your profile picture.",
      type: "error",
    });
    return null;
  }

  const result = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ["images"],
    allowsEditing: true,
    aspect: [1, 1],
    quality: 0.65,
    base64: true,
  });

  if (result.canceled || !result.assets?.length) {
    return null;
  }

  const asset = result.assets[0];
  if (!asset.base64) {
    showToast?.({
      title: "Could Not Read Image",
      message: "Please choose another JPG or PNG photo.",
      type: "error",
    });
    return null;
  }

  const res = await api.post("/users/upload-avatar", {
    imageBase64: asset.base64,
  });

  return res.data?.avatarUrl || null;
}
