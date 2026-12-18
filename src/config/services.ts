
import type { Services } from "@/types";
import { cld } from "@/utils/cloudinary";

const serviceImage = (src: string) =>
  cld(src, {
    width: 400,
    crop: "limit",
    quality: "auto:good",
    format: "auto",
    dpr: "auto",
  });

export const services: Services[] = [
  {
    id: "milk-analyzer-services-parts",
    name: "Milk Analyzer Services Parts",
    images: [
      {
        id: "milk-analyzer-complete-motor-assembly-with-attachment",
        url: serviceImage("https://res.cloudinary.com/dddhtbuzs/image/upload/v1797261076/Milk_Analyzer_Complete_Motor_Assembly_with_Attachment.webp"),
        alt: "Milk analyzer complete motor assembly with attachment",
        figcaption: "Milk Analyzer Complete Motor Assembly with Attachment",
      },
      {
        id: "milk-analyser-service",
        url: serviceImage("https://res.cloudinary.com/dddhtbuzs/image/upload/v1797261080/Milk_Analyzer_Service_yglcd7.webp"),
        alt: "Milk analyzer service",
        figcaption: "Milk Analyzer Service",
      },
      {
        id: "milk-analyzer-pcb-motherboard-front",
        url: serviceImage("https://res.cloudinary.com/dddhtbuzs/image/upload/v1797261083/Milk_Analyzer_PCB__Motherboard__Front_yay7t5.webp"),
        alt: "Milk analyzer PCB",
        figcaption: "Milk Analyzer PCB (Motherboard) Front",
      },
      {
        id: "milk-analyzer-pcb-motherboard-back",
        url: serviceImage("https://res.cloudinary.com/dddhtbuzs/image/upload/v1797261082/Milk_Analyzer_PCB__Motherboard__back_n3jfwi.webp"),
        alt: "Milk analyzer PCB motherboard back",
        figcaption: "Milk Analyzer PCB (Motherboard) back",
      },
      {
        id: "milk-analyzer-sensor",
        url: serviceImage("https://res.cloudinary.com/dddhtbuzs/image/upload/v1797261079/Milk_Analyzer_Sensor_xo9hqo.webp"),
        alt: "Milk analyzer sensor",
        figcaption: "Milk Analyzer Sensor",
      },
      {
        id: "milk-analyzer-display",
        url: serviceImage("https://res.cloudinary.com/dddhtbuzs/image/upload/v1797261077/Milk_Analyzer_Display_ainx2n.webp"),
        alt: "Milk analyzer display",
        figcaption: "Milk Analyzer Display",
      },
      {
        id: "milk-analyzer-keypad",
        url: serviceImage("https://res.cloudinary.com/dddhtbuzs/image/upload/v1797261081/Milk_Analyzer_Keypad_t0brjd.webp"),
        alt: "Milk analyzer keypad",
        figcaption: "Milk Analyzer Keypad",
      },
      {
        id: "milk-analyzer-beaker-planzer",
        url: serviceImage("https://res.cloudinary.com/dddhtbuzs/image/upload/v1797267711/Ekomilk_Syringes_Beakers_Plungers_eq9zxs.webp"),
        alt: "Milk analyzer beaker and plunger",
        figcaption: "Milk Analyzer Beaker and Plunger",
      },
      {
        id: "milk-analyzer-pipe-bellow-bung",
        url: serviceImage("https://res.cloudinary.com/dddhtbuzs/image/upload/v1797268060/Milk_Analyzer_Pipe_Bellow_and_Bung_czzywi.webp"),
        alt: "Milk analyzer pipe, bellow and bung",
        figcaption: "Milk Analyzer Pipe, Bellow and Bung",
      },
      {
        id: "milk-analyzer-plastic-body-cabinet",
        url: serviceImage("https://res.cloudinary.com/dddhtbuzs/image/upload/v1797261084/Milk_Analyzer_Plastic_Body_Cabinet_gk2u6d.webp"),
        alt: "Milk Analyzer Plastic Body Cabinet",
        figcaption: "Milk Analyzer Plastic Body Cabinet",
      },
      {
        id: "milk-analyzer-cleaner-week",
        url: serviceImage("https://res.cloudinary.com/dddhtbuzs/image/upload/v1797267868/Ekomilk_Weekly_qd16ez.webp"),
        alt: "Milk analyzer weekly cleaner",
        figcaption: "Milk Analyzer Cleaner Week",
      },
      {
        id: "milk-analyzer-cleaner-day",
        url: serviceImage("https://res.cloudinary.com/dddhtbuzs/image/upload/v1797267865/Ekomilk_daily_mju4ww.webp"),
        alt: "Milk analyzer daily cleaner",
        figcaption: "Milk Analyzer Cleaner Day",
      },
    ],
  },
  {
    id: "ultrasonic-milk-stirrer",
    name: "UltraSonic Milk Stirrer",
    images: [
      {
        id: "ultrasonic-milk-stirrer-pcb-motherboard",
        url: serviceImage("https://res.cloudinary.com/dddhtbuzs/image/upload/v1797261086/UltraSonic_Milk_Stirrer_PCB_Motherboard_msmjef.webp"),
        alt: "Ultrasonic milk stirrer PCB motherboard",
        figcaption: "UltraSonic Milk Stirrer PCB (Motherboard)",
      },
      {
        id: "ultrasonic-milk-stirrer-tool",
        url: serviceImage("https://res.cloudinary.com/dddhtbuzs/image/upload/v1797261087/UltraSonic_Milk_Stirrer_Tool_qdsyvs.webp"),
        alt: "Ultrasonic milk stirrer tool",
        figcaption: "UltraSonic Milk Stirrer Tool",
      },
      {
        id: "ultrasonic-milk-stirrer-push-button",
        url: serviceImage("https://res.cloudinary.com/dddhtbuzs/image/upload/v1797261086/UltraSonic_Milk_Stirrer_PCB_Motherboard_msmjef.webp"),
        alt: "Ultrasonic milk stirrer push button",
        figcaption: "UltraSonic Milk Stirrer Push Button",
      },
    ],
  },
  {
    id: "lactoscan-milk-analyzer",
    name: "Lactoscan Milk Analyzer",
    images: [
      {
        id: "lactoscan-milk-analyzer-display",
        url: serviceImage("https://res.cloudinary.com/dddhtbuzs/image/upload/v1797261072/Lactoscan_Milk_Analyzer_Display_xdye4u.webp"),
        alt: "Lactoscan milk analyzer display",
        figcaption: "Lactoscan Milk Analyzer Display",
      },
      {
        id: "lactoscan-milk-analyzer-pcb",
        url: serviceImage("https://res.cloudinary.com/dddhtbuzs/image/upload/v1797261076/Lactoscan_Milk_Analyzer_PCB_Board_qcrpbk.webp"),
        alt: "Lactoscan milk analyzer PCB",
        figcaption: "Lactoscan Milk Analyzer PCB",
      },
      {
        id: "lactoscan-milk-analyzer-complete-motor",
        url: serviceImage("https://res.cloudinary.com/dddhtbuzs/image/upload/v1797261074/Lactoscan_Milk_Analyzer_Moter_Complete_kjgcdz.webp"),
        alt: "Lactoscan milk analyzer complete motor",
        figcaption: "Lactoscan Milk Analyzer Motor Complete",
      },
      {
        id: "lactoscan-milk-analyzer-cleaning-solutions",
        url: serviceImage("https://res.cloudinary.com/dddhtbuzs/image/upload/v1797261071/Lactoscan_Milk_Analyzer_Cleaning_Solutions_fgnjle.webp"),
        alt: "Lactoscan milk analyzer cleaning solutions",
        figcaption: "Lactoscan Milk Analyzer Cleaning Solutions",
      },
    ],
  },
];
