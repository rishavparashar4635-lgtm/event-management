import React from "react";

const ServicesPage = () => {
  const [services, setServices] = React.useState([]);
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    fetch('/api/services')
      .then((res) => res.json())
      .then((data) => {
        const normalized = (data || []).map((s: any) => ({
          ...s,
          id: s._id || s.id,
          category: s.category || s.type || 'other'
        }));
        setServices(normalized);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  // Group services by category
  const servicesByCategory = serviceCategories.reduce((acc: any, cat) => {
    acc[cat.id] = services.filter((s: any) => (s.category || s.type) === cat.id);
    return acc;
  }, {} as any);

  return (
    <MainLayout>
      <div className="container mx-auto py-8 px-4">
        <h1 className="text-3xl font-bold text-center mb-8 text-eventPurple-800">Explore Services</h1>
        {loading ? (
          <div className="text-center py-10">Loading services...</div>
        ) : (
          <Tabs defaultValue="catering" className="w-full">
            <TabsList className="flex flex-wrap justify-center mb-8 gap-2">
              {serviceCategories.map((category) => (
                <TabsTrigger 
                  key={category.id} 
                  value={category.id}
                  className="px-4 py-2"
                >
                  {category.name}
                </TabsTrigger>
              ))}
            </TabsList>
            {serviceCategories.map((category) => (
              <TabsContent key={category.id} value={category.id} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {servicesByCategory[category.id]?.length ? (
                    servicesByCategory[category.id].map((service) => (
                      <Card key={service._id}>
                        <CardHeader>
                          <CardTitle>{service.name}</CardTitle>
                          <CardDescription className="flex items-center">
                            <MapPinIcon className="h-4 w-4 mr-1" />
                            {service.location}
                          </CardDescription>
                        </CardHeader>
                        <CardContent>
                          <img
                            src={service.images?.[0] || "/placeholder.svg"}
                            alt={service.name}
                            className="w-full h-48 object-cover rounded-md mb-4"
                          />
                          <div className="flex justify-between mb-4">
                            <div className="flex items-center">
                              <StarIcon className="h-4 w-4 text-yellow-400 mr-1" />
                              <span>{service.rating ? service.rating + "/5" : ""}</span>
                            </div>
                            <div className="font-bold">
                              {category.id === "catering" ? 
                                `₹${service.price}/person` : 
                                `₹${service.price?.toLocaleString?.('en-IN') ?? ''}`
                              }
                            </div>
                          </div>
                          <p className="text-sm text-gray-600 mb-4">{service.description}</p>
                          <div className="flex flex-wrap gap-2">
                            {(service.tags || []).map((tag, index) => (
                              <Badge key={index} variant="outline" className="bg-eventPurple-50 text-eventPurple-700 border-eventPurple-200">
                                {tag}
                              </Badge>
                            ))}
                          </div>
                        </CardContent>
                        <CardFooter>
                          <Button className="w-full bg-eventPurple-400 hover:bg-eventPurple-500">
                            View Details
                          </Button>
                        </CardFooter>
                      </Card>
                    ))
                  ) : (
                    <div className="col-span-full text-center text-gray-400">No services found in this category.</div>
                  )}
                </div>
              </TabsContent>
            ))}
          </Tabs>
        )}
      </div>
    </MainLayout>
  );
};

export default ServicesPage;
import MainLayout from "@/components/layout/MainLayout";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { MapPinIcon, StarIcon } from "lucide-react";
import { useEffect, useState } from "react";

const serviceCategories = [
  { id: "catering", name: "Catering" },
  { id: "photography", name: "Photography" },
  { id: "decoration", name: "Decoration" },
  { id: "music", name: "Music & DJ" },
  { id: "makeup", name: "Makeup" }
];
