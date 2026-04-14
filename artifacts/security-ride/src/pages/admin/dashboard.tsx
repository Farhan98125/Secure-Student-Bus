import { useGetDashboardSummary, getGetDashboardSummaryQueryKey, useGetRecentActivity, getGetRecentActivityQueryKey } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Bus, Users, Activity, CheckCircle2, ShieldAlert, Building2, Phone, MapPin, UserCheck, ClipboardCheck } from "lucide-react";
import { format } from "date-fns";

export default function AdminDashboard() {
  const { data: summary, isLoading: loadingSummary } = useGetDashboardSummary({
    query: {
      queryKey: getGetDashboardSummaryQueryKey(),
    }
  });

  const { data: activity, isLoading: loadingActivity } = useGetRecentActivity({
    query: {
      queryKey: getGetRecentActivityQueryKey(),
    }
  });

  if (loadingSummary || loadingActivity) {
    return <div className="p-8 text-muted-foreground animate-pulse">Loading dashboard...</div>;
  }

  return (
    <div className="p-8 space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-primary">Admin Dashboard</h1>
        <p className="text-muted-foreground">Overview of today's transportation status.</p>
      </div>

      <Card className="border-border shadow-sm bg-primary text-primary-foreground overflow-hidden">
        <CardContent className="p-6">
          <div className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr] lg:items-center">
            <div>
              <div className="flex items-center gap-3">
                <Building2 className="h-8 w-8 text-accent" />
                <div>
                  <p className="text-sm font-semibold text-primary-foreground/70">School transport command center</p>
                  <h2 className="text-3xl font-bold">Security Public School</h2>
                </div>
              </div>
              <div className="mt-5 grid gap-3 text-sm font-medium md:grid-cols-3">
                <span className="rounded-xl bg-white/10 p-3"><MapPin className="mb-1 h-4 w-4 text-accent" />Sector 12, Green Park Extension</span>
                <span className="rounded-xl bg-white/10 p-3"><Phone className="mb-1 h-4 w-4 text-accent" />Helpline: +91 98765 43210</span>
                <span className="rounded-xl bg-white/10 p-3"><UserCheck className="mb-1 h-4 w-4 text-accent" />Transport Head: Arvind Menon</span>
              </div>
            </div>
            <div className="rounded-2xl bg-white/10 p-5">
              <div className="flex items-center gap-2 text-accent">
                <ClipboardCheck className="h-5 w-5" />
                <p className="font-semibold">Today checklist</p>
              </div>
              <div className="mt-4 grid grid-cols-2 gap-3 text-sm font-medium">
                <span>GPS active</span>
                <span>OTP active</span>
                <span>Drivers verified</span>
                <span>Routes loaded</span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6">
        <Card className="border-border shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Total Buses</CardTitle>
            <Bus className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-primary">{summary?.totalBuses || 0}</div>
          </CardContent>
        </Card>
        <Card className="border-border shadow-sm bg-accent/5 border-accent/20">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-accent">Active Buses</CardTitle>
            <Activity className="h-4 w-4 text-accent" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-accent">{summary?.activeBuses || 0}</div>
          </CardContent>
        </Card>
        <Card className="border-border shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Total Students</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-primary">{summary?.totalStudents || 0}</div>
          </CardContent>
        </Card>
        <Card className="border-border shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Students on Bus</CardTitle>
            <ShieldAlert className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-primary">{summary?.studentsOnBus || 0}</div>
          </CardContent>
        </Card>
        <Card className="border-border shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Students Dropped Off</CardTitle>
            <CheckCircle2 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-primary">{summary?.studentsDroppedOff || 0}</div>
          </CardContent>
        </Card>
      </div>

      <div className="space-y-4">
        <h2 className="text-xl font-semibold">Recent Activity</h2>
        <Card className="border-border shadow-sm">
          <div className="divide-y divide-border">
            {activity?.length === 0 ? (
              <div className="p-8 text-center text-muted-foreground">No recent activity.</div>
            ) : (
              activity?.map((item) => (
                <div key={item.id} className="flex items-center justify-between p-4 hover:bg-muted/50 transition-colors">
                  <div className="flex items-center space-x-4">
                    <div className={`p-2 rounded-full ${item.eventType === 'pickup' ? 'bg-primary/10 text-primary' : 'bg-accent/10 text-accent'}`}>
                      {item.eventType === 'pickup' ? <ShieldAlert className="h-5 w-5" /> : <CheckCircle2 className="h-5 w-5" />}
                    </div>
                    <div>
                      <p className="text-sm font-medium leading-none">
                        {item.studentName} was {item.eventType === 'pickup' ? 'picked up' : 'dropped off'}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        Bus {item.busNumber} • {item.location}
                      </p>
                    </div>
                  </div>
                  <div className="text-sm text-muted-foreground">
                    {format(new Date(item.timestamp), 'h:mm a')}
                  </div>
                </div>
              ))
            )}
          </div>
        </Card>
      </div>
    </div>
  );
}
