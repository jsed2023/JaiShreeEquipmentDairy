
interface CloudinaryOptions {
  width?: number;
  height?: number;
  quality?: number | "auto" | "auto:eco" | "auto:good" | "auto:best";
  crop?: "fill" | "fit" | "scale" | "crop" | "pad" | "limit";
  format?: "auto" | "webp" | "avif" | "jpg" | "png";
  dpr?: number | "auto";
  background?: string;
  trim?: number;
  extra?: string;
}

const CLOUD_NAME = "dddhtbuzs";

const BASE_URL = `https://res.cloudinary.com/${CLOUD_NAME}/image/upload`;

function decodeURIComponentSafe(value: string): string {
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
}

function getPublicId(src: string): string {
  const value = src.trim().split(/[?#]/)[0];

  if (!value) {
    throw new Error("Cloudinary source is required");
  }

  let publicId = value;

  if (value.includes("/upload/")) {
    const marker = "/upload/";
    const uploadIndex = value.indexOf(marker);

    let parsedUrl: URL;

    try {
      parsedUrl = new URL(value);
    } catch {
      throw new Error("Invalid Cloudinary URL");
    }

    if (
      parsedUrl.hostname !== "res.cloudinary.com" ||
      parsedUrl.protocol !== "https:" ||
      !parsedUrl.pathname.includes("/image/upload/")
    ) {
      throw new Error("Invalid Cloudinary URL");
    }

    publicId = value.slice(uploadIndex + marker.length);

    // Preserve version and remove existing transformations.
    publicId = publicId.replace(
      /^(?:[a-z0-9_.,-]+\/)*(v\d+\/)/i,
      "$1"
    );
  }

  publicId = publicId.replace(/^\/+|\/+$/g, "");

  if (!publicId || publicId.includes("..")) {
    throw new Error("Invalid Cloudinary public ID");
  }

  return publicId
    .split("/")
    .map((segment) =>
      encodeURIComponent(decodeURIComponentSafe(segment))
    )
    .join("/");
}

function validateDimension(
  value: number | undefined,
  name: string
): void {
  if (
    value !== undefined &&
    (!Number.isInteger(value) || value <= 0)
  ) {
    throw new Error(`${name} must be a positive integer`);
  }
}

function validateTrim(value: number | undefined): void {
  if (
    value !== undefined &&
    (!Number.isFinite(value) || value < 0 || value > 100)
  ) {
    throw new Error("trim must be between 0 and 100");
  }
}

export const cld = (
  src: string,
  options: CloudinaryOptions = {}
): string => {
  if (!src?.trim()) {
    throw new Error("Cloudinary source is required");
  }

  const {
    width,
    height,
    quality = "auto",
    crop = "fit",
    format = "auto",
    dpr = "auto",
    background,
    trim,
    extra = "",
  } = options;

  validateDimension(width, "width");
  validateDimension(height, "height");
  validateTrim(trim);

  const publicId = getPublicId(src);

  const transformations: string[] = [
    `f_${format}`,
    `q_${quality}`,
    `dpr_${dpr}`,
  ];

  if (trim !== undefined) {
    transformations.push(`e_trim:${trim}`);
  }

  if (width !== undefined) {
    transformations.push(`w_${width}`);
  }

  if (height !== undefined) {
    transformations.push(`h_${height}`);
  }

  if (width !== undefined || height !== undefined) {
    transformations.push(`c_${crop}`);
  }

  if (background) {
    transformations.push(`b_${background}`);
  }

  if (extra.trim()) {
    transformations.push(extra.trim());
  }

  return `${BASE_URL}/${transformations.join(",")}/${publicId}`;
};

export const cldSrcSet = (
  src: string,
  widths: readonly number[] = [200, 320, 400, 640, 800, 1200],
  options: CloudinaryOptions = {}
): string => {
  const uniqueWidths = [...new Set(widths)];

  uniqueWidths.forEach((width) =>
    validateDimension(width, "srcSet width")
  );

  return uniqueWidths
    .sort((a, b) => a - b)
    .map((width) => {
      const url = cld(src, {
        ...options,
        width,
        height: undefined,
        crop: "limit",
      });

      return `${url} ${width}w`;
    })
    .join(", ");
};
