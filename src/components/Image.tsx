
import React from "react";

type ImageProps = Omit<
  React.ImgHTMLAttributes<HTMLImageElement>,
  | "width"
  | "height"
  | "src"
  | "alt"
  | "loading"
  | "sizes"
  | "fetchPriority"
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
  fetchPriority?: "high" | "low" | "auto";
};

export function Image({
  src,
  srcSet,
  alt,
  width,
  height,
  fill = false,
  sizes,
  priority = false,
  loading,
  fetchPriority,
  className,
  style,
  removeWrapper: _removeWrapper,
  ...props
}: ImageProps) {
  const imageLoading = loading ?? (priority ? "eager" : "lazy");

  return (
    <img
      {...props}
      src={src}
      srcSet={srcSet}
      sizes={sizes ?? (fill ? "100vw" : undefined)}
      alt={alt}
      width={width ?? 800}
      height={height ?? 600}
      loading={imageLoading}
      fetchPriority={fetchPriority ?? (priority ? "high" : "auto")}
      decoding="async"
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
