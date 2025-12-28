const BASE64_CHARS =
  "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";

function encodeBase64(str: string): string {
  if (typeof btoa === "function") {
    return btoa(str);
  }

  let result = "";
  for (let i = 0; i < str.length; i += 3) {
    const a = str.charCodeAt(i);
    const b = str.charCodeAt(i + 1) || 0;
    const c = str.charCodeAt(i + 2) || 0;

    result += BASE64_CHARS[a >> 2];
    result += BASE64_CHARS[((a & 3) << 4) | (b >> 4)];
    result += i + 1 < str.length ? BASE64_CHARS[((b & 15) << 2) | (c >> 6)] : "=";
    result += i + 2 < str.length ? BASE64_CHARS[c & 63] : "=";
  }
  return result;
}

function decodeBase64(base64: string): string {
  if (typeof atob === "function") {
    return atob(base64);
  }

  const lookup = new Map(BASE64_CHARS.split("").map((c, i) => [c, i]));
  let result = "";
  const clean = base64.replace(/=+$/, "");

  for (let i = 0; i < clean.length; i += 4) {
    const a = lookup.get(clean[i]) ?? 0;
    const b = lookup.get(clean[i + 1]) ?? 0;
    const c = lookup.get(clean[i + 2]) ?? 0;
    const d = lookup.get(clean[i + 3]) ?? 0;

    result += String.fromCharCode((a << 2) | (b >> 4));
    if (clean[i + 2]) result += String.fromCharCode(((b & 15) << 4) | (c >> 2));
    if (clean[i + 3]) result += String.fromCharCode(((c & 3) << 6) | d);
  }
  return result;
}

export function toBase64Url(str: string): string {
  return encodeBase64(str)
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");
}

export function fromBase64Url(base64url: string): string {
  let base64 = base64url.replace(/-/g, "+").replace(/_/g, "/");

  const padding = (4 - (base64.length % 4)) % 4;
  base64 += "=".repeat(padding);

  return decodeBase64(base64);
}
