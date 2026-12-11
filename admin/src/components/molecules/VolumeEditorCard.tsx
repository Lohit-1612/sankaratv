import React, { useRef, useState } from 'react';
import { BookOpen, ImagePlus, Save } from 'lucide-react';
import { resolveAssetUrl } from '../../services/adminApi';
import type { Volume } from '../../types/admin';
import { Button } from '../atoms/Button';
import { InputField } from '../atoms/InputField';

interface VolumeEditorCardProps {
  volume: Volume;
  onSave: (
    id: number,
    payload: {
      title: string;
      description: string;
      price: number;
      deliveryFee: number;
      isLatestRelease: boolean;
      inStock: boolean;
    }
  ) => Promise<void>;
  onUploadCover: (id: number, file: File) => Promise<void>;
}

export const VolumeEditorCard: React.FC<VolumeEditorCardProps> = ({
  volume,
  onSave,
  onUploadCover
}) => {
  const fileRef = useRef<HTMLInputElement | null>(null);
  const [title, setTitle] = useState(volume.title);
  const [description, setDescription] = useState(volume.description);
  const [price, setPrice] = useState(String(volume.price));
  const [deliveryFee, setDeliveryFee] = useState(String(volume.deliveryFee));
  const [isLatestRelease, setIsLatestRelease] = useState(volume.isLatestRelease);
  const [inStock, setInStock] = useState(volume.inStock);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  const coverUrl = resolveAssetUrl(volume.coverImageUrl);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setFeedback(null);
    try {
      await onSave(volume.id, {
        title,
        description,
        price: Number(price),
        deliveryFee: Number(deliveryFee),
        isLatestRelease,
        inStock
      });
      setFeedback('Saved changes.');
    } catch (err) {
      setFeedback(err instanceof Error ? err.message : 'Save failed');
    } finally {
      setSaving(false);
    }
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setFeedback(null);
    try {
      await onUploadCover(volume.id, file);
      setFeedback('Cover image saved to shared public/uploads/covers.');
    } catch (err) {
      setFeedback(err instanceof Error ? err.message : 'Upload failed');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-3xl border border-gold/35 bg-white p-5 shadow-sm"
    >
      <div className="flex flex-col gap-5 sm:flex-row">
        <div className="flex flex-col items-center gap-2.5 sm:w-36 shrink-0">
          <div className="flex h-44 w-32 items-center justify-center overflow-hidden rounded-xl border border-gold/40 bg-maroon-deep text-gold-soft">
            {coverUrl ? (
              <img
                src={coverUrl}
                alt={volume.title}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="px-2 text-center">
                <BookOpen className="mx-auto h-6 w-6 text-gold-soft/80" />
                <span className="mt-1 block text-[11px]">
                  Vol. {volume.volumeNumber}
                </span>
              </div>
            )}
          </div>

          <input
            ref={fileRef}
            type="file"
            accept="image/png,image/jpeg,image/webp"
            onChange={handleFileChange}
            className="hidden"
          />
          <Button
            variant="outline"
            onClick={() => fileRef.current?.click()}
            disabled={uploading}
            className="w-full !px-3 !py-1.5 !text-xs"
          >
            <ImagePlus className="h-3.5 w-3.5" />
            {uploading ? 'Uploading...' : 'Upload Cover'}
          </Button>
        </div>

        <div className="flex-1 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-gold-dark">
              Volume #{volume.volumeNumber}
            </span>
            {feedback && (
              <span className="text-xs font-medium text-maroon">{feedback}</span>
            )}
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            <InputField
              label="Volume Title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />
            <InputField
              label="Price (₹)"
              type="number"
              min={1}
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              required
            />
            <InputField
              label="Delivery Fee (₹)"
              type="number"
              min={0}
              value={deliveryFee}
              onChange={(e) => setDeliveryFee(e.target.value)}
              required
            />
          </div>

          <div className="space-y-1">
            <label className="block text-xs font-medium text-ink-soft">
              Description
            </label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full rounded-xl border border-maroon/20 bg-white px-3.5 py-2 text-sm text-ink focus:border-maroon focus:outline-none"
              required
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
            <div className="flex flex-wrap items-center gap-4 text-xs font-medium text-ink">
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={isLatestRelease}
                  onChange={(e) => setIsLatestRelease(e.target.checked)}
                  className="accent-maroon"
                />
                Latest Release Spotlight
              </label>
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={inStock}
                  onChange={(e) => setInStock(e.target.checked)}
                  className="accent-maroon"
                />
                In Stock
              </label>
            </div>

            <Button type="submit" variant="maroon" disabled={saving}>
              <Save className="h-3.5 w-3.5" />
              {saving ? 'Saving...' : 'Save Volume'}
            </Button>
          </div>
        </div>
      </div>
    </form>
  );
};
