
import sharp from "sharp";

const input = "public/logo.webp";

const sizes = [
  { width: 75, output: "public/logo-75.webp" },
  { width: 150, output: "public/logo-150.webp" },
];

for (const item of sizes) {
  await sharp(input)
    .resize({
      width: item.width,
      withoutEnlargement: true,
      fit: "inside",
    })
    .webp({
      quality: 55,
      effort: 6,
    })
    .toFile(item.output);

  console.log(`Created: ${item.output}`);
}
