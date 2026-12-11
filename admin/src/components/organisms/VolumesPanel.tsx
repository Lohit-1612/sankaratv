import React from 'react';
import type { Volume } from '../../types/admin';
import { VolumeEditorCard } from '../molecules/VolumeEditorCard';

interface VolumesPanelProps {
  volumes: Volume[];
  onSaveVolume: (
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

export const VolumesPanel: React.FC<VolumesPanelProps> = ({
  volumes,
  onSaveVolume,
  onUploadCover
}) => (
  <div className="space-y-5">
    <div>
      <h2 className="text-xl font-bold text-maroon">
        Volumes &amp; Book Cover Management
      </h2>
      <p className="text-xs text-ink-soft">
        Uploaded covers are stored directly in the shared root{' '}
        <code>public/uploads/covers/</code> folder and immediately reflect on
        the storefront.
      </p>
    </div>

    <div className="space-y-4">
      {volumes.map((volume) => (
        <VolumeEditorCard
          key={volume.id}
          volume={volume}
          onSave={onSaveVolume}
          onUploadCover={onUploadCover}
        />
      ))}
    </div>
  </div>
);
