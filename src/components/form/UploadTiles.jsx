import SmartUpload from '@/components/form/SmartUpload';

// Upload cards for a section. Documents with a `kind` are read and fill the form.
export default function UploadTiles({ tiles, data, onChange, onExtracted }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {tiles.map((t) => (
        <SmartUpload key={t.key} label={t.label} hint={t.tile.hint} required={t.required} kind={t.tile.kind} image={t.tile.image}
          value={data[t.key]} onChange={(v) => onChange(t.key, v)}
          onExtracted={(fields) => onExtracted(fields, t.label.toLowerCase(), t.tile.fillOnly, t.tile.kind)} />
      ))}
    </div>
  );
}