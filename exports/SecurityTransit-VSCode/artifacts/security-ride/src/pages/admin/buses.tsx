import { useState } from "react";
import { Link } from "wouter";
import { useListBuses, getListBusesQueryKey, useCreateBus } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Bus as BusIcon, Plus, Eye, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";

const createBusSchema = z.object({
  busNumber: z.string().min(1, "Bus number is required"),
  driverName: z.string().min(1, "Driver name is required"),
  route: z.string().min(1, "Route is required"),
  capacity: z.coerce.number().min(1, "Capacity must be at least 1"),
});

export default function AdminBuses() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  
  const { data: buses, isLoading } = useListBuses({
    query: {
      queryKey: getListBusesQueryKey(),
    }
  });

  const createBus = useCreateBus({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListBusesQueryKey() });
        setIsDialogOpen(false);
        form.reset();
        toast({ title: "Bus created successfully" });
      },
      onError: () => {
        toast({ title: "Failed to create bus", variant: "destructive" });
      }
    }
  });

  const form = useForm<z.infer<typeof createBusSchema>>({
    resolver: zodResolver(createBusSchema),
    defaultValues: {
      busNumber: "",
      driverName: "",
      route: "",
      capacity: 50,
    },
  });

  function onSubmit(values: z.infer<typeof createBusSchema>) {
    createBus.mutate({ data: values });
  }

  return (
    <div className="p-8 space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-primary flex items-center gap-3">
            <BusIcon className="h-8 w-8 text-accent" />
            Bus Management
          </h1>
          <p className="text-muted-foreground mt-2">Manage school buses, routes, and capacities.</p>
        </div>
        
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button className="bg-accent text-accent-foreground hover:bg-accent/90">
              <Plus className="mr-2 h-4 w-4" />
              Add New Bus
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Create New Bus</DialogTitle>
              <DialogDescription>Add a new school bus to the tracking system.</DialogDescription>
            </DialogHeader>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <FormField
                  control={form.control}
                  name="busNumber"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Bus Number/Identifier</FormLabel>
                      <FormControl>
                        <Input placeholder="e.g. B-01" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="driverName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Driver Name</FormLabel>
                      <FormControl>
                        <Input placeholder="John Doe" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="route"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Route Name</FormLabel>
                      <FormControl>
                        <Input placeholder="North District Morning" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="capacity"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Passenger Capacity</FormLabel>
                      <FormControl>
                        <Input type="number" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <DialogFooter>
                  <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>Cancel</Button>
                  <Button type="submit" disabled={createBus.isPending}>
                    {createBus.isPending ? "Creating..." : "Save Bus"}
                  </Button>
                </DialogFooter>
              </form>
            </Form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="bg-card border rounded-md shadow-sm overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow className="bg-muted/50">
              <TableHead>Bus Number</TableHead>
              <TableHead>Driver</TableHead>
              <TableHead>Route</TableHead>
              <TableHead>Capacity</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow>
                <TableCell colSpan={6} className="text-center py-8 text-muted-foreground animate-pulse">
                  Loading buses...
                </TableCell>
              </TableRow>
            ) : buses?.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="text-center py-12">
                  <div className="flex flex-col items-center gap-2 text-muted-foreground">
                    <AlertCircle className="h-8 w-8" />
                    <p>No buses found. Add one to get started.</p>
                  </div>
                </TableCell>
              </TableRow>
            ) : (
              buses?.map((bus) => (
                <TableRow key={bus.id}>
                  <TableCell className="font-medium text-primary">{bus.busNumber}</TableCell>
                  <TableCell>{bus.driverName}</TableCell>
                  <TableCell>{bus.route}</TableCell>
                  <TableCell>{bus.currentStudentCount} / {bus.capacity}</TableCell>
                  <TableCell>
                    <Badge 
                      variant="outline" 
                      className={
                        bus.status === 'in_transit' ? 'bg-accent/10 text-accent border-accent/20' : 
                        bus.status === 'completed' ? 'bg-green-500/10 text-green-700 border-green-500/20' : 
                        'bg-muted text-muted-foreground'
                      }
                    >
                      {bus.status.replace('_', ' ')}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <Button variant="ghost" size="sm" asChild className="hover:bg-accent/10 hover:text-accent">
                      <Link href={`/admin/bus/${bus.id}`}>
                        <Eye className="h-4 w-4 mr-2" />
                        Manage Trip
                      </Link>
                    </Button>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
