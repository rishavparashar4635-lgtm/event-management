
import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { MapPin, Search, Users, Calendar } from "lucide-react";
import { Venue } from "@/types";
import { format } from "date-fns";



interface VenueSelectionProps {
  eventDetails: any;
  onSelect: (venue: Venue) => void;
  onBack: () => void;
}

const VenueSelection: React.FC<VenueSelectionProps> = ({
  eventDetails,
  onSelect,
  onBack,
}) => {
  const [venues, setVenues] = useState<Venue[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [filterSummary, setFilterSummary] = useState("");

  useEffect(() => {
    // Fetch venues from backend API
    const fetchVenues = async () => {
      setLoading(true);
      try {
        const res = await fetch('/api/venues');
        const data = await res.json();
        // Format the date to match the availableDates format (YYYY-MM-DD)
        const formattedDate = format(new Date(eventDetails.date), "yyyy-MM-dd");
        const eventLocation = eventDetails.location.split(',')[0].trim();
        setFilterSummary(`Showing venues in ${eventLocation} available on ${format(new Date(eventDetails.date), "PPP")}`);
        // Filter venues by capacity, location, and date
        const filteredVenues = data.filter((venue) => {
          const hasCapacity = venue.capacity >= eventDetails.guestCount;
          const venueCity = venue.location.split(',')[0].trim();
          const locationMatch = eventLocation ? venueCity.toLowerCase() === eventLocation.toLowerCase() : true;
          const dateAvailable = venue.availableDates && venue.availableDates.includes(formattedDate);
          return hasCapacity && locationMatch && dateAvailable;
        });
        setVenues(filteredVenues);
      } catch (err) {
        setVenues([]);
      }
      setLoading(false);
    };
    fetchVenues();
  }, [eventDetails]);

  const filteredVenues = venues.filter(
    (venue) =>
      venue.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      venue.location.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const formatPrice = (price: number) => {
    return `₹${price.toLocaleString('en-IN')}`;
  };

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-2xl font-medium">Select a Venue</h3>
        <p className="text-gray-500">
          Choose from our selection of premium venues for your{" "}
          {eventDetails.type.toLowerCase()} event
        </p>
      </div>

      {filterSummary && (
        <div className="bg-eventPurple-50 p-3 rounded-lg text-eventPurple-700 text-sm">
          <div className="flex items-center">
            <Calendar className="mr-2 h-4 w-4" />
            {filterSummary}
          </div>
        </div>
      )}

      <div className="flex items-center space-x-2">
        <div className="relative flex-grow">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
          <Input
            placeholder="Search venues by name or location"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
          />
        </div>
      </div>

      {loading ? (
        <div className="py-10 text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-eventPurple-400 mx-auto"></div>
          <p className="mt-4 text-gray-500">Finding venues in {eventDetails.location} available on {format(new Date(eventDetails.date), "PPP")}...</p>
        </div>
      ) : filteredVenues.length > 0 ? (
        <div className="grid grid-cols-1 gap-6">
          {filteredVenues.map((venue) => (
            <Card
              key={venue.id}
              className="overflow-hidden hover:shadow-md transition-shadow"
            >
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
                      <span>
                        {venue.availableDates.length} available dates
                      </span>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-2 mt-2 mb-4">
                    {venue.amenities.map((amenity) => (
                      <Badge
                        key={amenity}
                        variant="secondary"
                        className="bg-eventPurple-100 text-eventPurple-700"
                      >
                        {amenity}
                      </Badge>
                    ))}
                  </div>
                  <Button
                    className="bg-eventPurple-400 hover:bg-eventPurple-500"
                    onClick={() => onSelect(venue)}
                  >
                    Select Venue
                  </Button>
                </CardContent>
              </div>
            </Card>
          ))}
        </div>
      ) : (
        <div className="py-10 text-center">
          <p className="text-gray-500">
            No venues available in the selected location on the chosen date. Try adjusting your event details.
          </p>
        </div>
      )}

      <div className="flex justify-between">
        <Button variant="outline" onClick={onBack}>
          Back to Event Details
        </Button>
        <Button
          variant="outline"
          onClick={() => onSelect({} as any)}
        >
          Skip Venue
        </Button>
      </div>
    </div>
  );
};

export default VenueSelection;
