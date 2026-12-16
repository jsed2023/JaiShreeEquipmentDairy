import { Image } from "@/components/Image";
import { cld, cldSrcSet } from "@/utils/cloudinary";

const imageData = [
  {
    name: "Advance Milk Analyzer Max",
    src: "https://res.cloudinary.com/dddhtbuzs/image/upload/v1797261088/advance_milk_analyzer_max.webp",
    alt: "Advance Milk Analyzer Max",
  },
  {
    name: "Advance Milk Bond Machine",
    src: "https://res.cloudinary.com/dddhtbuzs/image/upload/v1797261020/Advance_Milk_Bond_Machine.webp",
    alt: "Advance Milk Bond Machine",
  },
  {
    name: "Advance Milk Analyzer Plus",
    src: "https://res.cloudinary.com/dddhtbuzs/image/upload/v1797261019/Advance_Milk_Analyzer.webp",
    alt: "Advance Milk Analyzer Plus",
  },
  {
    name: "DPU Milk Collection Unit",
    src: "https://res.cloudinary.com/dddhtbuzs/image/upload/v1797261024/DPU_Milk_collection_unit_DAIRY_KHATA.webp",
    alt: "DPU Milk Collection Unit Dairy Khata",
  },
  {
    name: "Paras Milk Cream Separator 165 LPH",
    src: "https://res.cloudinary.com/dddhtbuzs/image/upload/v1797261029/Paras_Milk_Cream_Separator_AED_165_LHP.webp",
    alt: "Paras Milk Cream Separator AED 165 LPH",
  },
  {
    name: "KREI Ultrasonic Milk Stirrer",
    src: "https://res.cloudinary.com/dddhtbuzs/image/upload/v1797261023/Digital_Ultrasonic_Milk_Stirrer.webp",
    alt: "KREI Ultrasonic Milk Stirrer",
  },
  {
    name: "Advance Milk Analyzer Pro 20",
    src: "https://res.cloudinary.com/dddhtbuzs/image/upload/v1797261091/Advance_Milk_Analyzer_Pro20_yhlwan.webp",
    alt: "Advance Milk Analyzer Pro 20",
  },
  {
    name: "Ekomilk Ultra Milk Analyzer",
    src: "https://res.cloudinary.com/dddhtbuzs/image/upload/v1797261027/Ekomilk_Ultra_Analyzer_Mb.webp",
    alt: "Ekomilk Ultra Milk Analyzer Mb",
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
  ...item,
  src: cld(item.src, {
    ...imageOptions,
    width: IMAGE_WIDTH,
  }),
  srcSet: cldSrcSet(item.src, imageWidths, imageOptions),
}));

export default function GalleryCarousel() {
  return (
    <section
      className="overflow-hidden bg-white py-10"
      aria-labelledby="company-gallery-title"
    >
      <h2
        id="company-gallery-title"
        className="animate-title-gradient mx-auto mb-8 w-11/12 rounded-lg bg-white bg-clip-text py-2 text-center text-2xl font-bold text-transparent shadow dark:bg-[#27272a] md:text-3xl"
      >
        Company Product Gallery
      </h2>

      <div
        className="gallery-marquee overflow-hidden"
        aria-label="Dairy equipment product images"
      >
        <div className="gallery-marquee-track flex w-max gap-6 motion-reduce:animate-none">

          {[0, 1].map((group) => (
            <div
              key={group}
              className="flex shrink-0 gap-6"
              aria-hidden={group === 1}
            >
              {images.map((image) => (
                <div
                  key={`${group}-${image.alt}`}
                  className="flex h-105 w-[320px] shrink-0 flex-col overflow-hidden rounded-xl border border-gray-200 bg-white p-3 shadow-sm transition-shadow duration-300 hover:shadow-lg"
                >
                  <div className="flex h-80 w-full items-center justify-center overflow-hidden rounded-lg bg-white">
                    <Image
                      src={image.src}
                      srcSet={image.srcSet}
                      alt={image.alt}
                      width={IMAGE_WIDTH}
                      height={IMAGE_HEIGHT}
                      loading="lazy"
                      sizes="320px"
                      decoding="async"
                      className="h-full w-full object-contain transition-transform duration-300 hover:scale-105"
                    />
                  </div>

                  <div className="flex flex-1 items-center justify-center px-2 text-center">
                    <h3 className="line-clamp-2 text-base font-semibold text-gray-800">
                      {image.name}
                    </h3>
                  </div>
                </div>
              ))}
            </div>
          ))}

        </div>
      </div>
    </section>
  );
}