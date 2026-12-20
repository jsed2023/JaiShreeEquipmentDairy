
import fs from "node:fs";
import path from "node:path";

const historyDir = ".url-history";
const distDir = "dist";

const currentFile = path.join(historyDir, "current.json");
const deletedFile = path.join(historyDir, "deleted.json");
const stateFile = "src/data/url-state.mjs";

function normalize(url) {
    return url.replace(/\/+$/, "") || "/";
}

function scanPages(dir, prefix = "") {
    const urls = [];

    for (const entry of fs.readdirSync(dir, {
        withFileTypes: true,
    })) {
        const fullPath = path.join(dir, entry.name);

        if (entry.isDirectory()) {
            urls.push(
                ...scanPages(
                    fullPath,
                    path.posix.join(prefix, entry.name)
                )
            );
            continue;
        }

        if (entry.name === "index.html") {
            urls.push(prefix ? `/${prefix}/` : "/");
        } else if (
            entry.name.endsWith(".html") &&
            !["404.html", "500.html"].includes(entry.name)
        ) {
            const filename = entry.name.replace(/\.html$/, "");

            urls.push(
                `/${path.posix.join(prefix, filename)}`
            );
        }
    }

    return urls;
}

if (!fs.existsSync(distDir)) {
    throw new Error("Astro dist directory not found.");
}

fs.mkdirSync(historyDir, { recursive: true });

const current = [
    ...new Set(scanPages(distDir).map(normalize)),
].sort();

const previous = fs.existsSync(currentFile)
    ? JSON.parse(fs.readFileSync(currentFile, "utf8"))
    : [];

const oldDeleted = fs.existsSync(deletedFile)
    ? JSON.parse(fs.readFileSync(deletedFile, "utf8"))
    : [];

const currentSet = new Set(current);

const deleted = [
    ...new Set([
        ...oldDeleted,
        ...previous.filter(
            (url) => !currentSet.has(normalize(url))
        ),
    ]),
]
    .map(normalize)
    .filter((url) => !currentSet.has(url))
    .sort();

fs.writeFileSync(
    currentFile,
    JSON.stringify(current, null, 2)
);

fs.writeFileSync(
    deletedFile,
    JSON.stringify(deleted, null, 2)
);

fs.writeFileSync(
    stateFile,
    `export const deletedUrls = ${JSON.stringify(deleted, null, 2)};\n`
);

console.log("URL history completed.");
console.log("Current URLs:", current.length);
console.log("Deleted URLs:", deleted.length);
