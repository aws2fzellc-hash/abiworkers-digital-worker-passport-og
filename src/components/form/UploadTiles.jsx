import SmartUpload from '@/components/form/SmartUpload';
import { useLanguage } from '@/lib/i18n';

// Upload cards for a section. Documents with a `kind` are read and fill the form.
export default function UploadTiles({ tiles, data, onChange, onExtracted }) {
  const { t } = useLanguage();
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {tiles.map((x) => (
        <SmartUpload key={x.key} label={t(x.label)} hint={t(x.tile.hint)} required={x.required} kind={x.tile.kind} image={x.tile.image}
          value={data[x.key]} onChange={(v) => onChange(x.key, v)}
          onExtracted={(fields, replacing) => onExtracted(fields, x.label, x.tile.fillOnly || replacing, x.tile.kind)} />
      ))}
    </div>
  );
}