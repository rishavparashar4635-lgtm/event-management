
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
import { Service } from "@/types";
import ImageUploadField from "../shared/ImageUploadField";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const serviceSchema = z.object({
  name: z.string().min(3, "Name must be at least 3 characters"),
  category: z.enum(["catering", "photography", "music", "decoration", "other"]),
  description: z.string().min(10, "Description must be at least 10 characters"),
  price: z.coerce.number().min(1, "Price must be greater than 0"),
  minCapacity: z.coerce.number().min(1, "Minimum capacity must be greater than 0"),
  maxCapacity: z.coerce.number().min(1, "Maximum capacity must be greater than 0"),
  location: z.string().min(3, "Location is required"),
  preferredLocations: z.string().optional(),
  availableDates: z.array(z.string()).min(1, "Select at least one available date")
});

interface AddEditServiceFormProps {
  onSubmit: (data: Partial<Service>) => void;
  onCancel: () => void;
  initialData?: Service;
  isLoading?: boolean;
}

export function AddEditServiceForm({
  onSubmit,
  onCancel,
  initialData,
  isLoading = false,
}: AddEditServiceFormProps) {
  const [selectedImage, setSelectedImage] = useState<File | null>(null);

  const form = useForm<z.infer<typeof serviceSchema>>({
    resolver: zodResolver(serviceSchema),
    defaultValues: initialData ? {
      name: initialData.name,
      category: initialData.category,
      description: initialData.description,
      location: initialData.location,
      price: initialData.price,
      minCapacity: initialData.minCapacity,
      maxCapacity: initialData.maxCapacity,
      preferredLocations: initialData.preferredLocations.join(", ") ?? "",
      availableDates: initialData.availableDates ?? []
    } : {
      name: "",
      category: "catering",
      description: "",
      price: 0,
      minCapacity: 1,
      maxCapacity: 100,
      location: "",
      preferredLocations: "",
      availableDates: []
    },
  });

  const handleImageChange = (file: File | null) => {
    setSelectedImage(file);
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

  const handleSubmit = async (values: z.infer<typeof serviceSchema>) => {
    // Convert preferred locations string to array
    const locationsArray = values.preferredLocations 
      ? values.preferredLocations.split(",").map(item => item.trim()).filter(Boolean)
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

    const serviceData: Partial<Service> = {
      ...values,
      preferredLocations: locationsArray,
      images: imageUrls,
      availableDates: values.availableDates
    };
    
    onSubmit(serviceData);
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-6">
  <div className="space-y-4 max-h-[70vh] overflow-y-auto pr-2">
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
          <FormField
            control={form.control}
            name="name"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Service Name</FormLabel>
                <FormControl>
                  <Input placeholder="Royal Catering Services" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          
          <FormField
            control={form.control}
            name="category"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Service Type</FormLabel>
                <Select onValueChange={field.onChange} defaultValue={field.value}>
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Select service type" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    <SelectItem value="catering">Catering</SelectItem>
                    <SelectItem value="photography">Photography</SelectItem>
                    <SelectItem value="music">Music</SelectItem>
                    <SelectItem value="decoration">Decoration</SelectItem>
                    <SelectItem value="other">Other</SelectItem>
                  </SelectContent>
                </Select>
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
                    placeholder="Exquisite food and beverage service for all occasions..."
                    className="min-h-24"
                    {...field} 
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          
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
                    placeholder="1200"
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
              name="minCapacity"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Minimum Capacity</FormLabel>
                  <FormControl>
                    <Input type="number" min={1} {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            
            <FormField
              control={form.control}
              name="maxCapacity"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Maximum Capacity</FormLabel>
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
            name="location"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Primary Location</FormLabel>
                <FormControl>
                  <Input placeholder="Delhi, India" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          
          <FormField
            control={form.control}
            name="preferredLocations"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Preferred Locations (comma separated)</FormLabel>
                <FormControl>
                  <Input 
                    placeholder="Delhi, Gurgaon, Noida, Faridabad"
                    {...field} 
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          
          <div>
            <FormLabel>Service Image</FormLabel>
            <ImageUploadField 
              currentImage={initialData?.images?.[0]}
              onImageChange={handleImageChange}
              className="mt-1"
            />
          </div>
        </div>

        <div className="flex justify-end space-x-2">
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
              "Update Service"
            ) : (
              "Add Service"
            )}
          </Button>
        </div>
      </form>
    </Form>
  );
}
