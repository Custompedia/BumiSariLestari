/** One photo for every step of an order, in the order of EXPORT_STEPS (features/export-process). */
export const STEP_PHOTOS: readonly { src: string; focus?: string }[] = [
  { src: "/img/products/honey-sweet-potato.jpg" },
  { src: "/img/about/packs-in-carton.jpg", focus: "50% 60%" },
  { src: "/img/home/crates-purple.jpg", focus: "50% 60%" },
  { src: "/img/home/packing-line.jpg", focus: "70% 50%" },
  { src: "/img/home/pallet.jpg", focus: "50% 35%" },
  { src: "/img/home/loading.jpg", focus: "50% 40%" },
];
