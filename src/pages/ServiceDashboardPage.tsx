import React from "react";

import { useState } from "react";
import { Navigate } from "react-router-dom";
import MainLayout from "@/components/layout/MainLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useUser } from "@/contexts/UserContext";
import { MapPin, Users, Plus, Camera, Utensils, Music, Edit, Trash } from "lucide-react";
import { Service, Event } from "@/types";
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle 
} from "@/components/ui/dialog";
import { AddEditServiceForm } from "@/components/services/AddEditServiceForm";
import { toast } from "sonner";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";


// Bookings will be fetched from backend

const ServiceDashboardPage = () => {
  const { currentUser, isAuthenticated } = useUser();
  const [services, setServices] = useState<Service[]>([]);
  // Fetch services from backend on mount
  React.useEffect(() => {
    const fetchServices = async () => {
      if (!currentUser) { setServices([]); return; }
      try {
        const res = await fetch(`/api/services?provider=${encodeURIComponent(currentUser.id)}`);
        const data = await res.json();
        const normalized: Service[] = (data || []).map((s: any) => ({
          id: s._id || s.id,
          name: s.name,
          category: s.category || s.type || 'other',
          description: s.description || '',
          providerId: (s.provider && (s.provider._id || s.provider)) || s.providerId,
          price: s.price || 0,
          minCapacity: s.minCapacity || 1,
          maxCapacity: s.maxCapacity || 999999,
          location: s.location || '',
          images: s.images || [],
          availableDates: s.availableDates || [],
          preferredLocations: s.preferredLocations || [],
        }));
        setServices(normalized);
      } catch (err) {
        setServices([]);
      }
    };
    fetchServices();
  }, [currentUser]);
  const [bookings, setBookings] = useState<Event[]>([]);

  // Load bookings that include any of the provider's service IDs
  React.useEffect(() => {
    const loadBookings = async () => {
      if (!currentUser) return;
      const myServiceIds = services
        .filter(s => s.providerId === currentUser.id)
        .map(s => s.id);
      if (myServiceIds.length === 0) {
        setBookings([]);
        return;
      }
      try {
        // Backend supports filter by single serviceId; fetch per id
        const collected: Event[] = [];
        for (const sid of myServiceIds) {
          const res = await fetch(`/api/bookings?serviceId=${encodeURIComponent(sid)}`);
          const data = await res.json();
          const mapped: Event[] = (data || []).map((b: any) => ({
            id: b._id || b.id,
            name: b.name,
            type: b.type,
            date: b.date,
            time: b.time,
            location: b.location,
            guestCount: b.guestCount,
            customerId: (b.customerId && (b.customerId._id || b.customerId)) || '',
            venueId: (b.venueId && (b.venueId._id || b.venueId)) || '',
            venueName: b.venueName,
            serviceIds: Array.isArray(b.serviceIds) ? b.serviceIds.map((s: any) => (s._id || s)) : [],
            services: b.services || [],
            status: b.status,
            totalPrice: b.totalPrice || 0,
            advanceAmount: b.advanceAmount,
            balanceAmount: b.balanceAmount,
            paymentStatus: b.paymentStatus,
            advancePaymentDate: b.advancePaymentDate,
            balancePaymentDate: b.balancePaymentDate,
          }));
          collected.push(...mapped);
        }
        // De-duplicate by id
        const unique = new Map<string, Event>();
        for (const b of collected) unique.set(b.id, b);
        setBookings(Array.from(unique.values()));
      } catch {
        setBookings([]);
      }
    };
    loadBookings();
  }, [services, currentUser]);
  const [isAddServiceOpen, setIsAddServiceOpen] = useState(false);
  const [isEditServiceOpen, setIsEditServiceOpen] = useState(false);
  const [isPriceModalOpen, setIsPriceModalOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [currentService, setCurrentService] = useState<Service | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  
  // Redirect to login if not authenticated or not a service provider
  if (!isAuthenticated || currentUser?.role !== "service_provider") {
    return <Navigate to="/login" />;
  }

  // Format price in Indian Rupees
  const formatPrice = (price: number) => {
    return `₹${price.toLocaleString('en-IN')}`;
  };

  const getServiceIcon = (category: string) => {
    switch (category) {
      case "catering":
        return <Utensils className="h-6 w-6" />;
      case "photography":
        return <Camera className="h-6 w-6" />;
      case "music":
        return <Music className="h-6 w-6" />;
      default:
        return <div className="h-6 w-6" />;
    }
  };

  const handleAddService = async (serviceData: Partial<Service>) => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/services', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...serviceData, provider: currentUser?.id })
      });
      if (!res.ok) throw new Error('Failed to add service');
      const newService = await res.json();
      const normalized: Service = {
        id: newService._id || newService.id,
        name: newService.name,
        category: newService.category || (serviceData as any).category || 'other',
        description: newService.description || '',
        providerId: (newService.provider && (newService.provider._id || newService.provider)) || currentUser?.id || '',
        price: newService.price || 0,
        minCapacity: newService.minCapacity || (serviceData.minCapacity as number) || 1,
        maxCapacity: newService.maxCapacity || (serviceData.maxCapacity as number) || 999999,
        location: newService.location || serviceData.location || '',
        images: newService.images || serviceData.images || [],
        availableDates: newService.availableDates || serviceData.availableDates || [],
        preferredLocations: newService.preferredLocations || serviceData.preferredLocations || [],
      };
      setServices([normalized, ...services]);
      setIsAddServiceOpen(false);
      toast.success('Service added successfully!');
    } catch (err) {
      toast.error('Failed to add service');
    }
    setIsLoading(false);
  };
  
  const handleEditService = async (serviceData: Partial<Service>) => {
    if (!currentService) return;
    
    setIsLoading(true);
    try {
      const res = await fetch(`/api/services/${currentService.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(serviceData)
      });
      if (!res.ok) throw new Error('Failed to update');
      const updated = await res.json();
      const normalized: Service = {
        id: updated._id || updated.id,
        name: updated.name,
        category: updated.category || serviceData.category || 'other',
        description: updated.description || '',
        providerId: (updated.provider && (updated.provider._id || updated.provider)) || currentService.providerId,
        price: updated.price || 0,
        minCapacity: updated.minCapacity || 1,
        maxCapacity: updated.maxCapacity || 999999,
        location: updated.location || '',
        images: updated.images || serviceData.images || [],
        availableDates: updated.availableDates || [],
        preferredLocations: updated.preferredLocations || [],
      };
      const updatedServices = services.map(service => 
        service.id === currentService.id 
          ? normalized
          : service
      );
      
      setServices(updatedServices);
      setIsEditServiceOpen(false);
      setCurrentService(null);
      toast.success("Service updated successfully!");
    } catch (err) {
      toast.error('Failed to update service');
    }
    setIsLoading(false);
  };
  
  const handleDeleteService = async () => {
    if (!currentService) return;
    setIsLoading(true);
    try {
      const res = await fetch(`/api/services/${currentService.id}` , { method: 'DELETE' });
      if (!res.ok) throw new Error('Failed to delete');
      const filteredServices = services.filter(service => service.id !== currentService.id);
      setServices(filteredServices);
      toast.success("Service removed successfully!");
    } catch (e) {
      toast.error('Failed to delete service');
    }
    setIsDeleteDialogOpen(false);
    setCurrentService(null);
    setIsLoading(false);
  };

  const handleConfirmBooking = (bookingId: string) => {
    // Simulate API call
    const updatedBookings = bookings.map(booking => 
      booking.id === bookingId 
        ? { ...booking, status: "confirmed" as const } 
        : booking
    );
    
    setBookings(updatedBookings);
    toast.success("Booking confirmed!");
  };
  
  const handleDeclineBooking = (bookingId: string) => {
    // Simulate API call
    const updatedBookings = bookings.map(booking => 
      booking.id === bookingId 
        ? { ...booking, status: "cancelled" as const } 
        : booking
    );
    
    setBookings(updatedBookings);
    toast.success("Booking declined.");
  };

  // Calculate earnings
  const totalEarnings = bookings.reduce((sum, booking) => {
    if (booking.status === "cancelled") return sum;
    return sum + (booking.advanceAmount || 0);
  }, 0);
  
  const pendingEarnings = bookings.reduce((sum, booking) => {
    if (booking.status === "cancelled" || booking.status === "pending") return sum;
    return sum + (booking.balanceAmount || 0);
  }, 0);

  return (
    <MainLayout>
      <div className="container mx-auto py-8 px-4">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-3xl font-bold text-eventPurple-800">Service Provider Dashboard</h1>
          <Button 
            className="bg-eventPurple-600"
            onClick={() => setIsAddServiceOpen(true)}
          >
            <Plus size={16} className="mr-2" />
            Add New Service
          </Button>
        </div>
        
        <Tabs defaultValue="services" className="max-w-6xl mx-auto">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="services">My Services</TabsTrigger>
            <TabsTrigger value="bookings">Service Bookings</TabsTrigger>
            <TabsTrigger value="earnings">Earnings</TabsTrigger>
          </TabsList>
          
          <TabsContent value="services" className="mt-6 max-h-[70vh] overflow-y-auto pr-2">
            {services.length > 0 ? (
              <div className="grid grid-cols-1 gap-6">
                {services.map((service) => (
                  <Card key={service.id} className="overflow-hidden">
                    <div className="grid grid-cols-1 md:grid-cols-3">
                      <div className="h-48 md:h-full relative flex items-center justify-center bg-gray-100">
                        {service.images && service.images.length > 0 ? (
                          <img
                            src={service.images[0] || "/placeholder.svg"}
                            alt={service.name}
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <div className="flex items-center justify-center h-full w-full bg-eventPurple-100">
                            {getServiceIcon(service.category || "other")}
                          </div>
                        )}
                      </div>
                      <CardContent className="p-6 col-span-2">
                        <div className="flex justify-between items-start">
                          <div>
                            <div className="flex items-center">
                              <h4 className="text-xl font-semibold">{service.name}</h4>
                              <Badge
                                className="ml-3 bg-eventPurple-100 text-eventPurple-700"
                                variant="secondary"
                              >
                                {(service.category || "other").charAt(0).toUpperCase() + (service.category || "other").slice(1)}
                              </Badge>
                            </div>
                            <div className="flex items-center text-gray-500 mt-1">
                              <MapPin size={14} className="mr-1" />
                              <span>{service.location}</span>
                            </div>
                          </div>
                          <div className="text-right">
                            <div className="text-xl font-bold text-eventPurple-600">
                              {formatPrice(service.price)}
                              <span className="text-sm font-normal text-gray-500">
                                {(service.category || "other") === "catering" ? "/person" : "/event"}
                              </span>
                            </div>
                          </div>
                        </div>
                        
                        <p className="text-gray-600 my-3">{service.description}</p>
                        
                        <div className="flex items-center space-x-6 mb-4">
                          <div className="flex items-center text-gray-700">
                            <Users size={16} className="mr-1" />
                            <span>
                              Capacity: {service.minCapacity}-{service.maxCapacity} guests
                            </span>
                          </div>
                        </div>
                        
                        <div className="flex space-x-2 mt-4">
                          <Button 
                            variant="outline" 
                            size="sm"
                            onClick={() => {
                              setCurrentService(service);
                              setIsEditServiceOpen(true);
                            }}
                          >
                            <Edit size={14} className="mr-1" />
                            Edit Service
                          </Button>
                          <Button 
                            variant="outline" 
                            size="sm"
                            onClick={() => {
                              setCurrentService(service);
                              setIsPriceModalOpen(true);
                            }}
                          >
                            Update Pricing
                          </Button>
                          <Button 
                            variant="outline" 
                            size="sm" 
                            className="text-red-600 border-red-200"
                            onClick={() => {
                              setCurrentService(service);
                              setIsDeleteDialogOpen(true);
                            }}
                          >
                            <Trash size={14} className="mr-1" />
                            Remove
                          </Button>
                        </div>
                      </CardContent>
                    </div>
                  </Card>
                ))}
              </div>
            ) : (
              <Card className="text-center py-12">
                <CardContent>
                  <h3 className="text-xl font-medium mb-2">No services yet</h3>
                  <p className="text-gray-500 mb-6">Start by adding your first service</p>
                  <Button 
                    className="bg-eventPurple-600"
                    onClick={() => setIsAddServiceOpen(true)}
                  >
                    <Plus size={16} className="mr-2" />
                    Add Your First Service
                  </Button>
                </CardContent>
              </Card>
            )}
          </TabsContent>
          
          <TabsContent value="bookings" className="max-h-[70vh] overflow-y-auto pr-2">
            <Card>
              <CardHeader>
                <CardTitle>Service Bookings</CardTitle>
              </CardHeader>
              <CardContent>
                {bookings.length > 0 ? (
                  <div className="space-y-6">
                    {bookings.map(booking => (
                      <Card key={booking.id} className="bg-white">
                        <CardContent className="p-6">
                          <div className="flex justify-between">
                            <div>
                              <h4 className="font-medium text-lg">{booking.name}</h4>
                              <p className="text-gray-500">{booking.type}</p>
                            </div>
                            <div>
                              {booking.status === "pending" ? (
                                <div className="bg-yellow-100 text-yellow-800 px-3 py-1 rounded-full text-xs font-medium">
                                  Pending
                                </div>
                              ) : booking.status === "confirmed" ? (
                                <div className="bg-green-100 text-green-800 px-3 py-1 rounded-full text-xs font-medium">
                                  Confirmed
                                </div>
                              ) : booking.status === "cancelled" ? (
                                <div className="bg-red-100 text-red-800 px-3 py-1 rounded-full text-xs font-medium">
                                  Cancelled
                                </div>
                              ) : (
                                <div className="bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-xs font-medium">
                                  Completed
                                </div>
                              )}
                            </div>
                          </div>
                          
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
                            <div>
                              <h5 className="font-medium text-sm mb-2">Event Details</h5>
                              <div className="space-y-1 text-sm">
                                <div className="flex">
                                  <span className="w-24 text-gray-500">Date:</span>
                                  <span>{new Date(booking.date).toLocaleDateString("en-IN")}</span>
                                </div>
                                <div className="flex">
                                  <span className="w-24 text-gray-500">Time:</span>
                                  <span>{booking.time}</span>
                                </div>
                                <div className="flex">
                                  <span className="w-24 text-gray-500">Location:</span>
                                  <span>{booking.location}</span>
                                </div>
                                <div className="flex">
                                  <span className="w-24 text-gray-500">Guests:</span>
                                  <span>{booking.guestCount} people</span>
                                </div>
                                <div className="flex">
                                  <span className="w-24 text-gray-500">Venue:</span>
                                  <span>{booking.venueName}</span>
                                </div>
                              </div>
                            </div>
                            
                            <div>
                              <h5 className="font-medium text-sm mb-2">Payment Details</h5>
                              <div className="space-y-1 text-sm">
                                <div className="flex">
                                  <span className="w-32 text-gray-500">Service Fee:</span>
                                  <span className="font-medium">
                                    {formatPrice(booking.advanceAmount ? booking.advanceAmount * 2 : 0)}
                                  </span>
                                </div>
                                <div className="flex">
                                  <span className="w-32 text-gray-500">Advance (50%):</span>
                                  <span>{formatPrice(booking.advanceAmount || 0)}</span>
                                </div>
                                <div className="flex">
                                  <span className="w-32 text-gray-500">Balance (50%):</span>
                                  <span>{formatPrice(booking.balanceAmount || 0)}</span>
                                </div>
                                <div className="flex">
                                  <span className="w-32 text-gray-500">Payment Status:</span>
                                  <span>
                                    {booking.paymentStatus === "advance_paid" ? (
                                      <span className="text-green-600">Advance Paid</span>
                                    ) : booking.paymentStatus === "fully_paid" ? (
                                      <span className="text-green-600">Fully Paid</span>
                                    ) : (
                                      <span className="text-yellow-600">Pending</span>
                                    )}
                                  </span>
                                </div>
                              </div>
                            </div>
                          </div>
                          
                          {booking.status === "pending" && (
                            <div className="flex justify-end space-x-2 mt-4">
                              <Button 
                                variant="outline" 
                                size="sm" 
                                className="text-red-600 border-red-200"
                                onClick={() => handleDeclineBooking(booking.id)}
                              >
                                Decline
                              </Button>
                              <Button 
                                className="bg-eventPurple-600" 
                                size="sm"
                                onClick={() => handleConfirmBooking(booking.id)}
                              >
                                Confirm Booking
                              </Button>
                            </div>
                          )}
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                ) : (
                  <p>No service bookings at the moment.</p>
                )}
              </CardContent>
            </Card>
          </TabsContent>
          
          <TabsContent value="earnings">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-lg text-gray-600">Total Earnings</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-3xl font-bold text-eventPurple-600">{formatPrice(totalEarnings + pendingEarnings)}</p>
                  <p className="text-sm text-gray-500 mt-1">Lifetime earnings</p>
                </CardContent>
              </Card>
              
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-lg text-gray-600">Received Payments</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-3xl font-bold text-green-600">{formatPrice(totalEarnings)}</p>
                  <p className="text-sm text-gray-500 mt-1">Advance payments received</p>
                </CardContent>
              </Card>
              
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-lg text-gray-600">Pending Payments</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-3xl font-bold text-yellow-600">{formatPrice(pendingEarnings)}</p>
                  <p className="text-sm text-gray-500 mt-1">Balance payments due</p>
                </CardContent>
              </Card>
            </div>
            
            <Card className="mt-6">
              <CardHeader>
                <CardTitle>Payment History</CardTitle>
              </CardHeader>
              <CardContent>
                <table className="min-w-full">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left py-2">Date</th>
                      <th className="text-left py-2">Event</th>
                      <th className="text-left py-2">Client</th>
                      <th className="text-left py-2">Amount</th>
                      <th className="text-left py-2">Type</th>
                      <th className="text-left py-2">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {bookings.map((booking, index) => (
                      <tr key={index} className="border-b">
                        <td className="py-2">
                          {booking.advancePaymentDate 
                            ? new Date(booking.advancePaymentDate).toLocaleDateString("en-IN") 
                            : "—"}
                        </td>
                        <td className="py-2">{booking.name}</td>
                        <td className="py-2">Client #{booking.customerId}</td>
                        <td className="py-2">{formatPrice(booking.advanceAmount || 0)}</td>
                        <td className="py-2">Advance</td>
                        <td className="py-2">
                          {booking.paymentStatus === "advance_paid" || booking.paymentStatus === "fully_paid" 
                            ? <span className="text-green-600">Paid</span> 
                            : <span className="text-yellow-600">Pending</span>}
                        </td>
                      </tr>
                    ))}
                    {bookings.map((booking, index) => (
                      <tr key={`balance-${index}`} className="border-b">
                        <td className="py-2">
                          {booking.balancePaymentDate 
                            ? new Date(booking.balancePaymentDate).toLocaleDateString("en-IN") 
                            : "Post-Event"}
                        </td>
                        <td className="py-2">{booking.name}</td>
                        <td className="py-2">Client #{booking.customerId}</td>
                        <td className="py-2">{formatPrice(booking.balanceAmount || 0)}</td>
                        <td className="py-2">Balance</td>
                        <td className="py-2">
                          {booking.paymentStatus === "fully_paid" 
                            ? <span className="text-green-600">Paid</span> 
                            : <span className="text-yellow-600">Pending</span>}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
      
      {/* Add Service Dialog */}
      <Dialog open={isAddServiceOpen} onOpenChange={setIsAddServiceOpen}>
  <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Add New Service</DialogTitle>
          </DialogHeader>
          <AddEditServiceForm
            onSubmit={handleAddService}
            onCancel={() => setIsAddServiceOpen(false)}
            isLoading={isLoading}
          />
        </DialogContent>
      </Dialog>
      
      {/* Edit Service Dialog */}
      <Dialog open={isEditServiceOpen} onOpenChange={setIsEditServiceOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Edit Service</DialogTitle>
          </DialogHeader>
          {currentService && (
            <AddEditServiceForm
              initialData={currentService}
              onSubmit={handleEditService}
              onCancel={() => setIsEditServiceOpen(false)}
              isLoading={isLoading}
            />
          )}
        </DialogContent>
      </Dialog>
      
      {/* Delete Confirmation Dialog */}
      <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently remove the service. This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction 
              className="bg-red-600 hover:bg-red-700"
              onClick={handleDeleteService}
              disabled={isLoading}
            >
              {isLoading ? "Deleting..." : "Delete"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </MainLayout>
  );
};

export default ServiceDashboardPage;
