export const DEFAULT_AVATAR_URL = "https://api.dicebear.com/7.x/initials/svg?seed=User";

export function withDefaultAvatar(avatarUrl) {
  return avatarUrl || DEFAULT_AVATAR_URL;
}
