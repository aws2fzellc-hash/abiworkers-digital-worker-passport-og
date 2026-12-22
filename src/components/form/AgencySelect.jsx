import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import SearchSelect from '@/components/form/SearchSelect';
import { useLanguage } from '@/lib/i18n';

// Only registered Supply or Both partners can be selected for referral.
export default function AgencySelect({ value, onChange }) {
  const { t } = useLanguage();
  const { data = [] } = useQuery({
    queryKey: ['partnerAgencies'],
    queryFn: async () => {
      const res = await base44.entities.Agency.filter({ agency_type: { $in: ['Supply', 'Both'] } }, { sort: 'name', limit: 100 });
      return res.items || res || [];
    },
  });
  const options = data.map((a) => ({ label: a.name, sub: a.location, id: a.id }));
  const pick = (o) => {
    onChange('agency_name', o.label);
    onChange('agency_id', o.id || '');
    if (o.id) onChange('agency_location', o.sub || '');
  };
  return (
    <SearchSelect
      value={value}
      options={options}
      onSelect={pick}
      placeholder={t('Select registered partner agency')}
      searchPlaceholder={t('Search partners…')}
    />
  );
}
