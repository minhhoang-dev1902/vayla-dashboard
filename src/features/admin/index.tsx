import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card';
import { Badge } from '../../components/ui/badge';

export default function AdminPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-[#1a1a2e] mb-2">Admin / Settings</h1>
        <p className="text-slate-600">Configure system settings and manage administrators</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>System Configuration</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-12">
            <Badge variant="secondary" className="mb-4">Settings</Badge>
            <p className="text-slate-600">Admin settings interface will be available here</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
