
import { useState, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Camera, UploadIcon, X } from "lucide-react";
import { cn } from "@/lib/utils";

interface ImageUploadFieldProps {
  currentImage?: string;
  onImageChange: (image: File | null) => void;
  className?: string;
}

const ImageUploadField = ({ currentImage, onImageChange, className }: ImageUploadFieldProps) => {
  const [preview, setPreview] = useState<string | null>(currentImage || null);
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file type
    if (!file.type.includes('image/')) {
      alert('Please select an image file (JPEG, PNG, etc.)');
      return;
    }

    // Validate file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      alert('Image size should be less than 5MB');
      return;
    }

    // Simulate upload process
    setIsUploading(true);
    
    // Create a preview
    const reader = new FileReader();
    reader.onloadend = () => {
      setPreview(reader.result as string);
      setIsUploading(false);
      onImageChange(file);
    };
    reader.readAsDataURL(file);
  };

  const handleRemoveImage = () => {
    setPreview(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
    onImageChange(null);
  };

  const handleButtonClick = () => {
    fileInputRef.current?.click();
  };

  return (
    <div className={cn("w-full", className)}>
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileChange}
        accept="image/*"
        className="hidden"
      />
      
      {preview ? (
        <div className="relative group">
          <img 
            src={preview} 
            alt="Preview" 
            className="w-full h-48 object-cover rounded-md"
          />
          <button
            type="button"
            onClick={handleRemoveImage}
            className="absolute top-2 right-2 bg-black/60 p-1 rounded-full text-white opacity-0 group-hover:opacity-100 transition-opacity"
          >
            <X size={16} />
          </button>
        </div>
      ) : (
        <div 
          className="border-2 border-dashed border-gray-300 rounded-md p-6 flex flex-col items-center justify-center h-48 bg-gray-50 cursor-pointer hover:border-eventPurple-400 transition-colors"
          onClick={handleButtonClick}
        >
          <Camera className="h-8 w-8 text-gray-400 mb-2" />
          <p className="text-sm text-gray-500">Click to upload image</p>
          <p className="text-xs text-gray-400 mt-1">JPEG, PNG, GIF (max 5MB)</p>
        </div>
      )}
      
      {isUploading && (
        <div className="mt-2 flex items-center justify-center">
          <div className="animate-spin rounded-full h-4 w-4 border-2 border-t-eventPurple-500 border-gray-200"></div>
          <span className="ml-2 text-sm text-gray-500">Uploading...</span>
        </div>
      )}
      
      {!preview && !isUploading && (
        <Button 
          type="button" 
          variant="outline" 
          onClick={handleButtonClick}
          className="mt-2 w-full"
        >
          <UploadIcon className="mr-2 h-4 w-4" /> Select Image
        </Button>
      )}
    </div>
  );
};

export default ImageUploadField;
