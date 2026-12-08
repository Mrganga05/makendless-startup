// node scripts/make-reel-blur.mjs : tiny blurred previews of the reel posters (blur-up placeholders) -> data/reel-blur.ts
import sharp from "sharp";
import fs from "fs";
const dir = "public/work", out = {};
for (const f of fs.readdirSync(dir).filter((f) => /^reel-.*\.webp$/.test(f)).sort()) {
  const buf = await sharp(`${dir}/${f}`).resize(12, 21, { fit: "cover" }).webp({ quality: 50 }).toBuffer();
  out[`/work/${f}`] = `data:image/webp;base64,${buf.toString("base64")}`;
}
fs.writeFileSync("data/reel-blur.ts", `/* Made by scripts/make-reel-blur.mjs: a 12x21 blurred preview of each reel poster, shown until the poster loads. */\nexport const REEL_BLUR: Record<string, string> = ${JSON.stringify(out, null, 2)};\n`);
console.log(Object.keys(out).length, "previews,", fs.statSync("data/reel-blur.ts").size, "bytes");
