
import { useState } from "react";

import type { ModalData, SpecsRow } from "@/types";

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
    event: React.KeyboardEvent<HTMLButtonElement>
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
        className="flex flex-col gap-y-10 rounded-md py-4 dark:bg-[#27272a] sm:p-4"
      >
        {/* PRODUCT HEADER */}
        <div className="flex flex-col gap-y-4">
          <div className="mx-auto inline-flex max-w-[95%] items-center justify-center rounded-full border border-purple-400/30 bg-linear-to-r from-purple-500/10 via-blue-500/10 to-cyan-500/10 px-5 py-2.5 backdrop-blur-sm">
            <h1 className="animate-title-gradient bg-clip-text text-center text-lg font-bold text-transparent sm:text-xl md:text-2xl">
              {product.name}
            </h1>
          </div>

          <p className="text-center text-stone-700 dark:text-gray-400 max-sm:px-2">
            {product.smallDesc}
          </p>
        </div>

        {/* IMAGE AND FEATURES */}
        <div className="grid gap-8 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <div className="sticky top-24">
              <ImageSlider
                images={product.images}
                productName={product.name}
              />
            </div>
          </div>

          <div className="lg:col-span-5">
            <h2 className="text-3xl font-bold">
              {product.name}
            </h2>

            <div className="mt-3 flex flex-wrap items-center gap-4">
              <p className="text-2xl font-bold text-blue-600 sm:text-3xl">
                {product.price
                  ? `₹ ${product.price}`
                  : "Get Best Price"}
              </p>

              <button
                type="button"
                onClick={handleBuyNow}
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-5 py-3 font-semibold text-white transition-colors hover:bg-blue-700"
              >
                <RiMoneyRupeeCircleLine className="text-xl" />
                Buy Now
              </button>
            </div>

            <p className="mt-4 text-gray-600 dark:text-gray-300">
              {product.smallDesc}
            </p>

            <h2 className="mt-6 font-bold tracking-widest underline">
              Features:
            </h2>

            <ul className="mt-8 space-y-3">
              {product.features.map((feature, index) => (
                <li
                  key={`${product.id}-feature-${feature.id}-${index}`}
                  className="flex gap-3"
                >
                  <span className="text-green-600">✔</span>

                  <div>
                    <b>{feature.key}</b> : {feature.value}
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* FIXED RATE */}
        <p className="inline-flex flex-wrap items-center justify-center gap-3 rounded-full border border-purple-400/30 bg-linear-to-r from-purple-500/10 via-blue-500/10 to-cyan-500/10 px-5 py-2.5 text-base font-semibold text-purple-700 backdrop-blur-sm dark:text-purple-300">
          <MdOutlineAutoAwesome className="animate-pulse text-xl text-purple-600 dark:text-purple-400" />

          <span className="bg-linear-to-r from-purple-600 to-cyan-500 bg-clip-text text-transparent">
            Fixed Rate. No Bargaining.
          </span>

          <span className="bg-linear-to-r from-purple-600 to-cyan-500 bg-clip-text text-transparent">
            कीमत तय है। मोलभाव नहीं होगा।
          </span>
        </p>

        {/* PRODUCT INFORMATION TABS */}
        <section className="mt-6 w-full">

          {/* TAB NAVIGATION */}
          <div
            role="tablist"
            aria-label="Product information"
            className="flex w-full items-stretch overflow-x-auto border-b-[6px] border-gray-200 scrollbar-hide dark:border-zinc-700"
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
                  relative -mb-[6px] flex-1 shrink-0
                  whitespace-nowrap border-b-[6px]
                  px-5 py-5 text-center
                  text-[clamp(18px,3.5vw,44px)]
                  font-semibold transition-colors duration-300
                  focus-visible:outline-2
                  focus-visible:outline-offset-[-4px]
                  focus-visible:outline-blue-700
                  max-md:flex-none max-md:px-6 max-md:py-4
                  max-md:text-xl max-sm:px-5 max-sm:text-lg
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
          <div className="mt-8 min-h-[180px]">

            {/* DESCRIPTION TAB */}
            <div
              id="description-panel"
              role="tabpanel"
              aria-labelledby="description-tab"
              hidden={activeTab !== "description"}
              tabIndex={0}
            >
              <div className="space-y-5 px-2 md:px-4">

                <h2 className="text-2xl font-bold text-stone-800 dark:text-white">
                  {product.name} - Description
                </h2>

                <p className="whitespace-pre-line leading-8 text-stone-700 dark:text-gray-300">
                  {product.desc || product.smallDesc}
                </p>

                <h3 className="text-xl font-bold text-stone-800 dark:text-white">
                  Key Features
                </h3>

                <ul className="space-y-3">
                  {product.features.map((feature, index) => (
                    <li
                      key={`${product.id}-description-${index}`}
                      className="flex gap-3 text-stone-700 dark:text-gray-300"
                    >
                      <span className="text-green-600">✔</span>

                      <span>
                        <b>{feature.key}:</b> {feature.value}
                      </span>
                    </li>
                  ))}
                </ul>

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
              <div className="space-y-6 px-2 md:px-4">

                <h2 className="text-2xl font-bold text-stone-800 dark:text-white">
                  Technical Specifications of {product.name}
                </h2>

                {/* GENERAL SPECIFICATIONS */}
                <div className="overflow-x-auto">
                  <table className="w-full border-collapse border border-gray-300 dark:border-zinc-600">
                    <thead>
                      <tr className="bg-gray-100 dark:bg-zinc-800">
                        <th className="border border-gray-300 p-3 text-left dark:border-zinc-600">
                          Feature
                        </th>

                        <th className="border border-gray-300 p-3 text-left dark:border-zinc-600">
                          Value
                        </th>
                      </tr>
                    </thead>

                    <tbody>
                      {product.features.map((item, index) => (
                        <tr
                          key={`${product.id}-spec-${index}`}
                          className="transition-colors hover:bg-gray-50 dark:hover:bg-zinc-800"
                        >
                          <td className="border border-gray-300 p-3 font-semibold dark:border-zinc-600">
                            {item.key}
                          </td>

                          <td className="border border-gray-300 p-3 dark:border-zinc-600">
                            {item.value}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* DETAILED TECHNICAL SPECIFICATIONS */}
                {product.specsTable &&
                  product.specsTable.length > 0 && (
                    <div>
                      <h3 className="mb-4 text-xl font-bold text-stone-800 dark:text-white">
                        Detailed Technical Specifications
                      </h3>

                      <div className="overflow-x-auto">
                        <table className="w-full border-collapse border border-gray-300 dark:border-zinc-600">
                          <tbody>
                            {product.specsTable.map(
                              (row: SpecsRow, index: number) => (
                                <tr
                                  key={`${product.id}-technical-${index}`}
                                  className="border-b border-gray-300 dark:border-zinc-600"
                                >
                                  <td className="w-1/3 border border-gray-300 bg-gray-100 p-3 font-semibold text-stone-800 dark:border-zinc-600 dark:bg-zinc-800 dark:text-gray-200">
                                    {row.label}
                                  </td>

                                  <td className="border border-gray-300 p-3 text-stone-700 dark:border-zinc-600 dark:text-gray-300">
                                    {row.value}
                                  </td>
                                </tr>
                              )
                            )}
                          </tbody>
                        </table>
                      </div>
                    </div>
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
              <div className="space-y-5 px-2 md:px-4">

                <h2 className="text-2xl font-bold text-stone-800 dark:text-white">
                  Applications of {product.name}
                </h2>

                {applications ? (
                  Array.isArray(applications) ? (
                    <ul className="space-y-3">
                      {applications.map(
                        (application, index) => (
                          <li
                            key={`${product.id}-application-${index}`}
                            className="flex gap-3 text-stone-700 dark:text-gray-300"
                          >
                            <span className="text-green-600">
                              ✔
                            </span>

                            <span>{application}</span>
                          </li>
                        )
                      )}
                    </ul>
                  ) : (
                    <p className="whitespace-pre-line leading-8 text-stone-700 dark:text-gray-300">
                      {applications}
                    </p>
                  )
                ) : (
                  <p className="text-stone-600 dark:text-gray-400">
                    Application details are not currently available for this product.
                  </p>
                )}

              </div>
            </div>

          </div>
        </section>

        {/* ACTION BUTTONS */}
        <div className="flex w-full flex-wrap justify-center gap-4 px-2 md:justify-end md:px-20">
          {product.moreDetails && (
            <button
              type="button"
              onClick={handleTechnicalDetails}
              className="inline-flex w-48 items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-3 font-semibold text-white transition-colors hover:bg-blue-700"
            >
              <CgDetailsMore className="text-xl" />
              Technical Details
            </button>
          )}

          <button
            type="button"
            onClick={handleBuyNow}
            className="inline-flex w-48 items-center justify-center gap-2 rounded-lg border border-gray-300 bg-white px-4 py-3 font-semibold text-black transition-colors hover:bg-gray-100 dark:border-gray-600 dark:bg-zinc-800 dark:text-white dark:hover:bg-zinc-700"
          >
            <RiMoneyRupeeCircleLine className="text-xl" />
            Buy Now
          </button>
        </div>
      </section>

      {/* FAQ */}
      <section className="mt-10 rounded-xl border border-gray-200 bg-linear-to-r from-blue-50 via-purple-50 to-cyan-50 p-6 dark:border-zinc-700 dark:from-zinc-900 dark:via-zinc-800 dark:to-zinc-900 md:p-8">
        <h2 className="mb-6 text-2xl font-bold">
          Frequently Asked Questions
        </h2>

        <div className="space-y-6">
          <div>
            <h3 className="text-lg font-semibold">
              What is {product.name}?
            </h3>

            <p>
              {product.name} is designed to improve dairy operations
              by providing reliable performance, accurate results,
              and easy operation.
            </p>
          </div>

          <div>
            <h3 className="text-lg font-semibold">
              Why should I choose {product.name}?
            </h3>

            <p>
              {product.name} offers high accuracy, durable construction,
              low maintenance, and is suitable for dairy farms, milk
              collection centres, and cooperative societies.
            </p>
          </div>

          <div>
            <h3 className="text-lg font-semibold">
              Is {product.name} suitable for commercial use?
            </h3>

            <p>
              Yes, {product.name} is ideal for commercial dairy
              applications and can be used in milk collection centres,
              dairy plants, and private dairies.
            </p>
          </div>

          <div>
            <h3 className="text-lg font-semibold">
              Do you provide installation and support for {product.name}?
            </h3>

            <p>
              Yes, we provide installation guidance, technical support,
              and after-sales service for {product.name}.
            </p>
          </div>
        </div>
      </section>

      {/* PREVIOUS / NEXT */}
      <nav
        className="mt-10 w-full"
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

        <div className="mt-2 flex justify-between text-xs text-gray-600 dark:text-gray-400">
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
