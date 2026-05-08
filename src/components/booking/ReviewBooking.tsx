
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { format } from "date-fns";
import { MapPin, Users, Calendar, Clock, FileText, Utensils, Camera, Music } from "lucide-react";

interface ReviewBookingProps {
  bookingData: any;
  onSubmit: () => void;
  onBack: () => void;
}

const ReviewBooking: React.FC<ReviewBookingProps> = ({
  bookingData,
  onSubmit,
  onBack,
}) => {
  const { eventDetails, selectedVenue, selectedServices } = bookingData;
  const hasVenue = !!selectedVenue && Object.keys(selectedVenue).length > 0;

  // Calculate total cost
  const venueCost = selectedVenue?.price || 0;
  
  // For catering services, multiply by guest count
  const serviceCost = selectedServices.reduce((total: number, service: any) => {
    if (service.type === "catering") {
      return total + service.price * eventDetails.guestCount;
    }
    return total + service.price;
  }, 0);
  
  const totalCost = venueCost + serviceCost;
  const advancePayment = totalCost * 0.5; // 50% advance payment
  
  // Format price in Indian Rupees
  const formatPrice = (price: number) => {
    return `₹${price.toLocaleString('en-IN')}`;
  };

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-2xl font-medium">Review Your Booking</h3>
        <p className="text-gray-500">
          Please review the details of your event before proceeding to payment
        </p>
      </div>

      <Card>
        <CardContent className="p-6">
          <h4 className="text-lg font-semibold mb-3">Event Details</h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <div className="flex items-center">
                <span className="font-medium w-32">Event Name:</span>
                <span>{eventDetails.name}</span>
              </div>
              <div className="flex items-center">
                <span className="font-medium w-32">Event Type:</span>
                <span>{eventDetails.type}</span>
              </div>
              <div className="flex items-center">
                <span className="font-medium w-32">Location:</span>
                <span>{eventDetails.location}</span>
              </div>
              <div className="flex items-center">
                <span className="font-medium w-32">Guest Count:</span>
                <span>{eventDetails.guestCount} people</span>
              </div>
            </div>
            <div className="space-y-2">
              <div className="flex items-center">
                <span className="font-medium w-32">Date:</span>
                <span>
                  {eventDetails.date
                    ? format(new Date(eventDetails.date), "PPP")
                    : "N/A"}
                </span>
              </div>
              <div className="flex items-center">
                <span className="font-medium w-32">Time:</span>
                <span>{eventDetails.time}</span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-6">
          <h4 className="text-lg font-semibold mb-3">Selected Venue</h4>
          {hasVenue ? (
            <div className="flex items-start">
              <div className="h-24 w-36 overflow-hidden rounded-md mr-4">
                {selectedVenue?.images?.[0] && (
                  <img
                    src={selectedVenue.images[0]}
                    alt={selectedVenue.name}
                    className="h-full w-full object-cover"
                  />
                )}
              </div>
              <div className="flex-1">
                <h5 className="font-medium text-lg">{selectedVenue?.name}</h5>
                <div className="flex items-center text-gray-500 mt-1">
                  <MapPin size={14} className="mr-1" />
                  <span>{selectedVenue?.location}</span>
                </div>
                <div className="flex items-center text-gray-500 mt-1">
                  <Users size={14} className="mr-1" />
                  <span>Capacity: up to {selectedVenue?.capacity} guests</span>
                </div>
                <div className="mt-2 font-semibold">
                  {formatPrice(selectedVenue?.price)}
                </div>
              </div>
            </div>
          ) : (
            <p className="text-gray-500">No venue selected</p>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-6">
          <h4 className="text-lg font-semibold mb-3">Selected Services</h4>
          {selectedServices.length > 0 ? (
            <div className="space-y-4">
              {selectedServices.map((service: any, index: number) => (
                <div key={service.id}>
                  {index > 0 && <Separator className="my-4" />}
                  <div className="flex items-start">
                    <div className="h-24 w-36 overflow-hidden rounded-md mr-4">
                      {service.images?.[0] ? (
                        <img
                          src={service.images[0]}
                          alt={service.name}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <div className="h-full w-full bg-gray-100 flex items-center justify-center">
                          {service.type === "catering" && (
                            <Utensils className="text-gray-400" size={24} />
                          )}
                          {service.type === "photography" && (
                            <Camera className="text-gray-400" size={24} />
                          )}
                          {service.type === "music" && (
                            <Music className="text-gray-400" size={24} />
                          )}
                        </div>
                      )}
                    </div>
                    <div className="flex-1">
                      <h5 className="font-medium">{service.name}</h5>
                      <p className="text-sm text-gray-500">
                        {service.description}
                      </p>
                      <div className="mt-2">
                        {service.type === "catering" ? (
                          <div className="font-semibold">
                            {formatPrice(service.price)} per person × {eventDetails.guestCount}{" "}
                            guests = {formatPrice(service.price * eventDetails.guestCount)}
                          </div>
                        ) : (
                          <div className="font-semibold">
                            {formatPrice(service.price)}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-gray-500">No services selected</p>
          )}
        </CardContent>
      </Card>

      <Card className="bg-eventPurple-50">
        <CardContent className="p-6">
          <h4 className="text-lg font-semibold mb-3">Cost Summary</h4>
          <div className="space-y-2">
            <div className="flex justify-between">
              <span>Venue:</span>
              <span>{formatPrice(venueCost)}</span>
            </div>
            <div className="flex justify-between">
              <span>Services:</span>
              <span>{formatPrice(serviceCost)}</span>
            </div>
            <Separator className="my-2" />
            <div className="flex justify-between">
              <span>Total Cost:</span>
              <span>{formatPrice(totalCost)}</span>
            </div>
            <div className="flex justify-between font-semibold text-eventPurple-600">
              <span>Advance Payment (50%):</span>
              <span>{formatPrice(advancePayment)}</span>
            </div>
            <div className="flex justify-between text-gray-500 text-sm">
              <span>Balance Payment (After Event):</span>
              <span>{formatPrice(advancePayment)}</span>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="flex justify-between">
        <Button variant="outline" onClick={onBack}>
          Back to Services
        </Button>
        <Button
          className="bg-eventPurple-400 hover:bg-eventPurple-500"
          onClick={onSubmit}
        >
          Proceed to Payment
        </Button>
      </div>
    </div>
  );
};

export default ReviewBooking;
