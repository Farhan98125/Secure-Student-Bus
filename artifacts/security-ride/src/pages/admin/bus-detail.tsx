import { useGetBus, getGetBusQueryKey, useMarkPickup, useMarkDropoff, useListStudents, getListStudentsQueryKey } from "@workspace/api-client-react";
import { useParams, Link } from "wouter";
import { useQueryClient } from "@tanstack/react-query";
import { Bus as BusIcon, MapPin, ChevronLeft, ShieldAlert, CheckCircle2, Navigation, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { useState } from "react";
import { Input } from "@/components/ui/input";

export default function AdminBusDetail() {
  const { busId } = useParams();
  const id = Number(busId);
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [currentLocation, setCurrentLocation] = useState("School Depot");

  const { data: bus, isLoading: loadingBus } = useGetBus(id, {
    query: {
      queryKey: getGetBusQueryKey(id),
      enabled: !!id,
    }
  });

  const { data: students, isLoading: loadingStudents } = useListStudents(undefined, {
    query: {
      queryKey: getListStudentsQueryKey(),
    }
  });

  // Filter students to only those assigned to this bus
  const busStudents = students?.filter(s => s.busId === id) || [];

  const markPickup = useMarkPickup({
    mutation: {
      onSuccess: (event) => {
        queryClient.invalidateQueries({ queryKey: getGetBusQueryKey(id) });
        toast({
          title: "Pickup recorded",
          description: `OTP notification sent to parent for ${event.studentName}. Time: ${new Date(event.timestamp).toLocaleTimeString()} · Place: ${event.location}`,
        });
      }
    }
  });

  const markDropoff = useMarkDropoff({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetBusQueryKey(id) });
        toast({ title: "Dropoff recorded" });
      }
    }
  });

  if (loadingBus || loadingStudents) {
    return <div className="p-8 text-muted-foreground animate-pulse">Loading trip details...</div>;
  }

  if (!bus) {
    return <div className="p-8 text-destructive">Bus not found.</div>;
  }

  const handlePickup = (studentId: number) => {
    markPickup.mutate({ busId: id, data: { studentId, location: currentLocation } });
  };

  const handleDropoff = (studentId: number) => {
    markDropoff.mutate({ busId: id, data: { studentId, location: currentLocation } });
  };

  return (
    <div className="p-8 space-y-8">
      <div className="flex items-center gap-4">
        <Button variant="outline" size="icon" asChild>
          <Link href="/admin/buses">
            <ChevronLeft className="h-4 w-4" />
          </Link>
        </Button>
        <div>
          <h1 className="text-3xl font-bold text-primary flex items-center gap-3">
            <BusIcon className="h-8 w-8 text-accent" />
            Trip Management: {bus.busNumber}
          </h1>
          <p className="text-muted-foreground mt-2">Driver: {bus.driverName} • Route: {bus.route}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-1 space-y-6">
          <Card className="border-border shadow-sm">
            <CardHeader className="bg-muted/30">
              <CardTitle className="flex items-center gap-2">
                <Navigation className="h-5 w-5 text-accent" />
                Current Trip Location
              </CardTitle>
              <CardDescription>Update location to be tagged with events</CardDescription>
            </CardHeader>
            <CardContent className="pt-6 space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">GPS Location Override</label>
                <div className="flex gap-2">
                  <Input 
                    value={currentLocation} 
                    onChange={(e) => setCurrentLocation(e.target.value)} 
                    className="flex-1"
                  />
                </div>
              </div>
              <div className="bg-primary/5 text-primary p-4 rounded-md border border-primary/10 flex items-start gap-3">
                <AlertCircle className="h-5 w-5 shrink-0 mt-0.5" />
                <p className="text-sm text-primary/80">
                  When you mark a student as picked up or dropped off, this location will be sent instantly to the parent's device.
                </p>
              </div>
            </CardContent>
          </Card>

          <Card className="border-border shadow-sm">
            <CardHeader className="bg-muted/30">
              <CardTitle className="flex items-center gap-2">
                <MapPin className="h-5 w-5 text-muted-foreground" />
                Route Stops
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-6">
              <div className="space-y-6 relative before:absolute before:inset-0 before:ml-5 before:-translate-x-px md:before:mx-auto md:before:translate-x-0 before:h-full before:w-0.5 before:bg-gradient-to-b before:from-transparent before:via-border before:to-transparent">
                {bus.stops.map((stop, index) => (
                  <div key={stop.id} className="relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group is-active">
                    <div className="flex items-center justify-center w-10 h-10 rounded-full border-4 border-background bg-accent text-accent-foreground shadow shrink-0 md:order-1 md:group-odd:-translate-x-1/2 md:group-even:translate-x-1/2 z-10">
                      <span className="text-xs font-bold">{index + 1}</span>
                    </div>
                    <div className="w-[calc(100%-4rem)] md:w-[calc(50%-2.5rem)] p-4 rounded border border-border bg-card shadow-sm">
                      <h4 className="font-bold text-primary">{stop.name}</h4>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="lg:col-span-2">
          <Card className="border-border shadow-sm h-full">
            <CardHeader className="bg-muted/30">
              <CardTitle className="flex items-center justify-between">
                <span>Passenger Manifest</span>
                <Badge variant="secondary" className="font-mono text-base bg-accent/20 text-accent hover:bg-accent/30">
                  {bus.currentStudentCount} / {bus.capacity} On Board
                </Badge>
              </CardTitle>
              <CardDescription>Mark student boarding and disembarking. Pickup sends a Rapido-style OTP to the parent.</CardDescription>
            </CardHeader>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow className="bg-muted/10">
                    <TableHead className="pl-6">Student</TableHead>
                    <TableHead>Stop</TableHead>
                    <TableHead className="text-right pr-6">Action</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {busStudents.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={3} className="text-center py-12 text-muted-foreground">
                        No students assigned to this route.
                      </TableCell>
                    </TableRow>
                  ) : (
                    busStudents.map((student) => (
                      <TableRow key={student.id}>
                        <TableCell className="pl-6 font-medium">{student.name}</TableCell>
                        <TableCell className="text-muted-foreground">{student.stopName}</TableCell>
                        <TableCell className="text-right pr-6">
                          <div className="flex items-center justify-end gap-2">
                            <Button 
                              size="sm" 
                              variant="outline" 
                              className="border-accent text-accent hover:bg-accent hover:text-accent-foreground"
                              onClick={() => handlePickup(student.id)}
                              disabled={markPickup.isPending || markDropoff.isPending}
                            >
                              <ShieldAlert className="h-4 w-4 mr-1" />
                              Pickup + OTP
                            </Button>
                            <Button 
                              size="sm" 
                              className="bg-primary hover:bg-primary/90 text-primary-foreground"
                              onClick={() => handleDropoff(student.id)}
                              disabled={markPickup.isPending || markDropoff.isPending}
                            >
                              <CheckCircle2 className="h-4 w-4 mr-1" />
                              Dropoff
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
