import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card';
import { Badge } from '../../components/ui/badge';

export default function UsersPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-[#1a1a2e] mb-2">Users</h1>
        <p className="text-slate-600">Manage platform users and their activities</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>User Management</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-12">
            <Badge variant="secondary" className="mb-4">3,920 Users</Badge>
            <p className="text-slate-600">User management interface will be available here</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
