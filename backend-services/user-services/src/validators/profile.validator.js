import { z } from "zod";

const optionalUrl = z
  .string()
  .trim()
  .url("Please provide a valid URL")
  .max(300, "URL must be at most 300 characters")
  .optional();

export const updateProfileSchema = z
  .object({
    firstName: z
      .string({ invalid_type_error: "First name must be a string" })
      .trim()
      .min(2, "First name must be at least 2 characters")
      .max(50, "First name cannot surpass 50 characters")
      .optional(),
    lastName: z
      .string({ invalid_type_error: "Last name must be a string" })
      .trim()
      .max(50, "Last name must be at most 50 characters")
      .optional(),
    age: z
      .number({ invalid_type_error: "Age must be a number" })
      .int("Age must be a whole number")
      .min(18, "Must be at least 18 years old")
      .max(100, "Please provide a valid age")
      .optional(),
    gender: z
      .enum(["male", "female", "other"], {
        errorMap: () => ({ message: "Gender must be male, female, or other" }),
      })
      .optional(),
    photoUrl: optionalUrl,
    headline: z
      .string({ invalid_type_error: "Headline must be a string" })
      .trim()
      .max(120, "Headline must be at most 120 characters")
      .optional(),
    about: z
      .string({ invalid_type_error: "About must be a string" })
      .trim()
      .max(1000, "About must be at most 1000 characters")
      .optional(),
    skills: z
      .array(
        z
          .string({ invalid_type_error: "Each skill must be a string" })
          .trim()
          .min(1, "Skill cannot be empty")
          .max(40, "Skill must be at most 40 characters")
      )
      .max(25, "You can add up to 25 skills")
      .optional(),
    experienceYears: z
      .number({ invalid_type_error: "Experience must be a number" })
      .min(0, "Experience cannot be negative")
      .max(50, "Experience must be at most 50 years")
      .optional(),
    lookingFor: z
      .array(
        z
          .string({ invalid_type_error: "Each item must be a string" })
          .trim()
          .min(1)
          .max(50)
      )
      .max(10, "You can select up to 10 preferences")
      .optional(),
    githubUrl: optionalUrl,
    linkedinUrl: optionalUrl,
    portfolioUrl: optionalUrl,
    location: z
      .string({ invalid_type_error: "Location must be a string" })
      .trim()
      .max(100, "Location must be at most 100 characters")
      .optional(),
    openToCollab: z
      .boolean({ invalid_type_error: "openToCollab must be true or false" })
      .optional(),
  })
  .strict();