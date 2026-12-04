
import fs from "node:fs";

const packagePath = new URL("../package.json", import.meta.url);
const packageData = JSON.parse(fs.readFileSync(packagePath, "utf8"));

const [major, minor, patch] = packageData.version.split(".").map(Number);

if ([major, minor, patch].some((n) => !Number.isInteger(n))) {
  throw new Error(`Invalid package version: ${packageData.version}`);
}

packageData.version = `${major}.${minor}.${patch + 1}`;

fs.writeFileSync(
  packagePath,
  `${JSON.stringify(packageData, null, 2)}\n`,
);

const lockPath = new URL("../package-lock.json", import.meta.url);

if (fs.existsSync(lockPath)) {
  const lockData = JSON.parse(fs.readFileSync(lockPath, "utf8"));

  lockData.version = packageData.version;

  if (lockData.packages?.[""]) {
    lockData.packages[""].version = packageData.version;
  }

  fs.writeFileSync(
    lockPath,
    `${JSON.stringify(lockData, null, 2)}\n`,
  );
}

console.log(`Website version updated: ${packageData.version}`);
