
import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";
import { Label } from "@/components/ui/label";
import {
  Camera,
  Utensils,
  Music2,
  Users,
  MapPin,
  Search,
  Calendar,
} from "lucide-react";
import { Service } from "@/types";
import { format } from "date-fns";



interface ServiceSelectionProps {
  eventDetails: any;
  selectedVenue: any;
  onSelect: (services: Service[]) => void;
  onBack: () => void;
}

const ServiceSelection: React.FC<ServiceSelectionProps> = ({
  eventDetails,
  selectedVenue,
  onSelect,
  onBack,
}) => {
  const [services, setServices] = useState<Service[]>([]);
  const [selectedServices, setSelectedServices] = useState<Service[]>([]);
  const [activeTab, setActiveTab] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [filterSummary, setFilterSummary] = useState("");

  useEffect(() => {
    // Fetch services from backend API
    const fetchServices = async () => {
      setLoading(true);
      try {
        const res = await fetch('/api/services');
        const data = await res.json();
        const formattedDate = format(new Date(eventDetails.date), "yyyy-MM-dd");
        const eventLocation = eventDetails.location.split(',')[0].trim();
        setFilterSummary(`Showing services available in ${eventLocation} on ${format(new Date(eventDetails.date), "PPP")}`);
        // Filter services by capacity, location, and date
        const normalized = (data || []).map((s: any) => ({
          id: s._id || s.id,
          name: s.name,
          category: s.category || s.type || 'other',
          description: s.description || '',
          providerId: s.provider || s.providerId,
          price: s.price || 0,
          minCapacity: s.minCapacity || 1,
          maxCapacity: s.maxCapacity || 999999,
          location: s.location || '',
          images: s.images || [],
          availableDates: s.availableDates || [],
          preferredLocations: s.preferredLocations || [],
        }));
        let filteredServices = normalized.filter((service: any) => {
          const hasCapacity = (service.maxCapacity ?? Infinity) >= eventDetails.guestCount;
          const locationMatch = Array.isArray(service.preferredLocations) && service.preferredLocations.length
            ? service.preferredLocations.some(
                (location: string) => location.toLowerCase() === eventLocation.toLowerCase()
              )
            : true;
          const dateAvailable = Array.isArray(service.availableDates) && service.availableDates.length
            ? service.availableDates.includes(formattedDate)
            : true;
          return hasCapacity && locationMatch && dateAvailable;
        });
        setServices(filteredServices as any);
      } catch (err) {
        setServices([]);
      }
      setLoading(false);
    };
    fetchServices();
  }, [eventDetails]);

  const handleServiceToggle = (service: Service) => {
    const isSelected = selectedServices.some((s) => s.id === service.id);
    if (isSelected) {
      setSelectedServices(selectedServices.filter((s) => s.id !== service.id));
    } else {
      setSelectedServices([...selectedServices, service]);
    }
  };

  const handleContinue = () => {
    onSelect(selectedServices);
  };

  const filteredServices = services.filter(
    (service) =>
      (activeTab === "all" || (service as any).category === activeTab) &&
      (service.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        service.description.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  // Format price in Indian Rupees
  const formatPrice = (price: number, type: string) => {
    return `₹${price.toLocaleString('en-IN')}${type === "catering" ? "/person" : "/event"}`;
  };

  const getServiceIcon = (type: string) => {
    switch (type) {
      case "catering":
        return <Utensils className="h-6 w-6" />;
      case "photography":
        return <Camera className="h-6 w-6" />;
      case "music":
        return <Music2 className="h-6 w-6" />;
      case "decoration":
        return (
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="h-6 w-6"
          >
            <path d="M7 21h10" />
            <path d="M12 21v-2" />
            <path d="M8 9v2c0 3.5 5 3.5 5 0V6c0-2 4-2 4 0v2" />
          </svg>
        );
      default:
        return <div className="h-6 w-6" />;
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-2xl font-medium">Select Services</h3>
        <p className="text-gray-500">
          Choose the services you need for your {eventDetails.type.toLowerCase()}{" "}
          event at {selectedVenue?.name}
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

      <div className="flex gap-4 flex-wrap items-center justify-between">
        <Tabs
          defaultValue="all"
          value={activeTab}
          onValueChange={setActiveTab}
          className="w-full"
        >
          <TabsList className="mb-4">
            <TabsTrigger value="all">All Services</TabsTrigger>
            <TabsTrigger value="catering">Catering</TabsTrigger>
            <TabsTrigger value="photography">Photography</TabsTrigger>
            <TabsTrigger value="music">Music & DJ</TabsTrigger>
            <TabsTrigger value="decoration">Decoration</TabsTrigger>
          </TabsList>

          <div className="relative mb-6">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
            <Input
              placeholder="Search services"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>

          <TabsContent value={activeTab}>
            {loading ? (
              <div className="py-10 text-center">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-eventPurple-400 mx-auto"></div>
                <p className="mt-4 text-gray-500">Finding services in {eventDetails.location} available on {format(new Date(eventDetails.date), "PPP")}...</p>
              </div>
            ) : filteredServices.length > 0 ? (
              <div className="grid grid-cols-1 gap-4">
                {filteredServices.map((service) => (
                  <Card
                    key={service.id}
                    className={`overflow-hidden transition-shadow hover:shadow-md ${
                      selectedServices.some((s) => s.id === service.id)
                        ? "border-2 border-eventPurple-400"
                        : ""
                    }`}
                  >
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
                            {getServiceIcon((service as any).category)}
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
                                {(service as any).category.charAt(0).toUpperCase() + (service as any).category.slice(1)}
                              </Badge>
                            </div>
                            <div className="flex items-center text-gray-500 mt-1">
                              <MapPin size={14} className="mr-1" />
                              <span>{service.location}</span>
                            </div>
                          </div>
                          <div className="text-right">
                            <div className="text-xl font-bold text-eventPurple-600">
                              {formatPrice(service.price, (service as any).category)}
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
                        <div className="flex items-center">
                          <Checkbox
                            id={`service-${service.id}`}
                            checked={selectedServices.some((s) => s.id === service.id)}
                            onCheckedChange={() => handleServiceToggle(service)}
                          />
                          <Label
                            htmlFor={`service-${service.id}`}
                            className="ml-2 font-medium cursor-pointer"
                          >
                            {selectedServices.some((s) => s.id === service.id)
                              ? "Selected"
                              : "Select this service"}
                          </Label>
                        </div>
                      </CardContent>
                    </div>
                  </Card>
                ))}
              </div>
            ) : (
              <div className="py-10 text-center">
                <p className="text-gray-500">
                  No services available for the selected date and location. Try adjusting your event details.
                </p>
              </div>
            )}
          </TabsContent>
        </Tabs>
      </div>

      {selectedServices.length > 0 && (
        <div className="bg-eventPurple-100 p-4 rounded-lg">
          <h4 className="font-medium mb-2">Selected Services ({selectedServices.length})</h4>
          <div className="flex flex-wrap gap-2">
            {selectedServices.map((service) => (
              <Badge
                key={service.id}
                variant="outline"
                className="bg-white py-1.5 px-3"
              >
                {service.name}
                <button
                  className="ml-2 text-gray-500 hover:text-eventPurple-600"
                  onClick={() => handleServiceToggle(service)}
                >
                  ✕
                </button>
              </Badge>
            ))}
          </div>
        </div>
      )}

      <div className="flex justify-between">
        <Button variant="outline" onClick={onBack}>
          Back to Venue Selection
        </Button>
        <div className="space-x-2">
          <Button
            variant="outline"
            onClick={() => onSelect([])}
          >
            Skip Services
          </Button>
          <Button
            className="bg-eventPurple-400 hover:bg-eventPurple-500"
            onClick={handleContinue}
            disabled={selectedServices.length === 0}
          >
            Continue to Review
          </Button>
        </div>
      </div>
    </div>
  );
};

export default ServiceSelection;
