import { Calendar, Camera, ClipboardPlus, MapPin, Tag, Trash2, Upload } from 'lucide-react';
import {
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type DragEvent,
  type FormEvent,
} from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Alert,
  Button,
  Card,
  CardContent,
  CardHeader,
  Input,
  Select,
  Textarea,
} from '@/components/ui';
import { CAMPUS_LOCATIONS, ITEM_CATEGORIES } from '@/constants';
import { itemsService } from '@/services';
import type { ItemType } from '@/types';
import { cn, validateImageFile, validateItemForm } from '@/utils';

interface ReportItemFormProps {
  userId?: string;
  isConfigured: boolean;
  initialType?: ItemType;
}

const CONTACT_PREFERENCES = [
  { value: 'in_app', label: 'In-App Claim Verification (Recommended)' },
  { value: 'security_desk', label: 'Drop-off / Pickup at Campus Security Desk' },
  { value: 'university_email', label: 'University Email Coordination' },
] as const;

export function ReportItemForm({
  userId,
  isConfigured,
  initialType = 'lost',
}: ReportItemFormProps) {
  const navigate = useNavigate();
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [reportType, setReportType] = useState<ItemType>(initialType);
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<string>(ITEM_CATEGORIES[0].value);
  const [campusLocation, setCampusLocation] = useState<string>(CAMPUS_LOCATIONS[0].value);
  const [locationDetails, setLocationDetails] = useState('');
  const [eventDate, setEventDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [description, setDescription] = useState('');
  const [contactPreference, setContactPreference] = useState('in_app');

  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreviewUrl, setImagePreviewUrl] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const isDisabled = !userId || !isConfigured;

  useEffect(() => {
    return () => {
      if (imagePreviewUrl) {
        URL.revokeObjectURL(imagePreviewUrl);
      }
    };
  }, [imagePreviewUrl]);

  const applySelectedFile = (file: File | undefined) => {
    if (!file) return;

    const validationError = validateImageFile(file);
    if (validationError) {
      setFieldErrors((prev) => ({ ...prev, image: validationError }));
      return;
    }

    if (imagePreviewUrl) {
      URL.revokeObjectURL(imagePreviewUrl);
    }

    setFieldErrors((prev) => {
      const { image: _removed, ...rest } = prev;
      return rest;
    });
    setImageFile(file);
    setImagePreviewUrl(URL.createObjectURL(file));
  };

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    applySelectedFile(event.target.files?.[0]);
  };

  const handleDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setIsDragging(false);
    if (isDisabled) return;
    applySelectedFile(event.dataTransfer.files?.[0]);
  };

  const handleRemoveImage = () => {
    if (imagePreviewUrl) {
      URL.revokeObjectURL(imagePreviewUrl);
    }
    setImageFile(null);
    setImagePreviewUrl(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitError(null);

    if (!userId) {
      setSubmitError('Please sign in before submitting a report.');
      return;
    }

    const errors = validateItemForm({
      title,
      description,
      category,
      campusLocation,
      eventDate,
    });

    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }

    setFieldErrors({});
    setIsSubmitting(true);

    const result = await itemsService.createItem(userId, {
      type: reportType,
      title,
      description,
      category,
      campusLocation,
      locationDetails,
      eventDate,
      imageFile,
      contactPreference,
    });

    setIsSubmitting(false);

    if (result.error || !result.data) {
      setSubmitError(result.error ?? 'Could not save your report. Please try again.');
      return;
    }

    navigate(`/items/${result.data.id}`);
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-lg font-bold text-white">Item Report Details</h2>
            <p className="text-xs text-zinc-400">
              Provide accurate details so the rightful owner or finder can recognize the item.
            </p>
          </div>
          <div
            role="radiogroup"
            aria-label="Report type"
            className="inline-flex rounded-xl border border-zinc-800 bg-zinc-950 p-1 self-start"
          >
            {(['lost', 'found'] as const).map((type) => (
              <button
                key={type}
                type="button"
                role="radio"
                aria-checked={reportType === type}
                onClick={() => setReportType(type)}
                className={cn(
                  'rounded-lg px-4 py-1.5 text-xs font-semibold capitalize transition-colors cursor-pointer',
                  reportType === type
                    ? 'bg-orange-500 text-white shadow-xs'
                    : 'text-zinc-400 hover:text-orange-400',
                )}
              >
                {type} Item
              </button>
            ))}
          </div>
        </div>
      </CardHeader>

      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-5" noValidate>
          {submitError && (
            <Alert variant="error" title="Submission Failed">
              {submitError}
            </Alert>
          )}

          <Input
            label="Item Title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder={
              reportType === 'lost'
                ? 'e.g., Navy Herschel Backpack with Laptop Sleeve'
                : 'e.g., Silver Casio Watch Found Near Library Stairs'
            }
            error={fieldErrors.title}
            disabled={isDisabled || isSubmitting}
            required
          />

          <div className="grid gap-4 sm:grid-cols-2">
            <Select
              label="Category"
              options={ITEM_CATEGORIES}
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              error={fieldErrors.category}
              disabled={isDisabled || isSubmitting}
            />
            <Select
              label="Campus Building / Location"
              options={CAMPUS_LOCATIONS}
              value={campusLocation}
              onChange={(e) => setCampusLocation(e.target.value)}
              error={fieldErrors.campusLocation}
              disabled={isDisabled || isSubmitting}
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label={reportType === 'lost' ? 'Date Lost' : 'Date Found'}
              type="date"
              value={eventDate}
              onChange={(e) => setEventDate(e.target.value)}
              error={fieldErrors.eventDate}
              leftIcon={<Calendar className="h-4 w-4" aria-hidden="true" />}
              disabled={isDisabled || isSubmitting}
              required
            />
            <Input
              label="Specific Spot (Optional)"
              value={locationDetails}
              onChange={(e) => setLocationDetails(e.target.value)}
              placeholder="e.g., 2nd Floor Quiet Study Wing"
              leftIcon={<MapPin className="h-4 w-4" aria-hidden="true" />}
              disabled={isDisabled || isSubmitting}
            />
          </div>

          <Textarea
            label="Description & Identifying Details"
            rows={4}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder={
              reportType === 'lost'
                ? 'Describe color, brand, stickers, or distinguishing marks (avoid sharing sensitive ID numbers publicly).'
                : 'Describe general appearance and where it was found. Keep one subtle detail private to verify the true owner.'
            }
            error={fieldErrors.description}
            helperText="Minimum 15 characters. Clear details speed up verification."
            disabled={isDisabled || isSubmitting}
            required
          />

          <Select
            label="Handover Preference"
            options={CONTACT_PREFERENCES}
            value={contactPreference}
            onChange={(e) => setContactPreference(e.target.value)}
            disabled={isDisabled || isSubmitting}
          />

          {/* Photo Upload */}
          <div>
            <span className="mb-1.5 block text-sm font-medium text-zinc-200">
              Item Photo (Optional)
            </span>

            {imagePreviewUrl ? (
              <div className="relative overflow-hidden rounded-xl border border-zinc-800 bg-zinc-950">
                <img
                  src={imagePreviewUrl}
                  alt="Selected item preview"
                  className="max-h-64 w-full bg-zinc-950 object-contain"
                />
                <div className="flex items-center justify-between border-t border-zinc-800 bg-zinc-900 px-4 py-2.5 text-xs">
                  <span className="truncate font-medium text-zinc-200">
                    {imageFile?.name}
                  </span>
                  <button
                    type="button"
                    onClick={handleRemoveImage}
                    disabled={isSubmitting}
                    className="inline-flex items-center gap-1 font-semibold text-rose-400 hover:text-rose-300 cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    Remove
                  </button>
                </div>
              </div>
            ) : (
              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  if (!isDisabled) setIsDragging(true);
                }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={handleDrop}
                className={cn(
                  'rounded-xl border border-dashed p-6 text-center transition-colors',
                  isDragging
                    ? 'border-orange-500 bg-orange-500/15'
                    : 'border-zinc-700 bg-zinc-950/70',
                  isDisabled && 'opacity-60',
                )}
              >
                <Camera className="mx-auto h-7 w-7 text-orange-400" aria-hidden="true" />
                <p className="mt-2 text-sm font-semibold text-white">
                  Drag and drop an image here, or browse your device
                </p>
                <p className="mt-1 text-xs text-zinc-400">
                  JPG, PNG, or WebP up to 5 MB — stored securely in Supabase Storage.
                </p>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handleFileChange}
                  disabled={isDisabled || isSubmitting}
                  className="sr-only"
                  id="item-photo-upload"
                />
                <label
                  htmlFor="item-photo-upload"
                  className={cn(
                    'mt-4 inline-flex items-center gap-1.5 rounded-lg border border-zinc-700 bg-zinc-900 px-3.5 py-2 text-xs font-semibold text-zinc-100 shadow-xs transition-colors',
                    isDisabled
                      ? 'cursor-not-allowed'
                      : 'cursor-pointer hover:bg-zinc-800 hover:border-orange-500/60',
                  )}
                >
                  <Upload className="h-3.5 w-3.5 text-orange-400" aria-hidden="true" />
                  Choose Photo
                </label>
              </div>
            )}

            {fieldErrors.image && (
              <p className="mt-1.5 text-xs font-medium text-rose-400">{fieldErrors.image}</p>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-zinc-800 pt-4">
            <div className="flex items-center gap-2 text-xs text-zinc-400">
              <Tag className="h-3.5 w-3.5 text-orange-400" aria-hidden="true" />
              <span>Listed as Active immediately until claimed &amp; resolved</span>
            </div>
            <Button
              type="submit"
              size="lg"
              isLoading={isSubmitting}
              disabled={isDisabled}
              leftIcon={<ClipboardPlus className="h-4 w-4" aria-hidden="true" />}
            >
              Submit {reportType === 'lost' ? 'Lost' : 'Found'} Report
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
