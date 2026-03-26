import { Badge } from '../../../components/ui/badge';

interface WelcomeBannerProps {
  adminName?: string;
}

export function WelcomeBanner({ adminName = 'Admin User' }: WelcomeBannerProps) {
  return (
    <div className="mb-6">
      <h1 className="text-3xl font-bold text-[#1a1a2e] mb-3">
        Welcome back, {adminName}
      </h1>
      <Badge variant="success" className="gap-1.5">
        <span className="w-2 h-2 bg-white rounded-full animate-pulse" />
        Web3 Operations Active
      </Badge>
    </div>
  );
}
