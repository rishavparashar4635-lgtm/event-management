import React from "react";

import { useState } from "react";
import { Navigate } from "react-router-dom";
import MainLayout from "@/components/layout/MainLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { useUser } from "@/contexts/UserContext";
import { MapPin, Users, Calendar, Plus, Edit, Trash, CalendarDays } from "lucide-react";
import { Venue, Event } from "@/types";
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle 
} from "@/components/ui/dialog";
import { AddEditVenueForm } from "@/components/venues/AddEditVenueForm";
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


// Bookings are loaded from backend based on owned venues

const VenueDashboardPage = () => {
  const { currentUser, isAuthenticated } = useUser();
  const [venues, setVenues] = useState<Venue[]>([]);
  // Fetch venues from backend on mount
  React.useEffect(() => {
    const fetchVenues = async () => {
      if (!currentUser) { setVenues([]); return; }
      try {
        const res = await fetch(`/api/venues?owner=${encodeURIComponent(currentUser.id)}`);
        const data = await res.json();
        const normalized: Venue[] = (data || []).map((v: any) => ({
          id: v._id || v.id,
          name: v.name,
          description: v.description,
          location: v.location,
          capacity: v.capacity,
          price: v.price,
          ownerId: v.owner || v.ownerId,
          images: v.images || [],
          amenities: v.amenities || [],
          availableDates: v.availableDates || [],
        }));
        setVenues(normalized);
      } catch (err) {
        setVenues([]);
      }
    };
    fetchVenues();
  }, [currentUser]);
  // Load bookings for current user's venues
  React.useEffect(() => {
    const loadBookings = async () => {
      if (!currentUser) return;
      const myVenues = venues.filter(v => v.ownerId === currentUser.id);
      if (myVenues.length === 0) {
        setBookings([]);
        return;
      }
      try {
        const collected: Event[] = [];
        for (const v of myVenues) {
          const res = await fetch(`/api/bookings?venueId=${encodeURIComponent(v.id)}`);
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
            venueId: (b.venueId && (b.venueId._id || b.venueId)) || v.id,
            venueName: b.venueName || v.name,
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
        setBookings(collected);
      } catch (e) {
        setBookings([]);
      }
    };
    loadBookings();
  }, [venues, currentUser]);
  const [bookings, setBookings] = useState<Event[]>([]);
  const [isAddVenueOpen, setIsAddVenueOpen] = useState(false);
  const [isEditVenueOpen, setIsEditVenueOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [currentVenue, setCurrentVenue] = useState<Venue | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  
  // Redirect to login if not authenticated or not a venue owner
  if (!isAuthenticated || currentUser?.role !== "venue_owner") {
    return <Navigate to="/login" />;
  }

  // Format price in Indian Rupees
  const formatPrice = (price: number) => {
    return `₹${price.toLocaleString('en-IN')}`;
  };

  const handleAddVenue = async (venueData: Partial<Venue>) => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/venues', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...venueData, owner: currentUser?.id })
      });
      const result = await res.json();
      if (!res.ok) {
        toast.error(result?.details || 'Failed to add venue');
        throw new Error(result?.details || 'Failed to add venue');
      }
      const normalized: Venue = {
        id: result._id || result.id,
        name: result.name,
        description: result.description,
        location: result.location,
        capacity: result.capacity,
        price: result.price,
        ownerId: result.owner || currentUser?.id || '',
        images: result.images || venueData.images || [],
        amenities: result.amenities || (venueData.amenities as any) || [],
        availableDates: result.availableDates || (venueData.availableDates as any) || [],
      };
      setVenues([normalized, ...venues]);
      setIsAddVenueOpen(false);
      toast.success('Venue added successfully!');
    } catch (err) {
      // error already shown above
    }
    setIsLoading(false);
  };
  
  const handleEditVenue = async (venueData: Partial<Venue>) => {
    if (!currentVenue) return;
    
    setIsLoading(true);
    try {
      const res = await fetch(`/api/venues/${currentVenue.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(venueData)
      });
      if (!res.ok) throw new Error('Failed to update');
      const updated = await res.json();
      const normalized: Venue = {
        id: updated._id || updated.id,
        name: updated.name,
        description: updated.description,
        location: updated.location,
        capacity: updated.capacity,
        price: updated.price,
        ownerId: updated.owner || currentVenue.ownerId,
        images: updated.images || venueData.images || [],
        amenities: updated.amenities || [],
        availableDates: updated.availableDates || [],
      };
      const updatedVenues = venues.map(venue => 
        venue.id === currentVenue.id 
          ? normalized
          : venue
      );
      
      setVenues(updatedVenues);
      setIsEditVenueOpen(false);
      setCurrentVenue(null);
      toast.success("Venue updated successfully!");
    } catch (err) {
      toast.error('Failed to update venue');
    }
    setIsLoading(false);
  };
  
  const handleDeleteVenue = async () => {
    if (!currentVenue) return;
    setIsLoading(true);
    try {
      const res = await fetch(`/api/venues/${currentVenue.id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Failed to delete');
      const filteredVenues = venues.filter(venue => venue.id !== currentVenue.id);
      setVenues(filteredVenues);
      toast.success("Venue removed successfully!");
    } catch {
      toast.error('Failed to delete venue');
    }
    setIsDeleteDialogOpen(false);
    setCurrentVenue(null);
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

  return (
    <MainLayout>
      <div className="container mx-auto py-8 px-4">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-3xl font-bold text-eventPurple-800">Venue Dashboard</h1>
          <Button 
            className="bg-eventPurple-600"
            onClick={() => setIsAddVenueOpen(true)}
          >
            <Plus size={16} className="mr-2" />
            Add New Venue
          </Button>
        </div>
        
        <Tabs defaultValue="venues" className="max-w-6xl mx-auto">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="venues">My Venues</TabsTrigger>
            <TabsTrigger value="bookings">Booking Requests</TabsTrigger>
            <TabsTrigger value="analytics">Analytics</TabsTrigger>
          </TabsList>
          
          <TabsContent value="venues" className="mt-6 max-h-[70vh] overflow-y-auto pr-2">
            {venues.length > 0 ? (
              <div className="grid grid-cols-1 gap-6">
                {venues.map((venue) => (
                  <Card key={venue.id} className="overflow-hidden">
                    <div className="grid grid-cols-1 md:grid-cols-3">
                      <div className="h-48 md:h-full">
                        <img
                          src={venue.images?.[0] || "/placeholder.svg"}
                          alt={venue.name}
                          className="h-full w-full object-cover"
                        />
                      </div>
                      <CardContent className="p-6 col-span-2">
                        <div className="flex justify-between items-start">
                          <div>
                            <h4 className="text-xl font-semibold">{venue.name}</h4>
                            <div className="flex items-center text-gray-500 mt-1">
                              <MapPin size={14} className="mr-1" />
                              <span>{venue.location}</span>
                            </div>
                          </div>
                          <div className="text-right">
                            <div className="text-xl font-bold text-eventPurple-600">
                              {formatPrice(venue.price)}
                            </div>
                            <div className="text-sm text-gray-500">per event</div>
                          </div>
                        </div>
                        
                        <p className="text-gray-600 my-3">{venue.description}</p>
                        
                        <div className="flex items-center space-x-6 mb-3">
                          <div className="flex items-center text-gray-700">
                            <Users size={16} className="mr-1" />
                            <span>Up to {venue.capacity} guests</span>
                          </div>
                          <div className="flex items-center text-gray-700">
                            <Calendar size={16} className="mr-1" />
                            <span>{venue.availableDates.length} available dates</span>
                          </div>
                        </div>
                        
                        <div className="flex space-x-2 mt-4">
                          <Button 
                            variant="outline" 
                            size="sm"
                            onClick={() => {
                              setCurrentVenue(venue);
                              setIsEditVenueOpen(true);
                            }}
                          >
                            <Edit size={14} className="mr-1" />
                            Edit Details
                          </Button>
                          <Button variant="outline" size="sm">
                            <CalendarDays size={14} className="mr-1" />
                            Manage Availability
                          </Button>
                          <Button 
                            variant="outline" 
                            size="sm" 
                            className="text-red-600 border-red-200"
                            onClick={() => {
                              setCurrentVenue(venue);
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
                  <h3 className="text-xl font-medium mb-2">No venues yet</h3>
                  <p className="text-gray-500 mb-6">Start by adding your first venue</p>
                  <Button 
                    className="bg-eventPurple-600"
                    onClick={() => setIsAddVenueOpen(true)}
                  >
                    <Plus size={16} className="mr-2" />
                    Add Your First Venue
                  </Button>
                </CardContent>
              </Card>
            )}
          </TabsContent>
          
          <TabsContent value="bookings" className="max-h-[70vh] overflow-y-auto pr-2">
            <Card>
              <CardHeader>
                <CardTitle>Booking Requests</CardTitle>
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
                                  <span className="w-32 text-gray-500">Total Amount:</span>
                                  <span className="font-medium">{formatPrice(booking.totalPrice)}</span>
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
                  <p>No booking requests at the moment.</p>
                )}
              </CardContent>
            </Card>
          </TabsContent>
          
          <TabsContent value="analytics">
            <Card>
              <CardHeader>
                <CardTitle>Venue Analytics</CardTitle>
              </CardHeader>
              <CardContent>
                <p>Analytics dashboard will appear here.</p>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
      
      {/* Add Venue Dialog */}
      <Dialog open={isAddVenueOpen} onOpenChange={setIsAddVenueOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Add New Venue</DialogTitle>
          </DialogHeader>
          <AddEditVenueForm
            onSubmit={handleAddVenue}
            onCancel={() => setIsAddVenueOpen(false)}
            isLoading={isLoading}
          />
        </DialogContent>
      </Dialog>
      
      {/* Edit Venue Dialog */}
      <Dialog open={isEditVenueOpen} onOpenChange={setIsEditVenueOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Edit Venue</DialogTitle>
          </DialogHeader>
          {currentVenue && (
            <AddEditVenueForm
              initialData={currentVenue}
              onSubmit={handleEditVenue}
              onCancel={() => setIsEditVenueOpen(false)}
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
              This will permanently remove the venue. This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction 
              className="bg-red-600 hover:bg-red-700"
              onClick={handleDeleteVenue}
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

export default VenueDashboardPage;
