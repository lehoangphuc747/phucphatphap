// Nhãn hiệu URL: nối base path (import.meta.env.PUBLIC_BASE_PATH, do
// scripts/fix-base-path.mjs set trước astro build cho GH Pages) vào đường dẫn nội bộ.
// Ví dụ u("/sach") -> "/phucphatphap/sach" trên GitHub Pages, "/sach" ở local.
const B = (import.meta.env.PUBLIC_BASE_PATH ?? "").replace(/\/$/, "");

export function u(path: string): string {
  if (path.startsWith("http://") || path.startsWith("https://") || path.startsWith("//")) return path;
  if (!B) return path.startsWith("/") ? path : "/" + path;
  return B + (path.startsWith("/") ? path : "/" + path);
}

// Bỏ tiền tố base khỏi pathname (dùng cho ReadTracker khi so khớp slug).
export function stripBase(pathname: string): string {
  if (B && pathname.startsWith(B)) return pathname.slice(B.length) || "/";
  return pathname;
}
