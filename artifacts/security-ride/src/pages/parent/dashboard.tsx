import { Link } from "wouter";
import { useListStudents, getListStudentsQueryKey, useListNotifications, getListNotificationsQueryKey, useGetUnreadCount, getGetUnreadCountQueryKey, useGetMe, getGetMeQueryKey } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Search, Bell, ShieldCheck, MapPin, ChevronRight, Bus, Clock, KeyRound, Building2, Phone, UserCheck } from "lucide-react";
import { Input } from "@/components/ui/input";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { format } from "date-fns";
import { Badge } from "@/components/ui/badge";

export default function ParentDashboard() {
  const [search, setSearch] = useState("");
  
  const { data: me } = useGetMe({
    query: {
      queryKey: getGetMeQueryKey(),
    }
  });

  const { data: students, isLoading: loadingStudents } = useListStudents(
    { parentId: me?.id, ...(search ? { search } : {}) },
    {
      query: {
        queryKey: getListStudentsQueryKey({ parentId: me?.id, ...(search ? { search } : {}) }),
        enabled: !!me?.id,
      }
    }
  );

  const { data: notifications } = useListNotifications({
    query: {
      queryKey: getListNotificationsQueryKey(),
    }
  });

  const { data: unreadCount } = useGetUnreadCount({
    query: {
      queryKey: getGetUnreadCountQueryKey(),
    }
  });

  return (
    <div className="p-4 md:p-8 max-w-6xl mx-auto space-y-8">
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-primary tracking-tight">Parent Portal</h1>
          <p className="text-muted-foreground mt-1">Security Public School transport portal. Search your child name to confirm bus presence, pickup OTP, bus time, and arrival information.</p>
        </div>
        <div className="flex items-center gap-4">
          <div className="relative">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input 
              placeholder="Search children..." 
              className="pl-8 bg-card w-full md:w-64"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <Button variant="outline" size="icon" className="relative shrink-0 border-border">
            <Bell className="h-5 w-5 text-muted-foreground" />
            {(unreadCount?.count || 0) > 0 && (
              <span className="absolute -top-1 -right-1 h-4 w-4 rounded-full bg-accent text-[10px] font-bold text-accent-foreground flex items-center justify-center border-2 border-background">
                {unreadCount?.count}
              </span>
            )}
          </Button>
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          <h2 className="text-xl font-semibold flex items-center gap-2 text-primary">
            <ShieldCheck className="h-5 w-5 text-accent" />
            Search Child Confirmation
          </h2>
          
          {loadingStudents ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 animate-pulse">
              {[1, 2].map(i => (
                <div key={i} className="h-40 bg-muted/50 rounded-xl border border-border"></div>
              ))}
            </div>
          ) : students?.length === 0 ? (
            <Card className="border-dashed border-2 bg-muted/20">
              <CardContent className="flex flex-col items-center justify-center py-12 text-center">
                <ShieldCheck className="h-12 w-12 text-muted-foreground mb-4 opacity-50" />
                <p className="text-lg font-medium text-primary">No children registered yet.</p>
                <p className="text-muted-foreground max-w-sm mt-2">Please contact the school administration to link your child's profile to your account.</p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {students?.map(student => (
                <Link key={student.id} href={`/parent/child/${student.id}`}>
                  <Card className="group cursor-pointer hover:border-accent/50 hover:shadow-md transition-all border-border h-full flex flex-col">
                    <CardContent className="p-6 flex-1 flex flex-col">
                      <div className="flex justify-between items-start mb-4">
                        <div>
                          <h3 className="font-bold text-lg text-primary">{student.name}</h3>
                          <p className="text-sm text-muted-foreground">{student.grade}</p>
                        </div>
                        <div className="h-10 w-10 rounded-full bg-accent/10 flex items-center justify-center text-accent group-hover:bg-accent group-hover:text-accent-foreground transition-colors">
                          <ChevronRight className="h-5 w-5" />
                        </div>
                      </div>
                      <div className="mt-auto pt-4 border-t border-border flex items-center justify-between text-sm">
                        <div className="flex items-center gap-1.5 text-muted-foreground">
                          <Bus className="h-4 w-4" />
                          <span className="font-mono">{student.busNumber}</span>
                        </div>
                        <div className="flex items-center gap-1.5 text-muted-foreground truncate max-w-[120px]">
                          <MapPin className="h-4 w-4 shrink-0" />
                          <span className="truncate">{student.stopName}</span>
                        </div>
                      </div>
                      <div className="mt-4 grid grid-cols-2 gap-2 text-xs font-semibold text-muted-foreground">
                        <div className="rounded-lg bg-muted/40 p-2">
                          <Clock className="mb-1 h-3.5 w-3.5" />
                          Bus time: 7:30 AM
                        </div>
                        <div className="rounded-lg bg-muted/40 p-2">
                          <MapPin className="mb-1 h-3.5 w-3.5" />
                          Arrival: 2:15 PM
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              ))}
            </div>
          )}
        </div>

        <div className="lg:col-span-1 space-y-6">
          <Card className="border-border shadow-sm bg-primary text-primary-foreground">
            <CardContent className="p-5">
              <div className="flex items-start gap-3">
                <Building2 className="h-8 w-8 text-accent shrink-0" />
                <div>
                  <h2 className="text-xl font-bold">Security Public School</h2>
                  <p className="mt-1 text-sm text-primary-foreground/70">Sector 12, Green Park Extension</p>
                </div>
              </div>
              <div className="mt-4 grid gap-3 text-sm font-medium">
                <div className="rounded-xl bg-white/10 p-3">
                  <Phone className="mb-1 h-4 w-4 text-accent" />
                  Transport helpline: +91 98765 43210
                </div>
                <div className="rounded-xl bg-white/10 p-3">
                  <UserCheck className="mb-1 h-4 w-4 text-accent" />
                  Transport Head: Arvind Menon
                </div>
              </div>
            </CardContent>
          </Card>

          <h2 className="text-xl font-semibold flex items-center gap-2 text-primary">
            <Bell className="h-5 w-5 text-muted-foreground" />
            OTP Notifications
          </h2>
          
          <Card className="border-border shadow-sm">
            <CardContent className="p-0 divide-y divide-border">
              {!notifications || notifications.length === 0 ? (
                <div className="p-8 text-center text-muted-foreground">
                  No recent notifications.
                </div>
              ) : (
                notifications.slice(0, 5).map(note => (
                  <div key={note.id} className={`p-4 flex gap-3 ${!note.read ? 'bg-primary/5' : ''}`}>
                    <div className="shrink-0 mt-0.5">
                      {note.eventType === 'pickup' ? (
                        <KeyRound className="h-4 w-4 text-accent" />
                      ) : (
                        <div className="h-2 w-2 mt-1.5 rounded-full bg-primary" />
                      )}
                    </div>
                    <div>
                      <p className={`text-sm ${!note.read ? 'font-medium text-primary' : 'text-muted-foreground'}`}>
                        {note.message}
                      </p>
                      <p className="text-xs text-muted-foreground mt-1">
                        {format(new Date(note.timestamp), 'MMM d, h:mm a')}
                      </p>
                    </div>
                  </div>
                ))
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
