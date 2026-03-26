import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card';
import { Badge } from '../../components/ui/badge';

export default function RiskPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-[#1a1a2e] mb-2">Risk / Monitoring</h1>
        <p className="text-slate-600">Monitor transactions and risk indicators</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Risk Dashboard</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-12">
            <Badge variant="destructive" className="mb-4">Monitoring Active</Badge>
            <p className="text-slate-600">Risk monitoring interface will be available here</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
