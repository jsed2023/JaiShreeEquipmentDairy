import fs from "node:fs";

const packagePath = new URL("../package.json", import.meta.url);

const packageData = JSON.parse(
  fs.readFileSync(packagePath, "utf8")
);

const versionParts = packageData.version
  .split(".")
  .map(Number);

if (
  versionParts.length !== 3 ||
  versionParts.some((n) => !Number.isInteger(n) || n < 0)
) {
  throw new Error(
    `Invalid version: ${packageData.version}. Expected format: 1.1.10`
  );
}

let [major, minor, patch] = versionParts;

// Increase patch by 10
patch += 10;

// After 100, reset patch and increase minor
if (patch > 100) {
  minor += 1;
  patch = 10;
}

packageData.version = `${major}.${minor}.${patch}`;

fs.writeFileSync(
  packagePath,
  `${JSON.stringify(packageData, null, 2)}\n`
);

// Update package-lock.json
const lockPath = new URL("../package-lock.json", import.meta.url);

if (fs.existsSync(lockPath)) {
  const lockData = JSON.parse(
    fs.readFileSync(lockPath, "utf8")
  );

  lockData.version = packageData.version;

  if (lockData.packages?.[""]) {
    lockData.packages[""].version = packageData.version;
  }

  fs.writeFileSync(
    lockPath,
    `${JSON.stringify(lockData, null, 2)}\n`
  );
}

console.log(
  `Website version updated: ${packageData.version}`
);
