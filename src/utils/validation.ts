const MAX_IMAGE_SIZE_BYTES = 5 * 1024 * 1024;
const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

export function validateImageFile(file: File): string | null {
  if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
    return 'Please select a JPG, PNG, or WebP image file.';
  }

  if (file.size > MAX_IMAGE_SIZE_BYTES) {
    return 'Image file size must be 5 MB or smaller.';
  }

  return null;
}

export interface ItemFormValues {
  title: string;
  description: string;
  category: string;
  campusLocation: string;
  eventDate: string;
}

export function validateItemForm(values: ItemFormValues): Partial<Record<keyof ItemFormValues, string>> {
  const errors: Partial<Record<keyof ItemFormValues, string>> = {};

  if (values.title.trim().length < 4) {
    errors.title = 'Please provide a descriptive title (at least 4 characters).';
  }

  if (values.description.trim().length < 15) {
    errors.description = 'Please include identifying details (at least 15 characters).';
  }

  if (!values.category || values.category === 'all') {
    errors.category = 'Please choose an item category.';
  }

  if (!values.campusLocation || values.campusLocation === 'all') {
    errors.campusLocation = 'Please select a campus building or location.';
  }

  if (!values.eventDate) {
    errors.eventDate = 'Please select when the item was lost or found.';
  } else {
    const todayIso = new Date().toISOString().split('T')[0];
    if (values.eventDate > todayIso) {
      errors.eventDate = 'Event date cannot be in the future.';
    }
  }

  return errors;
}
