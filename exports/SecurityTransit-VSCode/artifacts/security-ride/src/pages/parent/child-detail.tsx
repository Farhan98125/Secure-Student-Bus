import { useParams, Link } from "wouter";
import { useGetStudent, getGetStudentQueryKey, useGetStudentStatus, getGetStudentStatusQueryKey } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ChevronLeft, MapPin, Clock, ShieldCheck, Bus, History, Building2, Phone, UserCheck, IdCard } from "lucide-react";
import { format } from "date-fns";

export default function ParentChildDetail() {
  const { studentId } = useParams();
  const id = Number(studentId);

  const { data: student, isLoading: loadingStudent } = useGetStudent(id, {
    query: {
      queryKey: getGetStudentQueryKey(id),
      enabled: !!id,
    }
  });

  const { data: status, isLoading: loadingStatus } = useGetStudentStatus(id, {
    query: {
      queryKey: getGetStudentStatusQueryKey(id),
      enabled: !!id,
      refetchInterval: 10000, // Real-time feel
    }
  });

  if (loadingStudent || loadingStatus) {
    return <div className="p-8 max-w-4xl mx-auto text-muted-foreground animate-pulse">Loading child profile...</div>;
  }

  if (!student || !status) {
    return <div className="p-8 max-w-4xl mx-auto text-destructive">Profile not found.</div>;
  }

  const getStatusDisplay = () => {
    switch (student.status) {
      case 'on_bus':
        return {
          label: "In Transit",
          color: "bg-accent text-accent-foreground",
          border: "border-accent",
          pulse: true,
          message: "Currently secured on the school bus."
        };
      case 'dropped_off':
        return {
          label: "Safely Arrived",
          color: "bg-primary text-primary-foreground",
          border: "border-primary",
          pulse: false,
          message: "Has reached their destination."
        };
      default:
        return {
          label: "Awaiting Pickup",
          color: "bg-muted text-muted-foreground",
          border: "border-border",
          pulse: false,
          message: "Has not boarded the bus yet."
        };
    }
  };

  const display = getStatusDisplay();
  const busTimes: Record<string, { pickup: string; arrival: string; route: string; driver: string; phone: string; helper: string; vehicle: string; gate: string }> = {
    "BUS-101": { pickup: "7:30 AM", arrival: "2:15 PM", route: "North Green Route", driver: "Ramesh Kumar", phone: "+91 90000 10101", helper: "Sunita Devi", vehicle: "DL 01 SC 2101", gate: "School Gate A" },
    "BUS-102": { pickup: "7:45 AM", arrival: "2:30 PM", route: "West Dwarka Route", driver: "Imran Khan", phone: "+91 90000 10202", helper: "Meena Joshi", vehicle: "DL 02 SC 4488", gate: "School Gate B" },
    "BUS-103": { pickup: "8:00 AM", arrival: "2:45 PM", route: "Central Heritage Route", driver: "Suresh Yadav", phone: "+91 90000 10303", helper: "Kavita Rao", vehicle: "DL 03 SC 7788", gate: "School Gate C" },
  };
  const busTime = busTimes[student.busNumber] || { pickup: "7:45 AM", arrival: "2:30 PM", route: student.busNumber, driver: "Assigned Driver", phone: "+91 98765 43210", helper: "Assigned Helper", vehicle: student.busNumber, gate: "Main School Gate" };

  return (
    <div className="p-4 md:p-8 max-w-4xl mx-auto space-y-8">
      <div className="flex items-center gap-4">
        <Button variant="outline" size="icon" asChild>
          <Link href="/parent/dashboard">
            <ChevronLeft className="h-4 w-4" />
          </Link>
        </Button>
        <div>
          <h1 className="text-3xl font-bold text-primary tracking-tight">{student.name}</h1>
          <p className="text-muted-foreground">Security Public School • {student.grade} • Route {student.busNumber}</p>
        </div>
      </div>

      <Card className="border-border shadow-sm bg-primary text-primary-foreground">
        <CardContent className="p-5">
          <div className="grid gap-4 md:grid-cols-4">
            <div className="flex items-start gap-3 md:col-span-2">
              <Building2 className="h-7 w-7 text-accent shrink-0" />
              <div>
                <p className="text-sm text-primary-foreground/70">School</p>
                <p className="text-xl font-bold">Security Public School</p>
                <p className="text-sm text-primary-foreground/70">Sector 12, Green Park Extension</p>
              </div>
            </div>
            <div>
              <p className="text-sm text-primary-foreground/70">Transport helpline</p>
              <p className="font-bold"><Phone className="mr-1 inline h-4 w-4 text-accent" />+91 98765 43210</p>
            </div>
            <div>
              <p className="text-sm text-primary-foreground/70">Drop gate</p>
              <p className="font-bold"><MapPin className="mr-1 inline h-4 w-4 text-accent" />{busTime.gate}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <Card className={`border-2 shadow-md ${display.border} overflow-hidden relative`}>
          <div className={`absolute top-0 left-0 w-full h-2 ${display.color}`}></div>
          <CardHeader className="pb-4 pt-8">
            <CardTitle className="text-lg text-muted-foreground">Live Status</CardTitle>
            <div className="flex items-center gap-3 mt-2">
              {display.pulse && <span className="flex h-4 w-4 relative">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-accent opacity-75"></span>
                <span className="relative inline-flex rounded-full h-4 w-4 bg-accent"></span>
              </span>}
              <span className={`text-3xl font-bold ${display.color === 'bg-accent text-accent-foreground' ? 'text-accent' : display.color === 'bg-primary text-primary-foreground' ? 'text-primary' : 'text-foreground'}`}>
                {display.label}
              </span>
            </div>
            <CardDescription className="text-base mt-2">{display.message}</CardDescription>
          </CardHeader>
          <CardContent className="pt-4 border-t border-border/50 bg-muted/10">
            <div className="flex flex-col gap-4">
              <div className="flex items-start gap-3">
                <MapPin className="h-5 w-5 text-muted-foreground shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Assigned Stop</p>
                  <p className="text-base font-semibold text-primary">{student.stopName}</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Bus className="h-5 w-5 text-muted-foreground shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Bus Assignment</p>
                  <p className="text-base font-semibold text-primary font-mono">{student.busNumber}</p>
                </div>
              </div>
              <div className="grid grid-cols-1 gap-3 rounded-lg border border-border bg-card p-4">
                <p className="text-sm font-medium text-muted-foreground">Bus timing for parent pickup</p>
                <div className="grid grid-cols-2 gap-3 text-sm">
                  <div>
                    <p className="text-muted-foreground">Morning pickup</p>
                    <p className="font-bold text-primary">{busTime.pickup}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Expected arrival</p>
                    <p className="font-bold text-primary">{busTime.arrival}</p>
                  </div>
                </div>
                <p className="text-xs text-muted-foreground">Route: {busTime.route}</p>
              </div>
              <div className="grid grid-cols-1 gap-3 rounded-lg border border-border bg-card p-4">
                <p className="text-sm font-medium text-muted-foreground">Driver and vehicle details</p>
                <div className="grid grid-cols-2 gap-3 text-sm">
                  <div>
                    <p className="text-muted-foreground">Driver</p>
                    <p className="font-bold text-primary"><UserCheck className="mr-1 inline h-4 w-4" />{busTime.driver}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Helper</p>
                    <p className="font-bold text-primary">{busTime.helper}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Driver phone</p>
                    <p className="font-bold text-primary"><Phone className="mr-1 inline h-4 w-4" />{busTime.phone}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Vehicle</p>
                    <p className="font-bold text-primary"><IdCard className="mr-1 inline h-4 w-4" />{busTime.vehicle}</p>
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="space-y-6">
          <h3 className="text-lg font-semibold flex items-center gap-2 text-primary border-b pb-2">
            <History className="h-5 w-5 text-muted-foreground" />
            Today's Journey Log
          </h3>

          <div className="relative border-l-2 border-border ml-3 space-y-8 pb-4">
            <div className="relative pl-6">
              <div className={`absolute -left-[9px] top-1 h-4 w-4 rounded-full border-2 border-background ${status.lastPickupTime ? 'bg-primary' : 'bg-muted'}`}></div>
              <div>
                <Badge variant="outline" className="mb-2">Pickup Event</Badge>
                {status.lastPickupTime ? (
                  <div className="bg-card border border-border rounded-lg p-4 shadow-sm">
                    <p className="font-semibold text-primary">{status.lastPickupLocation}</p>
                    <p className="mt-1 text-sm font-semibold text-accent">OTP sent to parent for this pickup confirmation</p>
                    <p className="text-sm flex items-center gap-1.5 text-muted-foreground mt-1">
                      <Clock className="h-3.5 w-3.5" />
                      {format(new Date(status.lastPickupTime), 'h:mm a')}
                    </p>
                  </div>
                ) : (
                  <p className="text-sm text-muted-foreground italic">Awaiting pickup confirmation.</p>
                )}
              </div>
            </div>

            <div className="relative pl-6">
              <div className={`absolute -left-[9px] top-1 h-4 w-4 rounded-full border-2 border-background ${status.lastDropoffTime ? 'bg-primary' : 'bg-muted'}`}></div>
              <div>
                <Badge variant="outline" className="mb-2">Dropoff Event</Badge>
                {status.lastDropoffTime ? (
                  <div className="bg-card border border-border rounded-lg p-4 shadow-sm">
                    <p className="font-semibold text-primary">{status.lastDropoffLocation}</p>
                    <p className="text-sm flex items-center gap-1.5 text-muted-foreground mt-1">
                      <Clock className="h-3.5 w-3.5" />
                      {format(new Date(status.lastDropoffTime), 'h:mm a')}
                    </p>
                  </div>
                ) : (
                  <p className="text-sm text-muted-foreground italic">Awaiting dropoff confirmation.</p>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
