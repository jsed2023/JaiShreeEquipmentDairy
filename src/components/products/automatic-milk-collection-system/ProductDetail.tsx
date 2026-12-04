
import { useState } from "react";
import type { KeyboardEvent } from "react";

import type { ModalData, SpecsRow } from "@/types";

import {
  Activity,
  Award,
  Box,
  CheckCircle2,
  Database,
  Display,
  Globe,
  Layout,
  Milk,
  Monitor,
  Zap,
  type LucideIcon,
} from "lucide-react";

import { CgDetailsMore } from "react-icons/cg";
import { MdOutlineAutoAwesome } from "react-icons/md";
import { RiMoneyRupeeCircleLine } from "react-icons/ri";

import ImageSlider from "@/components/imageSlider";
import BuyNowModal from "@/components/buyNowModal";

import { automaticMilkCollectionSystem } from "@/config/products";

type ProductTab = "description" | "specifications" | "applications";

interface ProductDetailProps {
  productSlug: string;
}

interface FeatureItem {
  id: string;
  key: string;
  value: string;
}

const featureIconMap: Record<string, LucideIcon> = {
  "design type": Layout,
  brand: Award,
  "equipment type": Monitor,
  display: Display,
  "ac power supply voltage": Zap,
  "power supply": Zap,
  "country of origin": Globe,
  "usage/application": Milk,
  application: Milk,
  phase: Activity,
  "machine body material": Box,
  capacity: Database,
  price: Award,
};

function getFeatureIcon(key: string): LucideIcon {
  return featureIconMap[key.toLowerCase()] || CheckCircle2;
}

export default function ProductDetail({
  productSlug,
}: ProductDetailProps) {
  const [isOpen, setIsOpen] = useState(false);

  const [activeTab, setActiveTab] =
    useState<ProductTab>("specifications");

  const [modalData, setModalData] = useState<ModalData>({
    modalType: "BN",
    equipmentName: "",
    equipmentImage: "",
    equipmentPrice: "",
  });

  // Find product by URL slug
  const normalizedSlug = decodeURIComponent(productSlug).toLowerCase();

  const product = automaticMilkCollectionSystem.find(
    (item) => item.url.toLowerCase() === normalizedSlug
  );

  // Product not found
  if (!product) {
    return (
      <section className="mx-auto my-10 max-w-3xl rounded-xl border border-gray-200 p-8 text-center dark:border-zinc-700">
        <h1 className="text-2xl font-bold">
          Product Not Found
        </h1>

        <p className="mt-3 text-gray-600 dark:text-gray-400">
          Sorry, the requested product could not be found.
        </p>

        <a
          href="/automatic-milk-collection-system"
          className="mt-6 inline-flex rounded-lg bg-blue-600 px-5 py-3 font-semibold text-white transition-colors hover:bg-blue-700"
        >
          View All Products
        </a>
      </section>
    );
  }

  // Product features
  const features = product.features as FeatureItem[];

  // Optional product applications
  const applications = (
    product as typeof product & {
      applications?: string | string[];
    }
  ).applications;

  // Previous and next products
  const currentIndex = automaticMilkCollectionSystem.findIndex(
    (item) => item.url.toLowerCase() === product.url.toLowerCase()
  );

  const prevProduct =
    currentIndex > 0
      ? automaticMilkCollectionSystem[currentIndex - 1]
      : null;

  const nextProduct =
    currentIndex >= 0 &&
    currentIndex < automaticMilkCollectionSystem.length - 1
      ? automaticMilkCollectionSystem[currentIndex + 1]
      : null;

  // Close modal
  const onClose = () => {
    setIsOpen(false);
  };

  // Buy Now
  const handleBuyNow = () => {
    setModalData({
      modalType: "BN",
      equipmentName: product.name,
      equipmentPrice: String(product.price ?? ""),
      equipmentImage: "",
    });

    setIsOpen(true);
  };

  // Technical Details
  const handleTechnicalDetails = () => {
    if (!product.moreDetails) return;

    setModalData({
      modalType: "GMD",
      equipmentName: product.name,
      equipmentImage: product.moreDetails,
      equipmentPrice: "",
    });

    setIsOpen(true);
  };

  // Product navigation URLs
  const prevUrl = prevProduct
    ? `/automatic-milk-collection-system/${prevProduct.url}`
    : undefined;

  const nextUrl = nextProduct
    ? `/automatic-milk-collection-system/${nextProduct.url}`
    : undefined;

  // Product tabs
  const tabs: {
    id: ProductTab;
    label: string;
  }[] = [
    {
      id: "description",
      label: "Description",
    },
    {
      id: "specifications",
      label: "Technical Specifications",
    },
    {
      id: "applications",
      label: "Applications",
    },
  ];

  // Keyboard navigation between tabs
  const handleTabKeyDown = (
    event: KeyboardEvent<HTMLButtonElement>
  ) => {
    const currentTabIndex = tabs.findIndex(
      (tab) => tab.id === activeTab
    );

    let nextIndex = currentTabIndex;

    switch (event.key) {
      case "ArrowRight":
        nextIndex = (currentTabIndex + 1) % tabs.length;
        break;

      case "ArrowLeft":
        nextIndex =
          (currentTabIndex - 1 + tabs.length) % tabs.length;
        break;

      case "Home":
        nextIndex = 0;
        break;

      case "End":
        nextIndex = tabs.length - 1;
        break;

      default:
        return;
    }

    event.preventDefault();

    const nextTab = tabs[nextIndex];

    setActiveTab(nextTab.id);

    event.currentTarget.parentElement
      ?.querySelector<HTMLButtonElement>(
        `#${nextTab.id}-tab`
      )
      ?.focus();
  };

  return (
    <div className="mb-10">
      <section
        key={product.id}
        className="flex flex-col gap-y-8 rounded-md py-4 dark:bg-[#27272a] sm:gap-y-10 sm:p-4"
      >
        {/* PRODUCT HEADER */}
        <div className="flex flex-col gap-y-4">
          <div className="mx-auto inline-flex max-w-[95%] items-center justify-center rounded-full border border-purple-400/30 bg-gradient-to-r from-purple-500/10 via-blue-500/10 to-cyan-500/10 px-4 py-2 sm:px-5 sm:py-2.5">
            <h1 className="animate-title-gradient bg-clip-text text-center text-lg font-bold text-transparent sm:text-xl md:text-2xl">
              {product.name}
            </h1>
          </div>

          <p className="px-2 text-center text-sm text-stone-700 dark:text-gray-400 sm:text-base">
            {product.smallDesc}
          </p>
        </div>

        {/* IMAGE AND PRODUCT DETAILS */}
        <div className="grid gap-6 lg:grid-cols-12 lg:gap-8">
          {/* PRODUCT IMAGE */}
          <div className="lg:col-span-4">
            <div className="lg:sticky lg:top-24">
              <ImageSlider
                images={product.images}
                productName={product.name}
              />
            </div>
          </div>

          {/* PRODUCT INFORMATION */}
          <div className="lg:col-span-8">
            <h2 className="text-xl font-bold sm:text-2xl lg:text-3xl">
              {product.name}
            </h2>

            <div className="mt-3 flex flex-wrap items-center gap-3 sm:gap-4">
              <p className="text-2xl font-bold text-blue-600 sm:text-3xl">
                {product.price
                  ? `₹ ${product.price}`
                  : "Get Best Price"}
              </p>

              <button
                type="button"
                onClick={handleBuyNow}
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-700 sm:px-5 sm:py-3 sm:text-base"
              >
                <RiMoneyRupeeCircleLine className="text-xl" />
                Buy Now
              </button>
            </div>

            <p className="mt-4 text-sm leading-7 text-gray-600 dark:text-gray-300 sm:text-base">
              {product.smallDesc}
            </p>

            {/* PRODUCT FEATURES */}
            <div className="mt-6">
              <h2 className="mb-4 text-lg font-bold tracking-wide sm:text-xl">
                Product Features
              </h2>

              {features.length > 0 ? (
                <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 sm:gap-3 lg:grid-cols-4">
                  {features.map((feature, index) => {
                    const FeatureIcon = getFeatureIcon(feature.key);

                    return (
                      <div
                        key={`${product.id}-feature-${feature.id}-${index}`}
                        className="flex min-w-0 items-start gap-2 rounded-lg border border-gray-200 bg-white p-2.5 transition-all hover:border-blue-300 hover:shadow-sm dark:border-zinc-600 dark:bg-zinc-800 sm:gap-3 sm:p-3"
                      >
                        <div className="flex shrink-0 items-center justify-center rounded-md bg-blue-50 p-2 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400">
                          <FeatureIcon
                            size={18}
                            strokeWidth={2}
                            className="sm:h-5 sm:w-5"
                          />
                        </div>

                        <div className="min-w-0">
                          <p className="break-words text-[10px] font-medium leading-4 text-gray-500 dark:text-gray-400 sm:text-xs">
                            {feature.key}
                          </p>

                          <p className="mt-0.5 break-words text-xs font-semibold leading-5 text-gray-800 dark:text-gray-100 sm:text-sm">
                            {feature.value}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  Product features are not currently available.
                </p>
              )}
            </div>
          </div>
        </div>

        {/* FIXED RATE */}
        <p className="inline-flex flex-wrap items-center justify-center gap-2 rounded-xl border border-purple-400/30 bg-gradient-to-r from-purple-500/10 via-blue-500/10 to-cyan-500/10 px-3 py-3 text-center text-xs font-semibold backdrop-blur-sm dark:text-purple-300 sm:gap-3 sm:rounded-full sm:px-5 sm:py-2.5 sm:text-base">
          <MdOutlineAutoAwesome className="animate-pulse text-lg text-purple-600 dark:text-purple-400 sm:text-xl" />

          <span className="bg-gradient-to-r from-purple-600 to-cyan-500 bg-clip-text text-transparent">
            Fixed Rate. No Bargaining.
          </span>

          <span className="bg-gradient-to-r from-purple-600 to-cyan-500 bg-clip-text text-transparent">
            कीमत तय है। मोलभाव नहीं होगा।
          </span>
        </p>

        {/* PRODUCT INFORMATION TABS */}
        <section className="mt-3 w-full sm:mt-6">
          {/* TAB NAVIGATION */}
          <div
            role="tablist"
            aria-label="Product information"
            className="flex w-full items-stretch overflow-x-auto border-b-2 border-gray-200 scrollbar-hide dark:border-zinc-700 sm:border-b-4"
          >
            {tabs.map((tab) => (
              <button
                key={tab.id}
                id={`${tab.id}-tab`}
                type="button"
                role="tab"
                aria-selected={activeTab === tab.id}
                aria-controls={`${tab.id}-panel`}
                tabIndex={activeTab === tab.id ? 0 : -1}
                onClick={() => setActiveTab(tab.id)}
                onKeyDown={handleTabKeyDown}
                className={`
                  relative -mb-0.5 shrink-0 whitespace-nowrap border-b-2
                  px-4 py-3 text-sm font-semibold transition-colors duration-300
                  focus-visible:outline-2 focus-visible:outline-offset-[-4px]
                  focus-visible:outline-blue-700
                  sm:-mb-1 sm:border-b-4 sm:px-6 sm:py-4 sm:text-base
                  lg:flex-1 lg:text-lg
                  ${
                    activeTab === tab.id
                      ? "border-[#1d3f9c] text-[#e3262e]"
                      : "border-transparent text-[#606d7e] hover:text-[#e3262e]"
                  }
                `}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* TAB CONTENT */}
          <div className="mt-5 min-h-[180px] sm:mt-8">
            {/* DESCRIPTION TAB */}
            <div
              id="description-panel"
              role="tabpanel"
              aria-labelledby="description-tab"
              hidden={activeTab !== "description"}
              tabIndex={0}
            >
              <div className="space-y-4 px-1 sm:space-y-5 sm:px-4">
                <h2 className="text-lg font-bold text-stone-800 dark:text-white sm:text-2xl">
                  {product.name} - Description
                </h2>

                <p className="whitespace-pre-line text-sm leading-7 text-stone-700 dark:text-gray-300 sm:text-base sm:leading-8">
                  {product.desc || product.smallDesc}
                </p>
              </div>
            </div>

            {/* TECHNICAL SPECIFICATIONS TAB */}
            <div
              id="specifications-panel"
              role="tabpanel"
              aria-labelledby="specifications-tab"
              hidden={activeTab !== "specifications"}
              tabIndex={0}
            >
              <div className="space-y-5 px-1 sm:space-y-6 sm:px-4">
                <h2 className="text-lg font-bold text-stone-800 dark:text-white sm:text-2xl">
                  Technical Specifications of {product.name}
                </h2>

                {product.specsTable &&
                product.specsTable.length > 0 ? (
                  <div className="overflow-hidden rounded-lg border border-gray-300 dark:border-zinc-600">
                    <table className="w-full border-collapse text-left text-xs sm:text-sm">
                      <tbody>
                        {product.specsTable.map(
                          (row: SpecsRow, index: number) => (
                            <tr
                              key={`${product.id}-technical-${index}`}
                              className="border-b border-gray-200 last:border-b-0 hover:bg-gray-50 dark:border-zinc-600 dark:hover:bg-zinc-800"
                            >
                              <th className="w-[42%] bg-gray-100 px-3 py-3 font-semibold text-stone-800 dark:bg-zinc-800 dark:text-gray-200 sm:w-1/3 sm:px-4 sm:py-3">
                                {row.label}
                              </th>

                              <td className="break-words px-3 py-3 text-stone-700 dark:text-gray-300 sm:px-4">
                                {row.value}
                              </td>
                            </tr>
                          )
                        )}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <p className="rounded-lg border border-dashed border-gray-300 p-4 text-sm text-gray-500 dark:border-zinc-600 dark:text-gray-400">
                    Technical specifications are not currently available for this product.
                  </p>
                )}
              </div>
            </div>

            {/* APPLICATIONS TAB */}
            <div
              id="applications-panel"
              role="tabpanel"
              aria-labelledby="applications-tab"
              hidden={activeTab !== "applications"}
              tabIndex={0}
            >
              <div className="space-y-4 px-1 sm:space-y-5 sm:px-4">
                <h2 className="text-lg font-bold text-stone-800 dark:text-white sm:text-2xl">
                  Applications of {product.name}
                </h2>

                {applications ? (
                  Array.isArray(applications) ? (
                    <ul className="grid gap-2 sm:grid-cols-2 sm:gap-3">
                      {applications.map((application, index) => (
                        <li
                          key={`${product.id}-application-${index}`}
                          className="flex items-start gap-2 rounded-lg border border-gray-200 p-3 text-sm text-stone-700 dark:border-zinc-600 dark:text-gray-300 sm:text-base"
                        >
                          <CheckCircle2
                            size={18}
                            className="mt-0.5 shrink-0 text-green-600"
                          />

                          <span>{application}</span>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="whitespace-pre-line text-sm leading-7 text-stone-700 dark:text-gray-300 sm:text-base sm:leading-8">
                      {applications}
                    </p>
                  )
                ) : (
                  <p className="text-sm text-stone-600 dark:text-gray-400">
                    Application details are not currently available for this product.
                  </p>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* ACTION BUTTONS */}
        <div className="flex w-full flex-wrap justify-center gap-3 px-2 md:justify-end md:px-10 lg:px-20">
          {product.moreDetails && (
            <button
              type="button"
              onClick={handleTechnicalDetails}
              className="inline-flex w-44 items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-blue-700 sm:w-48 sm:text-base"
            >
              <CgDetailsMore className="text-xl" />
              Technical Details
            </button>
          )}

          <button
            type="button"
            onClick={handleBuyNow}
            className="inline-flex w-44 items-center justify-center gap-2 rounded-lg border border-gray-300 bg-white px-4 py-3 text-sm font-semibold text-black transition-colors hover:bg-gray-100 dark:border-gray-600 dark:bg-zinc-800 dark:text-white dark:hover:bg-zinc-700 sm:w-48 sm:text-base"
          >
            <RiMoneyRupeeCircleLine className="text-xl" />
            Buy Now
          </button>
        </div>
      </section>

      {/* FAQ */}
      <section className="mt-8 rounded-xl border border-gray-200 bg-gradient-to-r from-blue-50 via-purple-50 to-cyan-50 p-4 dark:border-zinc-700 dark:from-zinc-900 dark:via-zinc-800 dark:to-zinc-900 sm:mt-10 sm:p-6 md:p-8">
        <h2 className="mb-5 text-xl font-bold sm:mb-6 sm:text-2xl">
          Frequently Asked Questions
        </h2>

        <div className="space-y-5 sm:space-y-6">
          <div>
            <h3 className="text-base font-semibold sm:text-lg">
              What is {product.name}?
            </h3>

            <p className="mt-1 text-sm leading-7 text-gray-700 dark:text-gray-300 sm:text-base">
              {product.name} is designed to improve dairy operations
              by providing reliable performance, accurate results,
              and easy operation.
            </p>
          </div>

          <div>
            <h3 className="text-base font-semibold sm:text-lg">
              Why should I choose {product.name}?
            </h3>

            <p className="mt-1 text-sm leading-7 text-gray-700 dark:text-gray-300 sm:text-base">
              {product.name} offers high accuracy, durable construction,
              low maintenance, and is suitable for dairy farms, milk
              collection centres, and cooperative societies.
            </p>
          </div>

          <div>
            <h3 className="text-base font-semibold sm:text-lg">
              Is {product.name} suitable for commercial use?
            </h3>

            <p className="mt-1 text-sm leading-7 text-gray-700 dark:text-gray-300 sm:text-base">
              Yes, {product.name} is ideal for commercial dairy
              applications and can be used in milk collection centres,
              dairy plants, and private dairies.
            </p>
          </div>

          <div>
            <h3 className="text-base font-semibold sm:text-lg">
              Do you provide installation and support for {product.name}?
            </h3>

            <p className="mt-1 text-sm leading-7 text-gray-700 dark:text-gray-300 sm:text-base">
              Yes, we provide installation guidance, technical support,
              and after-sales service for {product.name}.
            </p>
          </div>
        </div>
      </section>

      {/* PREVIOUS / NEXT */}
      <nav
        className="mt-8 w-full sm:mt-10"
        aria-label="Product navigation"
      >
        <div className="flex w-full items-center justify-between">
          {prevProduct && prevUrl ? (
            <a
              href={prevUrl}
              className="inline-flex items-center rounded-md bg-blue-100 px-3 py-2 text-sm font-medium text-blue-700 transition-colors hover:bg-blue-200"
            >
              ← Previous
            </a>
          ) : (
            <div />
          )}

          {nextProduct && nextUrl ? (
            <a
              href={nextUrl}
              className="inline-flex items-center rounded-md bg-purple-100 px-3 py-2 text-sm font-medium text-purple-700 transition-colors hover:bg-purple-200"
            >
              Next →
            </a>
          ) : (
            <div />
          )}
        </div>

        <div className="mt-2 flex justify-between gap-4 text-xs text-gray-600 dark:text-gray-400">
          <div className="max-w-[45%] truncate">
            {prevProduct?.name}
          </div>

          <div className="max-w-[45%] truncate text-right">
            {nextProduct?.name}
          </div>
        </div>
      </nav>

      {/* BUY NOW / TECHNICAL DETAILS MODAL */}
      <BuyNowModal
        isModelOpen={isOpen}
        onClose={onClose}
        modalData={modalData}
      />
    </div>
  );
}
