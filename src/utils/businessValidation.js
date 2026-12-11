export const validateBusinessData = (data) => {
  const errors = [];

  // Validate business name
  if (data.businessName !== undefined) {
    if (typeof data.businessName !== "string" || !data.businessName.trim()) {
      errors.push("Business name must be a valid string.");
    }
  }

  // Validate email
  if (data.email !== undefined && data.email !== "") {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (typeof data.email !== "string" || !emailRegex.test(data.email)) {
      errors.push("Please provide a valid email address.");
    }
  }

  // Validate phone numbers
  const phoneFields = ["phone", "whatsappNumber"];

  for (const field of phoneFields) {
    if (data[field] !== undefined && data[field] !== "") {
      const phoneRegex = /^\+?[0-9]{7,15}$/;

      if (typeof data[field] !== "string" || !phoneRegex.test(data[field])) {
        errors.push(`${field} must contain a valid phone number.`);
      }
    }
  }

  // Validate social links
  if (data.socialLinks !== undefined) {
    const socialFields = ["instagram", "facebook", "tiktok", "twitter"];

    if (
      !data.socialLinks ||
      typeof data.socialLinks !== "object" ||
      Array.isArray(data.socialLinks)
    ) {
      errors.push("Social links must be an object.");
    } else {
      for (const field of socialFields) {
        const value = data.socialLinks[field];

        if (value !== undefined && value !== "") {
          try {
            const url = new URL(value);

            if (!["http:", "https:"].includes(url.protocol)) {
              errors.push(`${field} must use HTTP or HTTPS.`);
            }
          } catch {
            errors.push(`${field} must be a valid URL.`);
          }
        }
      }
    }
  }

  return errors;
};
