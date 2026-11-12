import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import SearchSelect from '@/components/form/SearchSelect';
import { useLanguage } from '@/lib/i18n';

// Picking a partner agency fills its ID and location automatically.
export default function AgencySelect({ value, onChange }) {
  const { t } = useLanguage();
  const { data = [] } = useQuery({
    queryKey: ['agencyOptions'],
    queryFn: async () => (await base44.functions.invoke('listAgencies', {})).data.agencies || [],
  });
  const options = data.map((a) => ({ label: a.name, sub: a.location, id: a.id }));
  const pick = (o) => {
    onChange('agency_name', o.label);
    onChange('agency_id', o.id || '');
    if (o.id) onChange('agency_location', o.sub || '');
  };
  return <SearchSelect value={value} options={options} onSelect={pick} placeholder={t('Select agency')} searchPlaceholder={t('Search agencies…')} allowCustom />;
}