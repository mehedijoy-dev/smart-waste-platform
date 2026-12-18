import { z } from "zod";

export const registerSchema = z
  .object({
    name: z.string().min(2, "Name must be at least 2 characters"),
    email: z.email("Enter a valid email address"),
    phone: z
      .string()
      .regex(
        /^(\+?88)?01[3-9]\d{8}$/,
        "Enter a valid Bangladeshi phone number",
      ),
    password: z.string().min(6, "Password must be at least 6 characters"),
    confirmPassword: z.string(),
  })
  .refine((d) => d.password === d.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

export const loginSchema = z.object({
  email: z.email("Enter a valid email address"),
  password: z.string().min(1, "Password is required"),
});

export type RegisterValues = z.infer<typeof registerSchema>;
export type LoginValues = z.infer<typeof loginSchema>;
export const categoryFormSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters").max(60),
  description: z
    .string()
    .trim()
    .min(10, "Description must be at least 10 characters")
    .max(500),
  image: z.string().min(1, "Category image is required"),
  pricePerKg: z.number("Price is required").min(0, "Price cannot be negative"),
  acceptedExamples: z.string(),
  isActive: z.boolean(),
});

export type CategoryFormValues = z.infer<typeof categoryFormSchema>;
export const areaFormSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Area name must be at least 2 characters")
    .max(80),
  city: z.string().trim().min(2, "City or district is required").max(80),
  description: z.string().trim().min(5, "Add a short description").max(300),
  isActive: z.boolean(),
});

export type AreaFormValues = z.infer<typeof areaFormSchema>;
const phonePattern = /^(\+?88)?01[3-9]\d{8}$/;

export const operatorCreateSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters").max(80),
  email: z.email("Enter a valid email address"),
  phone: z
    .string()
    .regex(phonePattern, "Enter a valid Bangladeshi phone number"),
  password: z
    .string()
    .min(6, "Temporary password must be at least 6 characters"),
  isActive: z.boolean(),
});

export const operatorEditSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters").max(80),
  email: z.string(),
  phone: z
    .string()
    .regex(phonePattern, "Enter a valid Bangladeshi phone number"),
  password: z.string(),
  isActive: z.boolean(),
});

export type OperatorFormValues = z.infer<typeof operatorCreateSchema>;
