
import { useState } from "react";

import type {
  ModalData,
  SpecsRow,
  ApplicationRow,
  FeatureRow,
} from "@/types";

import ImageSlider from "@/components/imageSlider";
import BuyNowModal from "@/components/buyNowModal";

import { creamSeparatorMachine } from "@/config/products";

interface ProductDetailProps {
  productSlug: string;
}

const tabs = [
  "Features",
  "Specifications",
  "Description",
  "Applications",
] as const;

type TabName = (typeof tabs)[number];

export default function ProductDetail({
  productSlug,
}: ProductDetailProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<TabName>("Features");

  const [modalData, setModalData] = useState<ModalData>({
    modalType: "BN",
    equipmentName: "",
    equipmentImage: "",
    equipmentPrice: "",
  });

  // Find product by URL slug

  const normalizedSlug = decodeURIComponent(productSlug)
    .trim()
    .toLowerCase();

  const allDairyEquipments = creamSeparatorMachine;

  const product = allDairyEquipments.find(
    (item) => item.url.trim().toLowerCase() === normalizedSlug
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
          href="/dairy-equipment"
          className="mt-6 inline-flex rounded-lg bg-blue-600 px-5 py-3 font-semibold text-white transition-colors hover:bg-blue-700"
        >
          View All Dairy Equipment
        </a>
      </section>
    );
  }

  // Product data

  const features: FeatureRow[] = product.features ?? [];

  const specifications: SpecsRow[] = product.specsTable ?? [];

  const applications: ApplicationRow[] = product.applications ?? [];

  // Previous and next products

  const currentIndex = allDairyEquipments.findIndex(
    (item) => item.url.trim().toLowerCase() === product.url.trim().toLowerCase()
  );

  const prevProduct =
    currentIndex > 0
      ? allDairyEquipments[currentIndex - 1]
      : null;

  const nextProduct =
    currentIndex >= 0 &&
    currentIndex < allDairyEquipments.length - 1
      ? allDairyEquipments[currentIndex + 1]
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
    ? `/dairy-equipment/${prevProduct.url}`
    : undefined;

  const nextUrl = nextProduct
    ? `/dairy-equipment/${nextProduct.url}`
    : undefined;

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
  
          {/* IMAGE AND PRODUCT DETAILS */}
          <div className="grid gap-8 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <div className="sticky top-24">
                <ImageSlider
                  images={product.images}
                  productName={product.name}
                />
              </div>
            </div>
  
            <div className="lg:col-span-8">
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
                  className="rounded-lg bg-blue-600 px-5 py-3 font-semibold text-white transition-colors hover:bg-blue-700"
                >
                  Buy Now
                </button>
              </div>
  
              <p className="mt-4 text-gray-600 dark:text-gray-300">
                {product.smallDesc}
              </p>
            </div>
          </div>
  
          {/* FIXED RATE */}
          <div className="flex flex-wrap items-center justify-center gap-3 rounded-full border border-purple-400/30 bg-linear-to-r from-purple-500/10 via-blue-500/10 to-cyan-500/10 px-5 py-3 text-center backdrop-blur-sm">
            <span className="bg-linear-to-r from-purple-600 to-cyan-500 bg-clip-text font-semibold text-transparent">
              Fixed Rate. No Bargaining.
            </span>
  
            <span className="bg-linear-to-r from-purple-600 to-cyan-500 bg-clip-text font-semibold text-transparent">
              कीमत तय है। मोलभाव नहीं होगा।
            </span>
          </div>
  
          {/* PRODUCT TABS */}
          <div className="mt-6">
            <div
              role="tablist"
              aria-label="Product information"
              className="grid grid-cols-2 gap-2 border-b border-gray-300 dark:border-zinc-600 sm:grid-cols-4"
            >
              {tabs.map((tab, index) => (
                <button
                  key={tab}
                  id={`product-tab-${index}`}
                  type="button"
                  role="tab"
                  aria-selected={activeTab === tab}
                  aria-controls="product-tabpanel"
                  tabIndex={activeTab === tab ? 0 : -1}
                  onClick={() => setActiveTab(tab)}
                  onKeyDown={(event) => {
                    let nextIndex = index;
  
                    switch (event.key) {
                      case "ArrowRight":
                        nextIndex = (index + 1) % tabs.length;
                        break;
                      case "ArrowLeft":
                        nextIndex = (index - 1 + tabs.length) % tabs.length;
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
                    setActiveTab(tabs[nextIndex]);
                    document.getElementById(`product-tab-${nextIndex}`)?.focus();
                  }}
                  className={`rounded-t-lg px-3 py-3 text-sm font-semibold transition-colors sm:text-base ${
                    activeTab === tab
                      ? "border-b-2 border-blue-600 bg-blue-100 text-blue-700 dark:bg-zinc-700 dark:text-blue-400"
                      : "text-gray-600 hover:bg-gray-200 dark:text-gray-300 dark:hover:bg-zinc-700"
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>
  
            {/* TAB CONTENT */}
            <div
              id="product-tabpanel"
              className="mt-6 min-h-40"
              role="tabpanel"
              aria-labelledby={`product-tab-${tabs.indexOf(activeTab)}`}
              tabIndex={0}
            >
              {/* FEATURES TAB */}
              {activeTab === "Features" && (
                <div>
                  <h2 className="mb-4 text-2xl font-bold">
                    Product Features
                  </h2>
  
                  {features.length > 0 ? (
                    <div className="overflow-x-auto">
                      <table className="w-full border-collapse border border-gray-300 dark:border-zinc-600">
                        <thead>
                          <tr className="bg-gray-200 dark:bg-zinc-700">
                            <th className="border border-gray-300 p-3 text-left dark:border-zinc-600">
                              Feature
                            </th>
                            <th className="border border-gray-300 p-3 text-left dark:border-zinc-600">
                              Value
                            </th>
                          </tr>
                        </thead>
  
                        <tbody>
                          {features.map((feature) => (
                            <tr key={feature.id}>
                              <td className="border border-gray-300 p-3 font-semibold dark:border-zinc-600">
                                {feature.key}
                              </td>
                              <td className="border border-gray-300 p-3 dark:border-zinc-600">
                                {feature.value}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  ) : (
                    <p className="text-gray-600 dark:text-gray-400">
                      Product features are currently unavailable.
                    </p>
                  )}
                </div>
              )}
  
              {/* SPECIFICATIONS TAB */}
              {activeTab === "Specifications" && (
                <div>
                  <h2 className="mb-4 text-2xl font-bold">
                    Technical Specifications
                  </h2>
  
                  {specifications.length > 0 ? (
                    <div className="overflow-x-auto">
                      <table className="w-full border-collapse border border-gray-300 dark:border-zinc-600">
                        <thead>
                          <tr className="bg-gray-200 dark:bg-zinc-700">
                            <th className="border border-gray-300 p-3 text-left dark:border-zinc-600">
                              Specification
                            </th>
                            <th className="border border-gray-300 p-3 text-left dark:border-zinc-600">
                              Details
                            </th>
                          </tr>
                        </thead>
  
                        <tbody>
                          {specifications.map((row, index) => (
                            <tr key={`${row.label}-${index}`}>
                              <td className="border border-gray-300 p-3 font-semibold dark:border-zinc-600">
                                {row.label}
                              </td>
                              <td className="border border-gray-300 p-3 dark:border-zinc-600">
                                {row.value}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  ) : (
                    <p className="text-gray-600 dark:text-gray-400">
                      Specifications are currently unavailable.
                    </p>
                  )}
                </div>
              )}
  
              {/* DESCRIPTION TAB */}
              {activeTab === "Description" && (
                <div>
                  <h2 className="mb-4 text-2xl font-bold">
                    Product Description
                  </h2>
  
                  <div className="rounded-lg bg-white p-5 leading-7 text-stone-700 shadow-sm dark:bg-zinc-800 dark:text-gray-300">
                    {product.desc ? (
                      <p className="whitespace-pre-line">
                        {product.desc}
                      </p>
                    ) : (
                      <p>
                        Product description is currently unavailable.
                      </p>
                    )}
                  </div>
                </div>
              )}
  
              {/* APPLICATIONS TAB */}
              {activeTab === "Applications" && (
                <div>
                  <h2 className="mb-4 text-2xl font-bold">
                    Product Applications
                  </h2>
  
                  {applications.length > 0 ? (
                    <div className="overflow-x-auto">
                      <table className="w-full border-collapse border border-gray-300 dark:border-zinc-600">
                        <thead>
                          <tr className="bg-gray-200 dark:bg-zinc-700">
                            <th className="border border-gray-300 p-3 text-left dark:border-zinc-600">
                              Application
                            </th>
                            <th className="border border-gray-300 p-3 text-left dark:border-zinc-600">
                              Usage
                            </th>
                          </tr>
                        </thead>
  
                        <tbody>
                          {applications.map((application, index) => (
                            <tr key={`${application.name}-${index}`}>
                              <td className="border border-gray-300 p-3 font-semibold dark:border-zinc-600">
                                {application.name}
                              </td>
                              <td className="border border-gray-300 p-3 dark:border-zinc-600">
                                {application.usage}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  ) : (
                    <p className="text-gray-600 dark:text-gray-400">
                      Product applications are currently unavailable.
                    </p>
                  )}
                </div>
              )}
            </div>
          </div>

        {/* ACTION BUTTONS */}

        <div className="flex w-full flex-wrap justify-center gap-4 px-2 md:justify-end md:px-20">
          {product.moreDetails && (
            <button
              type="button"
              onClick={handleTechnicalDetails}
              className="w-48 rounded-lg bg-blue-600 px-4 py-3 font-semibold text-white transition-colors hover:bg-blue-700"
            >
              Technical Details
            </button>
          )}

          <button
            type="button"
            onClick={handleBuyNow}
            className="w-48 rounded-lg border border-gray-300 bg-white px-4 py-3 font-semibold text-black transition-colors hover:bg-gray-100 dark:border-gray-600 dark:bg-zinc-800 dark:text-white dark:hover:bg-zinc-700"
          >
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
              {product.name} is designed to support dairy operations
              through its specified features and functionality.
            </p>
          </div>

          <div>
            <h3 className="text-lg font-semibold">
              Why should I choose {product.name}?
            </h3>

            <p>
              {product.name} is designed for its intended dairy
              application and can be selected according to your
              equipment requirements.
            </p>
          </div>

          <div>
            <h3 className="text-lg font-semibold">
              Is {product.name} suitable for commercial use?
            </h3>

            <p>
              Please check the product specifications and application
              requirements to confirm its suitability for your
              commercial operation.
            </p>
          </div>

          <div>
            <h3 className="text-lg font-semibold">
              Do you provide installation and support for {product.name}?
            </h3>

            <p>
              Contact us for information about installation guidance,
              technical support, and after-sales service for {product.name}.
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

          {/* PREVIOUS */}

          {prevProduct && prevUrl ? (
            <a
              href={prevUrl}
              className="rounded-md bg-blue-100 px-3 py-2 text-sm font-medium text-blue-700 transition-colors hover:bg-blue-200"
            >
              Previous
            </a>
          ) : (
            <div />
          )}

          {/* NEXT */}

          {nextProduct && nextUrl ? (
            <a
              href={nextUrl}
              className="rounded-md bg-purple-100 px-3 py-2 text-sm font-medium text-purple-700 transition-colors hover:bg-purple-200"
            >
              Next
            </a>
          ) : (
            <div />
          )}
        </div>

        {/* PRODUCT NAMES */}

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
