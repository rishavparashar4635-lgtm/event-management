
import { useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import MainLayout from "@/components/layout/MainLayout";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { CalendarIcon, MapPinIcon, IndianRupeeIcon, TicketIcon } from "lucide-react";
import { useUser } from "@/contexts/UserContext";
import { Event } from "@/types";

const formatDate = (dateString: string) => {
  const options: Intl.DateTimeFormatOptions = { 
    year: 'numeric', 
    month: 'long', 
    day: 'numeric' 
  };
  return new Date(dateString).toLocaleDateString('en-IN', options);
};

const MyBookingsPage = () => {
  const { bookings, isAuthenticated } = useUser();
  const navigate = useNavigate();
  
  // Redirect to login if not authenticated
  if (!isAuthenticated) {
    return <Navigate to="/login" />;
  }

  // Filter bookings by status
  const upcomingBookings = bookings.filter(
    booking => booking.status === "confirmed" || booking.status === "pending"
  );
  
  const pastBookings = bookings.filter(
    booking => booking.status === "completed" || booking.status === "cancelled"
  );

  const renderBookingCard = (booking: Event) => (
    <Card key={booking.id} className="mb-6">
      <CardHeader className="pb-2">
        <div className="flex justify-between items-start">
          <div>
            <CardTitle className="text-xl text-eventPurple-800">{booking.name}</CardTitle>
            <CardDescription>{booking.venueName}</CardDescription>
          </div>
          <Badge variant={
            booking.status === "completed" ? "outline" : 
            booking.status === "confirmed" ? "default" : 
            "secondary"
          }>
            {booking.status.charAt(0).toUpperCase() + booking.status.slice(1)}
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="pb-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-gray-600">
              <CalendarIcon className="h-4 w-4" />
              <span>{formatDate(booking.date)} at {booking.time}</span>
            </div>
            <div className="flex items-center gap-2 text-gray-600">
              <MapPinIcon className="h-4 w-4" />
              <span>{booking.location}</span>
            </div>
            <div className="flex items-center gap-2 text-gray-600">
              <span className="font-medium">Services:</span>
              <span>{booking.services ? booking.services.join(", ") : "None"}</span>
            </div>
          </div>
          <div className="flex flex-col justify-end items-end">
            <div className="text-lg font-medium flex items-center">
              <span className="mr-1">₹</span> {booking.totalPrice.toLocaleString('en-IN')}
            </div>
          </div>
        </div>
      </CardContent>
      <CardFooter className="pt-0 flex gap-2">
        <Button variant="outline" className="text-eventPurple-600 border-eventPurple-200" size="sm">
          View Details
        </Button>
        {booking.status !== "completed" && booking.status !== "cancelled" && (
          <Button variant="outline" className="text-red-600 border-red-200" size="sm">
            Cancel
          </Button>
        )}
        {booking.status === "completed" && (
          <Button variant="outline" className="text-green-600 border-green-200" size="sm">
            Leave Review
          </Button>
        )}
      </CardFooter>
    </Card>
  );

  return (
    <MainLayout>
      <div className="container mx-auto py-8 px-4">
        <h1 className="text-3xl font-bold text-center mb-8 text-eventPurple-800">My Bookings</h1>
        
        <Tabs defaultValue="upcoming" className="max-w-4xl mx-auto">
          <TabsList className="grid w-full grid-cols-2 mb-8">
            <TabsTrigger value="upcoming" className="text-lg">Upcoming Events</TabsTrigger>
            <TabsTrigger value="past" className="text-lg">Past Events</TabsTrigger>
          </TabsList>
          
          <TabsContent value="upcoming" className="space-y-4">
            {upcomingBookings.length > 0 ? (
              upcomingBookings.map(booking => renderBookingCard(booking))
            ) : (
              <Card className="text-center py-12">
                <CardContent>
                  <TicketIcon className="h-16 w-16 mx-auto text-gray-300 mb-4" />
                  <h3 className="text-xl font-medium mb-2">No upcoming events</h3>
                  <p className="text-gray-500 mb-6">You don't have any upcoming events booked.</p>
                  <Button asChild>
                    <a href="/book">Book an Event</a>
                  </Button>
                </CardContent>
              </Card>
            )}
          </TabsContent>
          
          <TabsContent value="past" className="space-y-4">
            {pastBookings.length > 0 ? (
              pastBookings.map(booking => renderBookingCard(booking))
            ) : (
              <Card className="text-center py-12">
                <CardContent>
                  <TicketIcon className="h-16 w-16 mx-auto text-gray-300 mb-4" />
                  <h3 className="text-xl font-medium mb-2">No past events</h3>
                  <p className="text-gray-500">Your booking history will appear here.</p>
                </CardContent>
              </Card>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </MainLayout>
  );
};

export default MyBookingsPage;
