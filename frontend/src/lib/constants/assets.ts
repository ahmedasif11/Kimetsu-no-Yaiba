/** Default avatar when user has none set (avoids empty `src=""` on images). */
export const DEFAULT_AVATAR_URL =
  'https://lh3.googleusercontent.com/aida-public/AB6AXuDoHlJHprQNDzk_2NM0tkEGJ9T0Sa0xVkrz_u-iMSfjeWVa-YYAELowBNn0OaHz1jirKRaFWmYlcwqYG1LuCVsZz7WJDhRrZptzyXrAeAWubGwLvPPETBsy-qEaYWWjYKdypgDz509kxDfGdAgOQOKyIgQMaRCb-IRKEjSiN4WHKt5F5UWfNA_TLCjdQLKf2Gb9bkQ2LwL7CP39GfTIp30P5sq9NRhm9RDdnzcskIFStbMdVnsIAZdzxKwquMx-TZ0s-kDO9aqeNjn4';

export function resolveImageSrc(url?: string | null): string {
  if (url && url.trim().length > 0) return url.trim();
  return DEFAULT_AVATAR_URL;
}
