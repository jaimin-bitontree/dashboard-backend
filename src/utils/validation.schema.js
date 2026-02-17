const { z, email } = require('zod');

const nameRegex = /^[A-Za-z]+( [A-Za-z]+)*$/;
const nameSchema = z
  .string()
  .trim()
  .regex(nameRegex, 'Name must Contain letters and single space between words');

// const emailRegex=/^[^\s@]+@[^\s@]+\.[^\s@]+$/
const emailSchema = z
  .string()
  .trim()
  .toLowerCase()
  .max(100)
  .email('email format is invalid');
const passwordRegex =
  /^(?=\S{8,}$)(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&#])[A-Za-z\d@$!%*?&#]+$/;

const passwordSchema = z
  .string()
  .trim()
  .regex(
    passwordRegex,
    'Password must be at least 8 characters long and include 1 uppercase letter, 1 lowercase letter, 1 number, and 1 special character.'
  );

const signupSchema = z
  .object({
    name: nameSchema,
    email: emailSchema,
    password: passwordSchema,
    confirm_password: z.string(),
  })
  .refine((data) => data.password === data.confirm_password, {
    message: 'password do not match',
    path: ['confirm_password'],
  });

const loginSchema = z.object({
  email: emailSchema,
  password: passwordSchema,
});

const resetPasswordSchema = z
  .object({
    oldPassword: passwordSchema,
    newPassword: passwordSchema,
    confirmPassword: z.string().min(1, 'Confirm password is required'),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: 'Password do not match',
    path: ['confirm_password'],
  })
  .refine((data) => data.newPassword !== data.oldPassword, {
    message: 'NewPassword and old password not be same',
    path: ['newPassword'],
  });
const updateProfileSchema = z.object({
  name: nameSchema,
});
const checkEmail = z.object({
  email: emailSchema,
});
const forgotPasswordSchema = z
  .object({
    newPassword: passwordSchema,
    confirmPassword: z.string().min(1, 'Confirm password is required'),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: 'new password and confirm password do not match',
    path: ['confirmPassword'],
  });
module.exports = {
  signupSchema,
  loginSchema,
  resetPasswordSchema,
  updateProfileSchema,
  checkEmail,
  forgotPasswordSchema,
};
