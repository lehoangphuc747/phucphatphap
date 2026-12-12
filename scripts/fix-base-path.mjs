#!/usr/bin/env node
// Chạy SAU astro build (BUILD_TARGET=gh-pages): cộng tiền tố "/phucphatphap"
// vào MỌI tham chiếu nội bộ trong dist (href/src của asset Astro, favicon,
// và các fetch trong JS đã bundle). Lý do:
// - Dùng `base:` của Astro sẽ sinh thư mục lồng dist/phucphatphap/ làm lệch
//   artifact GitHub Pages (path: dist).
// - Link viết tay trong template dùng helper u() (src/lib/url.ts) qua
//   PUBLIC_BASE_PATH="" ở thời điểm build, nên hậu xử lý ở đây là điểm
//   duy nhất cần chạm tới cả HTML lẫn JS đã bundle.
// ponytail: regex trên HTML/JS — chỉ khớp đường dẫn gốc-path có mở
// ngoặc/href/src rõ ràng, chạy lại trên cùng dist là idempotent
// (đã có tiền tố thì bỏ qua).
import { readFileSync, writeFileSync, readdirSync, statSync } from "node:fs";
import { join, extname } from "node:path";

const DIST = "dist";
const PREFIX = "/phucphatphap";

function* walk(dir) {
  for (const name of readdirSync(dir)) {
    const full = join(dir, name);
    const st = statSync(full);
    if (st.isDirectory()) yield* walk(full);
    else yield full;
  }
}

let touched = 0;
for (const file of walk(DIST)) {
  const ext = extname(file).toLowerCase();
  if (![".html", ".js"].includes(ext)) continue;
  let src = readFileSync(file, "utf8");
  const before = src;

  // href="/x" src="/x" và href={`/x`} dạng đã qua astro (js đã minify giữ nguyên chuỗi)
  src = src.replace(
    /(href|src)="\/(?!phucphatphap\/)([^"]*)"/g,
    `$1="${PREFIX}/$2"`,
  );
  // fetch("/x"), fetch("/api/store") trong JS bundle; và href trong template literal đã compile
  src = src.replace(/fetch\("\/(?!phucphatphap\/)/g, `fetch("${PREFIX}/`);
  // JSON-LD / meta content chứa đường dẫn gốc (vd content="/phuc...") — chỉ khi trong thẻ meta/link
  src = src.replace(
    /(content|href)="\/(?!phucphatphap\/)(favicon[^"]*|_astro\/[^"]*)"/g,
    `$1="${PREFIX}/$2"`,
  );

  if (src !== before) {
    writeFileSync(file, src);
    touched++;
  }
}
console.log(`fix-base-path: ${touched} file được thêm tiền tố ${PREFIX}`);
