import React from "react";

type ImageProps = Omit<
  React.ImgHTMLAttributes<HTMLImageElement>,
  "width" | "height" | "src" | "alt" | "loading" | "sizes"
> & {
  width?: number;
  height?: number;
  fill?: boolean;
  alt: string;
  src: string;
  srcSet?: string;
  sizes?: string;
  removeWrapper?: boolean;
  priority?: boolean;
  loading?: "lazy" | "eager";
};

export function Image({
  width,
  height,
  fill = false,
  alt,
  className = "",
  style,
  sizes,
  src,
  srcSet,
  priority = false,
  loading,
  removeWrapper: _removeWrapper,
  ...props
}: ImageProps) {
  const imageLoading = loading ?? (priority ? "eager" : "lazy");

  const imageWidth = width ?? 800;
  const imageHeight = height ?? 600;

  return (
    <img
      {...props}
      src={src}
      srcSet={srcSet}
      sizes={sizes ?? (fill ? "100vw" : undefined)}
      alt={alt}
      width={imageWidth}
      height={imageHeight}
      loading={imageLoading}
      fetchPriority={priority ? "high" : "auto"}
      decoding={priority ? "sync" : "async"}
      className={[
        "max-w-full",
        fill ? "absolute inset-0 h-full w-full" : "h-auto",
        "object-contain",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
      style={{
        maxWidth: "100%",
        ...(fill
          ? {
              position: "absolute",
              inset: 0,
              width: "100%",
              height: "100%",
            }
          : {}),
        ...style,
      }}
    />
  );
}

export default Image;