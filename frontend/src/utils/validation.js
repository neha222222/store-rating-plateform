// Validation rules for forms

export const validateName = (name) => {
  if (!name || name.trim().length < 20) {
    return 'Name must be at least 20 characters long';
  }
  if (name.trim().length > 60) {
    return 'Name must not exceed 60 characters';
  }
  return '';
};

export const validateEmail = (email) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!email || !emailRegex.test(email)) {
    return 'Please enter a valid email address';
  }
  return '';
};

export const validatePassword = (password) => {
  if (!password || password.length < 8) {
    return 'Password must be at least 8 characters long';
  }
  if (password.length > 16) {
    return 'Password must not exceed 16 characters';
  }
  if (!/[A-Z]/.test(password)) {
    return 'Password must contain at least one uppercase letter';
  }
  if (!/[!@#$%^&*]/.test(password)) {
    return 'Password must contain at least one special character (!@#$%^&*)';
  }
  return '';
};

export const validateAddress = (address) => {
  if (address && address.trim().length > 400) {
    return 'Address must not exceed 400 characters';
  }
  return '';
};

export const validateRating = (rating) => {
  const numRating = parseInt(rating);
  if (isNaN(numRating) || numRating < 1 || numRating > 5) {
    return 'Rating must be between 1 and 5';
  }
  return '';
};

// Form validation helper
export const validateForm = (formData, requiredFields = []) => {
  const errors = {};
  
  // Check required fields
  requiredFields.forEach(field => {
    if (!formData[field] || formData[field].toString().trim() === '') {
      errors[field] = `${field.charAt(0).toUpperCase() + field.slice(1)} is required`;
    }
  });
  
  // Validate specific fields
  if (formData.name !== undefined) {
    const nameError = validateName(formData.name);
    if (nameError) errors.name = nameError;
  }
  
  if (formData.email !== undefined) {
    const emailError = validateEmail(formData.email);
    if (emailError) errors.email = emailError;
  }
  
  if (formData.password !== undefined) {
    const passwordError = validatePassword(formData.password);
    if (passwordError) errors.password = passwordError;
  }
  
  if (formData.newPassword !== undefined) {
    const passwordError = validatePassword(formData.newPassword);
    if (passwordError) errors.newPassword = passwordError;
  }
  
  if (formData.address !== undefined) {
    const addressError = validateAddress(formData.address);
    if (addressError) errors.address = addressError;
  }
  
  if (formData.rating !== undefined) {
    const ratingError = validateRating(formData.rating);
    if (ratingError) errors.rating = ratingError;
  }
  
  // Confirm password validation
  if (formData.confirmPassword !== undefined && formData.password) {
    if (formData.confirmPassword !== formData.password) {
      errors.confirmPassword = 'Passwords do not match';
    }
  }
  
  if (formData.confirmNewPassword !== undefined && formData.newPassword) {
    if (formData.confirmNewPassword !== formData.newPassword) {
      errors.confirmNewPassword = 'Passwords do not match';
    }
  }
  
  return {
    isValid: Object.keys(errors).length === 0,
    errors
  };
};
