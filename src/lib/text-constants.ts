import productTexts from "@/data/hardcoded-text.json";

export const PRODUCT_TEXTS = productTexts.products;
export const PRODUCT_EDIT_TEXTS = productTexts.product_edit;
export const CATEGORY_TEXTS = productTexts.categories;

export const PRODUCT_STATUS_OPTIONS = [
  { value: "draft", label: "Draft" },
  { value: "published", label: "Published" },
  { value: "archived", label: "Archive" },
];

export const CATEGORY_STATUS_OPTIONS = [
  { value: "Active", label: "Active" },
  { value: "Inactive", label: "Inactive" },
];

export const CATEGORY_OPTIONS = [
  { value: "Women", label: "Women" },
  { value: "Men", label: "Men" },
];
