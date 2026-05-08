import MainLayout from "@/components/layout/MainLayout";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { MapPinIcon, UserIcon } from "lucide-react";




import { useEffect, useState } from "react";

const VenuesPage = () => {
  const [venues, setVenues] = useState<any[]>([]);
  useEffect(() => {
    const fetchVenues = async () => {
      try {
        const res = await fetch('/api/venues');
        const data = await res.json();
        setVenues(data);
      } catch (err) {
        setVenues([]);
      }
    };
    fetchVenues();
  }, []);
  return (
    <MainLayout>
      <div className="container mx-auto py-8 px-4">
        <h1 className="text-3xl font-bold text-center mb-8 text-black">Explore Venues</h1>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {venues.map((venue) => {
            return (
              <Card key={venue._id || venue.id} className="overflow-hidden">
                <div className="h-48 overflow-hidden">
                  <img
                    src={venue.images?.[0] || "/placeholder.svg"}
                    alt={venue.name}
                    className="w-full h-full object-cover"
                  />
                </div>
                <CardHeader className="pb-2">
                  <CardTitle>{venue.name}</CardTitle>
                  <CardDescription className="flex items-center">
                    <MapPinIcon className="h-4 w-4 mr-1" />
                    {venue.location}
                  </CardDescription>
                </CardHeader>
                <CardContent className="pb-2">
                  <div className="flex justify-between mb-2">
                    <span className="text-lg font-bold">
                      ₹{venue.price?.toLocaleString('en-IN')}
                    </span>
                    <span className="flex items-center">
                      <UserIcon className="h-4 w-4 mr-1" />
                      Up to {venue.capacity}
                    </span>
                  </div>
                  <div className="text-gray-600 text-sm mb-2">
                    {venue.description}
                  </div>
                </CardContent>
                <CardFooter>
                  <Button className="w-full">View Details</Button>
                </CardFooter>
              </Card>
            );
          })}
        </div>
      </div>
    </MainLayout>
  );
};

export default VenuesPage;
