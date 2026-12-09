
import { Image } from "@/components/Image";
import { cld, cldSrcSet } from "@/utils/cloudinary";

const imageData = [
  {
    src: "v1757013349/Advance_Milk_Analyzer_plus.png",
    alt: "Advance Milk Analyzer Plus",
  },
  {
    src: "v1766063713/advance_milk_analyzer_max.png",
    alt: "Advance Milk Analyzer Max",
  },
  {
    src: "v1728902682/Advance Milk Analyzer.jpg",
    alt: "Advance Milk Analyzer",
  },
  {
    src: "v1736160426/DPU_Milk_Collection_Unit_(DAIRY KHATA).png",
    alt: "DPU Milk Collection Unit Dairy Khata",
  },
  {
    src: "v1731934091/Paras_Milk_Cream_Separator_AED_165_LHP.jpg",
    alt: "Paras Milk Cream Separator AED 165 LPH",
  },
  {
    src: "v1766085143/KREI_Ultrasonic_Milk_Stirrer.jpg",
    alt: "KREI Ultrasonic Milk Stirrer",
  },
  {
    src: "v1765479086/Advance_Milk_Analyzer_Pro20.png",
    alt: "Advance Milk Analyzer Pro 20",
  },
  {
    src: "v1766061561/Ekomilk-Ultra-Analyzer.jpg",
    alt: "Ekomilk Ultra Milk Analyzer",
  },
] as const;

const IMAGE_WIDTH = 420;
const IMAGE_HEIGHT = 340;

const imageWidths = [420, 640, 840, 1080];

const imageOptions = {
  height: IMAGE_HEIGHT,
  crop: "pad" as const,
  quality: "auto" as const,
  format: "auto" as const,
  background: "white",
  trim: 10,
};

const images = imageData.map((item) => ({
  alt: item.alt,

  src: cld(item.src, {
    ...imageOptions,
    width: IMAGE_WIDTH,
  }),

  srcSet: cldSrcSet(
    item.src,
    imageWidths,
    imageOptions
  ),
}));

export default function GalleryCarousel() {
  return (
    <section
      className="bg-white py-10"
      aria-labelledby="company-gallery-title"
    >
      <h2
        id="company-gallery-title"
        className="animate-title-gradient mx-auto mb-8 w-11/12 rounded-lg bg-white bg-clip-text py-2 text-center text-2xl font-bold text-transparent shadow dark:bg-[#27272a] md:text-3xl"
      >
        Company Product Gallery
      </h2>

      <div
        className="overflow-hidden bg-white"
        aria-label="Dairy equipment product images"
      >
        <div className="gallery-marquee-track flex w-max gap-6 motion-reduce:animate-none">

          {/* Original images */}
          <div className="flex shrink-0 gap-6">
            {images.map((image) => (
              <div
                key={image.alt}
                className="flex h-85 w-105 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-white p-2"
              >
                <Image
                  src={image.src}
                  srcSet={image.srcSet}
                  alt={image.alt}
                  width={IMAGE_WIDTH}
                  height={IMAGE_HEIGHT}
                  loading="lazy"
                  sizes="(max-width: 640px) 90vw, 420px"
                  decoding="async"
                  className="h-full w-full bg-white object-contain transition-transform duration-300 hover:scale-105"
                />
              </div>
            ))}
          </div>

        </div>
      </div>
    </section>
  );
}
