import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Venue } from "@/types";
import { toast } from "sonner";
import ImageUploadField from "../shared/ImageUploadField";

const venueSchema = z.object({
  name: z.string().min(3, "Name must be at least 3 characters"),
  description: z.string().min(10, "Description must be at least 10 characters"),
  location: z.string().min(3, "Location is required"),
  price: z.coerce.number().min(1, "Price must be greater than 0"),
  capacity: z.coerce.number().min(1, "Capacity must be greater than 0"),
  amenities: z.string().optional(),
  availableDates: z.array(z.string()).min(1, "Select at least one available date")
});

interface AddEditVenueFormProps {
  onSubmit: (data: Partial<Venue>) => void;
  onCancel: () => void;
  initialData?: Venue;
  isLoading?: boolean;
}

export function AddEditVenueForm({
  onSubmit,
  onCancel,
  initialData,
  isLoading = false,
}: AddEditVenueFormProps) {
  const [selectedImage, setSelectedImage] = useState<File | null>(null);

  const form = useForm<z.infer<typeof venueSchema>>({
    resolver: zodResolver(venueSchema),
    defaultValues: initialData ? {
  name: initialData.name,
  description: initialData.description,
  location: initialData.location,
  price: initialData.price,
  capacity: initialData.capacity,
  amenities: initialData.amenities.join(", ") ?? "",
  availableDates: initialData.availableDates ?? []
    } : {
  name: "",
  description: "",
  location: "",
  price: 0,
  capacity: 0,
  amenities: "",
  availableDates: []
    },
  });

  const handleImageChange = (file: File | null) => {
    setSelectedImage(file);
  };

  const handleSubmit = async (values: z.infer<typeof venueSchema>) => {
    const amenitiesArray = values.amenities 
      ? values.amenities.split(",").map(item => item.trim()).filter(Boolean)
      : [];
    
    let imageUrls: string[] = initialData?.images || [];

    // Upload image if selected
    if (selectedImage) {
      try {
        const formData = new FormData();
        formData.append('image', selectedImage);
        const uploadRes = await fetch('/api/upload', {
          method: 'POST',
          body: formData
        });
        if (uploadRes.ok) {
          const uploadData = await uploadRes.json();
          imageUrls = [uploadData.imageUrl];
        }
      } catch (err) {
        console.error('Image upload failed:', err);
        // Continue without image if upload fails
      }
    }
    
    const venueData: Partial<Venue> = {
      ...values,
      amenities: amenitiesArray,
      images: imageUrls,
      availableDates: values.availableDates
    };
    onSubmit(venueData);
  };
  // Multi-date picker state
  const [dateInput, setDateInput] = useState("");
  const [dates, setDates] = useState<string[]>(form.getValues("availableDates") || []);

  // Sync form value with local state
  const handleAddDate = () => {
    if (dateInput && !dates.includes(dateInput)) {
      const newDates = [...dates, dateInput];
      setDates(newDates);
      form.setValue("availableDates", newDates);
      setDateInput("");
    }
  };
  const handleRemoveDate = (date: string) => {
    const newDates = dates.filter(d => d !== date);
    setDates(newDates);
    form.setValue("availableDates", newDates);
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-6 max-h-[80vh] flex flex-col">
        <div className="overflow-y-auto flex-grow">
          <div className="space-y-4">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Venue Name</FormLabel>
                  <FormControl>
                    <Input placeholder="Royal Palace" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            
            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Description</FormLabel>
                  <FormControl>
                    <Textarea 
                      placeholder="An elegant venue for weddings and corporate events"
                      className="min-h-24"
                      {...field} 
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="location"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Location</FormLabel>
                    <FormControl>
                      <Input placeholder="Delhi, India" {...field} />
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
                    <FormLabel>Capacity</FormLabel>
                    <FormControl>
                      <Input type="number" min={1} {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            
            <FormField
              control={form.control}
              name="price"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Price (₹)</FormLabel>
                  <FormControl>
                    <Input 
                      type="number" 
                      min={1} 
                      placeholder="250000"
                      {...field} 
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            
            <FormField
              control={form.control}
              name="amenities"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Amenities (comma separated)</FormLabel>
                  <FormControl>
                    <Input 
                      placeholder="Parking, WiFi, Catering, Sound System"
                      {...field} 
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            
            <FormField
              control={form.control}
              name="availableDates"
              render={() => (
                <FormItem>
                  <FormLabel>Available Dates</FormLabel>
                  <div className="flex gap-2 mb-2">
                    <Input
                      type="date"
                      value={dateInput}
                      onChange={e => setDateInput(e.target.value)}
                      className="w-40"
                    />
                    <Button type="button" onClick={handleAddDate} disabled={!dateInput}>
                      Add Date
                    </Button>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {dates.map(date => (
                      <span key={date} className="bg-eventPurple-100 text-eventPurple-700 px-2 py-1 rounded text-sm flex items-center">
                        {date}
                        <button type="button" className="ml-2 text-red-500" onClick={() => handleRemoveDate(date)}>
                          &times;
                        </button>
                      </span>
                    ))}
                  </div>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div>
              <FormLabel>Venue Image</FormLabel>
              <ImageUploadField 
                currentImage={initialData?.images?.[0]}
                onImageChange={handleImageChange}
                className="mt-1"
              />
            </div>
          </div>
        </div>

        <div className="flex justify-end space-x-2 mt-auto">
          <Button type="button" variant="outline" onClick={onCancel}>
            Cancel
          </Button>
          <Button type="submit" disabled={isLoading}>
            {isLoading ? (
              <>
                <span className="mr-2">Saving</span>
                <div className="animate-spin rounded-full h-4 w-4 border-2 border-white"></div>
              </>
            ) : initialData ? (
              "Update Venue"
            ) : (
              "Add Venue"
            )}
          </Button>
        </div>
      </form>
    </Form>
  );
}