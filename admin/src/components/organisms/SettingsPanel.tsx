import React, { useState } from 'react';
import { Save } from 'lucide-react';
import type { SiteSettings } from '../../types/admin';
import { Button } from '../atoms/Button';
import { InputField } from '../atoms/InputField';

interface SettingsPanelProps {
  settings: SiteSettings;
  onSave: (payload: Omit<SiteSettings, 'updatedAt'>) => Promise<void>;
}

export const SettingsPanel: React.FC<SettingsPanelProps> = ({
  settings,
  onSave
}) => {
  const [form, setForm] = useState<Omit<SiteSettings, 'updatedAt'>>({
    seriesTitle: settings.seriesTitle,
    tamilSeriesTitle: settings.tamilSeriesTitle,
    eyebrowTamil: settings.eyebrowTamil,
    tagline: settings.tagline,
    author: settings.author,
    publisher: settings.publisher,
    language: settings.language,
    bundleTitle: settings.bundleTitle,
    bundleSubtitle: settings.bundleSubtitle,
    bundlePrice: settings.bundlePrice,
    bundleDeliveryFee: settings.bundleDeliveryFee,
    whatsappNumber: settings.whatsappNumber,
    supportEmail: settings.supportEmail,
    checkoutNotice: settings.checkoutNotice
  });
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setFeedback(null);
    try {
      await onSave(form);
      setFeedback('Settings updated.');
    } catch (err) {
      setFeedback(err instanceof Error ? err.message : 'Update failed');
    } finally {
      setSaving(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-5 rounded-3xl border border-gold/35 bg-white p-6 shadow-sm"
    >
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-maroon">
            Series, Bundle &amp; WhatsApp Settings
          </h2>
          <p className="text-xs text-ink-soft">
            Configure storefront copy, complete set pricing, and support
            channels.
          </p>
        </div>
        {feedback && (
          <span className="text-xs font-semibold text-maroon">{feedback}</span>
        )}
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <InputField
          label="Series Title"
          value={form.seriesTitle}
          onChange={(e) =>
            setForm((f) => ({ ...f, seriesTitle: e.target.value }))
          }
          required
        />
        <InputField
          label="Tamil Series Title"
          value={form.tamilSeriesTitle}
          onChange={(e) =>
            setForm((f) => ({ ...f, tamilSeriesTitle: e.target.value }))
          }
          required
        />
        <InputField
          label="Hero Eyebrow (Tamil)"
          value={form.eyebrowTamil}
          onChange={(e) =>
            setForm((f) => ({ ...f, eyebrowTamil: e.target.value }))
          }
          required
        />
        <InputField
          label="Tagline"
          value={form.tagline}
          onChange={(e) => setForm((f) => ({ ...f, tagline: e.target.value }))}
          required
        />
        <InputField
          label="Author"
          value={form.author}
          onChange={(e) => setForm((f) => ({ ...f, author: e.target.value }))}
          required
        />
        <InputField
          label="Publisher"
          value={form.publisher}
          onChange={(e) =>
            setForm((f) => ({ ...f, publisher: e.target.value }))
          }
          required
        />
        <InputField
          label="Complete Bundle Price (₹)"
          type="number"
          min={1}
          value={String(form.bundlePrice)}
          onChange={(e) =>
            setForm((f) => ({ ...f, bundlePrice: Number(e.target.value) }))
          }
          required
        />
        <InputField
          label="Bundle Delivery Fee (₹)"
          type="number"
          min={0}
          value={String(form.bundleDeliveryFee)}
          onChange={(e) =>
            setForm((f) => ({
              ...f,
              bundleDeliveryFee: Number(e.target.value)
            }))
          }
          required
        />
        <InputField
          label="WhatsApp Business Number (with country code)"
          value={form.whatsappNumber}
          onChange={(e) =>
            setForm((f) => ({ ...f, whatsappNumber: e.target.value }))
          }
          required
        />
        <InputField
          label="Support Email"
          type="email"
          value={form.supportEmail}
          onChange={(e) =>
            setForm((f) => ({ ...f, supportEmail: e.target.value }))
          }
          required
        />
      </div>

      <div className="space-y-1">
        <label className="block text-xs font-medium text-ink-soft">
          Checkout Notice
        </label>
        <textarea
          rows={2}
          value={form.checkoutNotice}
          onChange={(e) =>
            setForm((f) => ({ ...f, checkoutNotice: e.target.value }))
          }
          className="w-full rounded-xl border border-maroon/20 bg-white px-3.5 py-2 text-sm text-ink focus:border-maroon focus:outline-none"
          required
        />
      </div>

      <div className="flex justify-end">
        <Button type="submit" variant="saffron" disabled={saving}>
          <Save className="h-4 w-4" />
          {saving ? 'Saving...' : 'Save Settings'}
        </Button>
      </div>
    </form>
  );
};
