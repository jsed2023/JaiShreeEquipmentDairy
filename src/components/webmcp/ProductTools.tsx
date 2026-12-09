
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

const allProducts = [
  ...automaticMilkCollectionSystem,
  ...creamSeparatorMachine,
  ...MilkTestingEquipment,
  ...MilkAnalyzerMachines,
];

export default function ProductTools() {
  return (
    <>
      {/* Dairy Equipment Product Tools */}
      <ProductSearchTool products={allProducts} />
      <ProductDetailsTool products={allProducts} />

      {/* Spare Parts Tools */}
      <SparePartsTools spareParts={spareParts} />
    </>
  );
}
