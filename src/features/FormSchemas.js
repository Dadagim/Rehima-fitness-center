import { z } from "zod";

export const LoginSchema = z.object({
    username: z.string().min(1, 'username is required'),
    password: z.string().min(8, "Password  must be at least 8 character")
})
export const SubjectSchema  = z.object({
    name: z.string().min(2, 'Name is required'),
    description: z.string().optional(),
    user: z.number(),
    image: z.any()
})

export const TopicSchema = z.object({
    name: z.string().min(3, 'Name is required'),
    detail: z.string().optional(),
    grade: z.number().min(1, 'Grade is required'),
    subject: z.number()
})

export const RegistrationSchema = z.object({
    username: z.string().min(3, "Username must be at least 3 characters").max(150),
    email: z.string().email("Enter a valid email address"),
    password: z.string().min(8, "Password must be at least 8 characters").max(128),
    password_confirm: z.string().min(1, "Please confirm your password").max(128),
}).refine((data) => data.password === data.password_confirm, {
    message: "Passwords do not match",
    path: ["password_confirm"],
});