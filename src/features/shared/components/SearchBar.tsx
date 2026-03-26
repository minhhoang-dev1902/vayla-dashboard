import { Search } from 'lucide-react';
import { Input } from '../../../components/ui/input';

export function SearchBar() {
  return (
    <div className="relative w-80">
      <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
      <Input
        type="search"
        placeholder="Search..."
        className="pl-10 bg-white border-slate-200"
      />
    </div>
  );
}
