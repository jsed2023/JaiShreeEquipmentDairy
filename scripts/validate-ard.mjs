
import fs from "node:fs";
import path from "node:path";

const manifestPath = path.resolve(
  process.cwd(),
  "public/.well-known/ard.json"
);

console.log("\n🔍 Validating ARD manifest...\n");

if (!fs.existsSync(manifestPath)) {
  console.error("❌ ARD manifest not found:", manifestPath);
  process.exit(1);
}

let manifest;

try {
  manifest = JSON.parse(
    fs.readFileSync(manifestPath, "utf8")
  );
} catch (error) {
  console.error("❌ Invalid JSON:", error.message);
  process.exit(1);
}

const errors = [];
const warnings = [];

if (
  !manifest ||
  typeof manifest !== "object" ||
  Array.isArray(manifest)
) {
  errors.push("Manifest must be a JSON object.");
} else if (!Array.isArray(manifest.entries)) {
  errors.push("'entries' must be an array.");
} else if (manifest.entries.length === 0) {
  warnings.push("No entries found.");
} else {
  manifest.entries.forEach((entry, index) => {
    const prefix = `Entry ${index + 1}`;

    if (!entry || typeof entry !== "object" || Array.isArray(entry)) {
      errors.push(`${prefix} must be an object.`);
      return;
    }

    const requiredFields = [
      "identifier",
      "displayName",
      "type",
      "url",
      "description",
    ];

    for (const field of requiredFields) {
      if (
        typeof entry[field] !== "string" ||
        !entry[field].trim()
      ) {
        errors.push(`${prefix}: '${field}' is required.`);
      }
    }

    if (entry.url) {
      try {
        const url = new URL(entry.url);

        if (!["https:", "http:"].includes(url.protocol)) {
          errors.push(`${prefix}: URL must use HTTP or HTTPS.`);
        }
      } catch {
        errors.push(`${prefix}: Invalid URL.`);
      }
    }

    for (const field of [
      "representativeQueries",
      "capabilities",
    ]) {
      if (
        entry[field] !== undefined &&
        !Array.isArray(entry[field])
      ) {
        errors.push(`${prefix}: '${field}' must be an array.`);
      }
    }

    if (
      entry.version !== undefined &&
      typeof entry.version !== "string"
    ) {
      errors.push(`${prefix}: 'version' must be a string.`);
    }

    if (
      entry.updatedAt !== undefined &&
      Number.isNaN(Date.parse(entry.updatedAt))
    ) {
      errors.push(`${prefix}: 'updatedAt' must be a valid date.`);
    }
  });
}

if (warnings.length) {
  console.log("⚠️ Warnings:");

  warnings.forEach((warning) => console.log(`- ${warning}`));
}

if (errors.length) {
  console.error("\n❌ Validation failed:");

  errors.forEach((error) => console.error(`- ${error}`));

  process.exit(1);
}

console.log("✅ JSON syntax: PASS");
console.log("✅ Required fields: PASS");
console.log("✅ URL validation: PASS");
console.log("✅ Entry count:", manifest.entries.length);
console.log("⚠️ Warnings:", warnings.length);
console.log("\n🎉 Basic manifest validation successful!\n");
