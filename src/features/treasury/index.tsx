import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card';
import { Badge } from '../../components/ui/badge';

export default function TreasuryPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-[#1a1a2e] mb-2">Treasury</h1>
        <p className="text-slate-600">Monitor financial assets and distributions</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Asset Overview</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-12">
            <Badge variant="success" className="mb-4">Assets Tracked</Badge>
            <p className="text-slate-600">Treasury management interface will be available here</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
