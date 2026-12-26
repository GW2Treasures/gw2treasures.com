import { ItemList } from '@/components/ItemList/ItemList';
import { SkeletonLink } from '@/components/Link/SkeletonLink';

export default function ProfessionsLoading() {
  return (
    <ItemList>
      {/* there are 9 professions */}
      {[...Array(9).keys()].map((index) => <li key={index}><SkeletonLink/></li>)}
    </ItemList>
  );
}
