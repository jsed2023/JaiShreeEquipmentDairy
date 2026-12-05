
import { useState } from "react";

import type { ModalData } from "@/types";

import ImageSlider from "@/components/imageSlider";
import BuyNowModal from "@/components/buyNowModal";

import { creamSeparatorMachine } from "@/config/products";

import { MdOutlineAutoAwesome } from "react-icons/md";
import { CgDetailsMore } from "react-icons/cg";
import { RiMoneyRupeeCircleLine } from "react-icons/ri";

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
  // =========================
  // STATE
  // =========================

  const [isOpen, setIsOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<TabName>("Features");

  const [modalData, setModalData] = useState<ModalData>({
    modalType: "BN",
    equipmentName: "",
    equipmentImage: "",
    equipmentPrice: "",
  });

  // =========================
  // PRODUCT
  // =========================

  const normalizedSlug = decodeURIComponent(productSlug).toLowerCase();

  const allDairyEquipments = creamSeparatorMachine;

  const product = allDairyEquipments.find(
    (item) => item.url.toLowerCase() === normalizedSlug
  );

  // =========================
  // PRODUCT NOT FOUND
  // =========================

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

  // =========================
  // PREVIOUS / NEXT PRODUCT
  // =========================

  const currentIndex = allDairyEquipments.findIndex(
    (item) => item.url.toLowerCase() === product.url.toLowerCase()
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

  // =========================
  // APPLICATIONS
  // =========================

  const applications =
    "applications" in product &&
    Array.isArray(product.applications)
      ? product.applications
      : [];

  // =========================
  // MODAL HANDLERS
  // =========================

  const onClose = () => setIsOpen(false);

  const handleBuyNow = () => {
    setModalData({
      modalType: "BN",
      equipmentName: product.name,
      equipmentPrice: String(product.price ?? ""),
      equipmentImage: "",
    });

    setIsOpen(true);
  };

  const handleTechnicalDetails = () => {
    if (!product.moreDetails) return;

    setModalData({
      modalType: "GMD",
      equipmentImage: product.moreDetails,
      equipmentName: product.name,
      equipmentPrice: "",
    });

    setIsOpen(true);
  };

  // =========================
  // PREVIOUS / NEXT URLS
  // =========================

  const prevUrl = prevProduct
    ? `/dairy-equipment/${prevProduct.url}`
    : undefined;

  const nextUrl = nextProduct
    ? `/dairy-equipment/${nextProduct.url}`
    : undefined;

  // =========================
  // RENDER
  // =========================

  return (
    <div className="mb-10">
      <section
        key={product.id}
        className="flex flex-col gap-y-10 rounded-md bg-[rgb(244,244,245)] py-4 dark:bg-[#27272a] sm:p-4"
      >
        {/* PRODUCT TITLE */}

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
          {/* IMAGE */}

          <div className="lg:col-span-4">
            <div className="sticky top-24">
              <ImageSlider
                images={product.images}
                productName={product.name}
              />
            </div>
          </div>

          {/* PRODUCT INFORMATION */}

          <div className="lg:col-span-5">
            <h2 className="text-3xl font-bold">
              {product.name}
            </h2>

            <div className="mt-3 flex flex-wrap items-center gap-4">
              {/* PRICE */}

              <p className="text-2xl font-bold text-blue-600 sm:text-3xl">
                {product.price
                  ? `₹ ${product.price}`
                  : "Get Best Price"}
              </p>

              {/* BUY NOW */}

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
          </div>
        </div>

        {/* FIXED PRICE */}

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

        <section className="mt-4">
          {/* TAB NAVIGATION */}

          <div className="mb-6 w-full border-b border-gray-200 dark:border-zinc-700">
            <div className="grid w-full grid-cols-4">
              {tabs.map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setActiveTab(tab)}
                  aria-pressed={activeTab === tab}
                  className={`w-full border-b-2 px-1 py-4 text-center text-[10px] font-semibold transition-colors sm:px-3 sm:text-sm md:text-base ${
                    activeTab === tab
                      ? "border-blue-600 text-blue-600 dark:text-blue-400"
                      : "border-transparent text-gray-500 hover:border-gray-300 hover:text-blue-600 dark:text-gray-400"
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>
          </div>

          {/* 1. FEATURES */}

          {activeTab === "Features" && (
            product.features.length > 0 ? (
              <div className="w-full overflow-hidden rounded-2xl border border-gray-300 dark:border-zinc-600">
                <table className="w-full border-collapse text-left">
                  <tbody>
                    {product.features.map((feature, index) => (
                      <tr
                        key={`${product.id}-feature-${feature.id}-${index}`}
                        className={
                          index !== product.features.length - 1
                            ? "border-b border-gray-200 dark:border-zinc-700"
                            : ""
                        }
                      >
                        <th className="w-1/3 bg-gray-100 px-3 py-3 text-sm font-semibold text-gray-900 dark:bg-zinc-800 dark:text-gray-100 sm:px-4 sm:text-base">
                          {feature.key}
                        </th>

                        <td className="bg-white px-3 py-3 text-sm text-slate-700 dark:bg-zinc-900 dark:text-gray-300 sm:px-4 sm:text-base">
                          {feature.value}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="py-8 text-center text-gray-500">
                Features not available.
              </p>
            )
          )}

          {/* 2. SPECIFICATIONS */}

          {activeTab === "Specifications" && (
            product.specsTable && product.specsTable.length > 0 ? (
              <div className="w-full overflow-hidden rounded-xl border border-gray-300 dark:border-zinc-600">
                <table className="w-full border-collapse text-left">
                  <tbody>
                    {product.specsTable.map((spec, index) => (
                      <tr
                        key={`${product.id}-spec-${index}`}
                        className="border-b border-gray-200 last:border-0 dark:border-zinc-700"
                      >
                        <th className="w-1/3 bg-gray-100 p-3 font-semibold text-gray-800 dark:bg-zinc-800 dark:text-gray-200">
                          {spec.label}
                        </th>

                        <td className="p-3 text-gray-700 dark:text-gray-300">
                          {spec.value}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="py-8 text-center text-gray-500">
                Technical specifications not available.
              </p>
            )
          )}

          {/* 3. DESCRIPTION */}

          {activeTab === "Description" && (
            <div className="rounded-xl border border-gray-200 bg-gray-50 p-5 leading-7 text-gray-700 dark:border-zinc-700 dark:bg-zinc-800 dark:text-gray-300">
              {product.desc || "Description not available."}
            </div>
          )}

          {/* 4. APPLICATIONS */}

          {activeTab === "Applications" && (
            applications.length > 0 ? (
              <div className="w-full overflow-hidden rounded-xl border border-gray-300 dark:border-zinc-600">
                <table className="w-full border-collapse text-left">
                  <thead>
                    <tr className="border-b border-gray-200 dark:border-zinc-700">
                      <th className="w-1/3 bg-gray-100 px-3 py-3 font-bold text-gray-900 dark:bg-zinc-800 dark:text-gray-100">
                        Application
                      </th>

                      <th className="bg-gray-100 px-3 py-3 font-bold text-gray-900 dark:bg-zinc-800 dark:text-gray-100">
                        Usage
                      </th>
                    </tr>
                  </thead>

                  <tbody>
                    {applications.map((application, index) => (
                      <tr
                        key={`${product.id}-application-${index}`}
                        className="border-b border-gray-200 last:border-0 dark:border-zinc-700"
                      >
                        <th className="w-1/3 bg-gray-100 px-3 py-3 font-semibold text-gray-900 dark:bg-zinc-800 dark:text-gray-100">
                          {application.name}
                        </th>

                        <td className="bg-white px-3 py-3 text-gray-700 dark:bg-zinc-900 dark:text-gray-300">
                          {application.usage}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="py-8 text-center text-gray-500">
                Applications not available.
              </p>
            )
          )}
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
              Yes, {product.name} is ideal for commercial dairy applications
              and can be used in milk collection centres, dairy plants,
              and private dairies.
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
          {/* PREVIOUS */}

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

          {/* NEXT */}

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
