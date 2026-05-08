
import { useState } from "react";
import MainLayout from "@/components/layout/MainLayout";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent } from "@/components/ui/card";
import EventDetailsForm from "@/components/booking/EventDetailsForm";
import VenueSelection from "@/components/booking/VenueSelection";
import ServiceSelection from "@/components/booking/ServiceSelection";
import ReviewBooking from "@/components/booking/ReviewBooking";
import Payment from "@/components/booking/Payment";

type BookingStep = "details" | "venue" | "services" | "review" | "payment";

const BookEventPage = () => {
  const [currentStep, setCurrentStep] = useState<BookingStep>("details");
  const [bookingData, setBookingData] = useState({
    eventDetails: {
      name: "",
      type: "",
      date: new Date(), // Initialize with a Date object instead of string
      time: "",
      location: "",
      guestCount: 0,
    },
    selectedVenue: null,
    selectedServices: [],
  });

  const handleEventDetailsSubmit = (details: any) => {
    // Convert Date object to ISO string format if needed
    const dateToStore = details.date instanceof Date ? details.date : new Date(details.date);
    setBookingData((prev) => ({
      ...prev,
      eventDetails: {
        ...details,
        date: dateToStore, // Keep as Date object for internal use
      },
    }));
    setCurrentStep("venue");
  };

  const handleVenueSelect = (venue: any) => {
    setBookingData((prev) => ({
      ...prev,
      selectedVenue: venue,
    }));
    setCurrentStep("services");
  };

  const handleServiceSelect = (services: any[]) => {
    setBookingData((prev) => ({
      ...prev,
      selectedServices: services,
    }));
    setCurrentStep("review");
  };

  const handleReviewSubmit = () => {
    setCurrentStep("payment");
  };

  return (
    <MainLayout>
      <div className="py-10 bg-gray-50 min-h-screen">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold text-gray-900">Book Your Event</h1>
            <p className="mt-2 text-lg text-gray-600">
              Let us help you create an unforgettable experience
            </p>
          </div>

          <Tabs value={currentStep} className="w-full">
            <TabsList className="grid grid-cols-5 mb-8">
              <TabsTrigger
                value="details"
                disabled={currentStep !== "details"}
                className={currentStep === "details" ? "text-eventPurple-600" : ""}
              >
                Event Details
              </TabsTrigger>
              <TabsTrigger
                value="venue"
                disabled={currentStep !== "venue"}
                className={currentStep === "venue" ? "text-eventPurple-600" : ""}
              >
                Select Venue
              </TabsTrigger>
              <TabsTrigger
                value="services"
                disabled={currentStep !== "services"}
                className={currentStep === "services" ? "text-eventPurple-600" : ""}
              >
                Select Services
              </TabsTrigger>
              <TabsTrigger
                value="review"
                disabled={currentStep !== "review"}
                className={currentStep === "review" ? "text-eventPurple-600" : ""}
              >
                Review
              </TabsTrigger>
              <TabsTrigger
                value="payment"
                disabled={currentStep !== "payment"}
                className={currentStep === "payment" ? "text-eventPurple-600" : ""}
              >
                Payment
              </TabsTrigger>
            </TabsList>
            
            <Card>
              <CardContent className="pt-6">
                <TabsContent value="details">
                  <EventDetailsForm onSubmit={handleEventDetailsSubmit} initialData={bookingData.eventDetails} />
                </TabsContent>
                
                <TabsContent value="venue">
                  <VenueSelection 
                    eventDetails={bookingData.eventDetails} 
                    onSelect={handleVenueSelect}
                    onBack={() => setCurrentStep("details")}
                  />
                </TabsContent>
                
                <TabsContent value="services">
                  <ServiceSelection 
                    eventDetails={bookingData.eventDetails} 
                    selectedVenue={bookingData.selectedVenue}
                    onSelect={handleServiceSelect}
                    onBack={() => setCurrentStep("venue")}
                  />
                </TabsContent>
                
                <TabsContent value="review">
                  <ReviewBooking 
                    bookingData={bookingData} 
                    onSubmit={handleReviewSubmit}
                    onBack={() => setCurrentStep("services")}
                  />
                </TabsContent>
                
                <TabsContent value="payment">
                  <Payment 
                    bookingData={bookingData}
                    onBack={() => setCurrentStep("review")}
                  />
                </TabsContent>
              </CardContent>
            </Card>
          </Tabs>
        </div>
      </div>
    </MainLayout>
  );
};

export default BookEventPage;
