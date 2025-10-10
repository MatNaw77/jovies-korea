import { defineType } from "sanity";

export const product = defineType({
  name: "product",
  title: "Product",
  type: "document",
  fields: [
    { name: "name", title: "Name", type: "string" },
    {
      name: "category",
      title: "Category",
      type: "string",
      options: {
        list: [
          { title: "T-Shirts", value: "t-shirts" },
          { title: "Hoodies", value: "hoodies" },
          { title: "Long pants", value: "long_pants" },
          { title: "Short pants", value: "short_pants" },
          { title: "Jackets", value: "jackets" },
          { title: "Dresses", value: "dresses" },
          { title: "Skirts", value: "skirts" },
          { title: "Shoes", value: "shoes" },
          { title: "Accessories", value: "accessories" },
          { title: "Sets", value: "sets" },
          { title: "Sweatshirts", value: "sweatshirts" },
        ],
        layout: "dropdown",
      },
      validation: (Rule) => Rule.required(),
    },
    { name: "description", title: "Description", type: "text" },
    { name: "price", title: "Price", type: "number" },
    {
      name: "images",
      title: "Images",
      type: "array",
      of: [{ type: "image", options: { hotspot: true } }],
    },
    {
      name: "isDiscount",
      title: "Discount?",
      type: "boolean",
      initialValue: false,
    },
    {
      name: "discountValue",
      title: "Discount Value",
      type: "number",
      hidden: ({ parent }) => !parent?.isDiscount,
    },
    {
      name: "createdAt",
      title: "Created At",
      type: "datetime",
      initialValue: () => new Date().toISOString(),
    },
  ],
});
