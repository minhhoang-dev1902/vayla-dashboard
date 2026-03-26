import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card';
import { Badge } from '../../components/ui/badge';

export default function SettlementPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-[#1a1a2e] mb-2">Settlement Pending</h1>
        <p className="text-slate-600">Finalize results and process settlements</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Pending Settlements</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-12">
            <Badge variant="warning" className="mb-4">7 Pending</Badge>
            <p className="text-slate-600">Settlement processing interface will be available here</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
