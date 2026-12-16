
import {
  automaticMilkCollectionSystem,
  creamSeparatorMachine,
  MilkTestingEquipment,
  MilkAnalyzerMachines,
} from "@/config/products";

import { spareParts } from "@/config/spareparts";

import ProductSearchTool from "./ProductSearchTool";
import ProductDetailsTool from "./ProductDetailsTool";
import SparePartsTools from "./SparePartsTools";
import ProductEnquiryTool from "./ProductEnquiryTool";

const allProducts = [
  ...automaticMilkCollectionSystem,
  ...creamSeparatorMachine,
  ...MilkTestingEquipment,
  ...MilkAnalyzerMachines,
];

export default function ProductTools() {
  return (
    <>
      <ProductSearchTool products={allProducts} />

      <ProductDetailsTool products={allProducts} />

      <SparePartsTools spareParts={spareParts} />

      <ProductEnquiryTool />
    </>
  );
}
