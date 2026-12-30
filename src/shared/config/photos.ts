/**
 * The photo each place on the site ships with, by the name it has in the CMS (cms/pages.ts). `focus` keeps the subject
 * in view when the photo is cropped (CSS object-position). Components ask for one with `photo(key)` of
 * getPageContent() (src/shared/cms), which gives the one chosen in the dashboard when there is one.
 */
export const PHOTOS = {
  "home.hero": { src: "/img/home/hero.jpg" },
  "principles.farmers": { src: "/img/home/farmers.jpg", focus: "72% 60%" },
  "principles.care": { src: "/img/home/melon-sorting.jpg", focus: "55% 50%" },
  "principles.standards": { src: "/img/home/cold-storage.jpg", focus: "60% 50%" },
  "principles.reach": { src: "/img/home/loading.jpg", focus: "50% 45%" },
  "home.quality.field": { src: "/img/home/farmers.jpg", focus: "72% 60%" },
  "home.quality.table": { src: "/img/home/potato-sorting.jpg", focus: "85% 58%" },
  "home.quality.panel.field": { src: "/img/home/field.jpg", focus: "40% 60%" },
  "home.quality.panel.table": { src: "/img/home/packing-hall.jpg", focus: "50% 80%" },
  "home.quality.panel.proof": { src: "/img/home/cartons.jpg", focus: "55% 50%" },
  "stages.sorting": { src: "/img/home/melon-packing.jpg", focus: "50% 35%" },
  "stages.quality-control": { src: "/img/home/weighing-wide.jpg", focus: "50% 100%" },
  "stages.packing": { src: "/img/home/beans-packing.jpg", focus: "50% 63%" },
  "stages.shipping": { src: "/img/home/loading.jpg", focus: "50% 32%" },

  "about.opening": { src: "/img/about/watermelon-wall.jpg" },
  "about.crew": { src: "/img/home/packing-hall.jpg", focus: "50% 56%" },
  "about.farmers.field": { src: "/img/home/field.jpg" },
  "about.farmers.farmers": { src: "/img/home/farmers.jpg", focus: "78% 60%" },
  "about.farmers.watermelon": { src: "/img/about/watermelon-harvest.jpg" },
  "about.farmers.salak": { src: "/img/about/salak-heap.jpg" },
  "about.farmers.pineapple": { src: "/img/about/pineapple-rows.jpg" },
  "about.farmers.mural": { src: "/img/home/warehouse.jpg" },
  // the same stages as on Home, one step closer: the hands, the scale, the table
  "about.work.sorting": { src: "/img/home/melon-sorting.jpg", focus: "70% 50%" },
  "about.work.quality-control": { src: "/img/home/weighing-wide.jpg", focus: "50% 60%" },
  "about.work.packing": { src: "/img/home/beans-packing.jpg", focus: "50% 75%" },
  "steps.quote": { src: "/img/about/step-quotation.jpg", focus: "50% 55%" },
  "steps.order": { src: "/img/about/packs-in-carton.jpg", focus: "50% 60%" },
  "steps.harvest": { src: "/img/home/crates-purple.jpg", focus: "50% 60%" },
  "steps.control": { src: "/img/about/step-quality-control.jpg", focus: "50% 60%" },
  "steps.documents": { src: "/img/home/pallet.jpg", focus: "50% 35%" },
  "steps.shipping": { src: "/img/home/loading.jpg", focus: "50% 40%" },
  "about.quality": { src: "/img/home/cold-storage.jpg" },
  "about.quality.checks.0": { src: "/img/about/check-sorting.jpg", focus: "50% 45%" },
  "about.quality.checks.1": { src: "/img/about/check-weighing.jpg", focus: "50% 60%" },
  "about.quality.checks.2": { src: "/img/about/baby-potato-packs.jpg" },
  "about.goals.0": { src: "/img/products/rock-melon.jpg", focus: "50% 45%" },
  "about.goals.1": { src: "/img/categories/purple-sweet-potato.jpg" },
  "about.goals.2": { src: "/img/about/papaya.jpg" },
  "about.goals.3": { src: "/img/home/crates.jpg" },

  "categories.fruits.0": { src: "/img/products/papaya-rows.jpg", focus: "50% 50%" },
  "categories.fruits.cutout": { src: "/img/cutouts/products/salak.webp" },
  "categories.tubers.0": { src: "/img/categories/sweet-potato-crates.jpg", focus: "60% 100%" },
  "categories.tubers.1": { src: "/img/categories/purple-sweet-potato.jpg", focus: "50% 50%" },
  "categories.tubers.2": { src: "/img/categories/granola-potato.jpg", focus: "50% 50%" },
  "categories.tubers.cutout": { src: "/img/cutouts/products/granola-potato.webp" },
  "categories.vegetables.0": { src: "/img/categories/kabocha-heap.jpg", focus: "50% 50%" },
  "categories.vegetables.cutout": { src: "/img/cutouts/products/kabocha.webp" },

  "contact.place": { src: "/img/home/warehouse.jpg", focus: "30% 50%" },
  "inquiry.photo": { src: "/img/home/crates.jpg" },
  "footer.photo": { src: "/img/home/container-loading.jpg", focus: "62% 26%" },
} as const satisfies Record<string, { src: string; focus?: string }>;

export type PhotoKey = keyof typeof PHOTOS;
