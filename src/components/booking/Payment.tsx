import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { CheckCircle, Download, FileText, AlertCircle } from "lucide-react";
import { format } from "date-fns";
import { useUser } from "@/contexts/UserContext";
import { Event } from "@/types";

interface PaymentProps {
  bookingData: any;
  onBack: () => void;
}

const Payment: React.FC<PaymentProps> = ({ bookingData, onBack }) => {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [invoiceData, setInvoiceData] = useState<any>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const navigate = useNavigate();
  const { currentUser, addBooking } = useUser();

  // Calculate total cost - updated for Indian Rupees
  const venueCost = bookingData.selectedVenue && Object.keys(bookingData.selectedVenue).length > 0 ? (bookingData.selectedVenue.price || 0) : 0;
  const serviceCost = bookingData.selectedServices.reduce((total: number, service: any) => {
    if (service.type === "catering") {
      return total + service.price * bookingData.eventDetails.guestCount;
    }
    return total + service.price;
  }, 0);
  const totalCost = venueCost + serviceCost;

  // Format price in Indian Rupees
  const formatPrice = (price: number) => {
    return `₹${price.toLocaleString('en-IN')}`;
  };

  const generateInvoiceNumber = () => {
    const prefix = "EVTSPH";
    const timestamp = Date.now().toString().slice(-8);
    const random = Math.floor(Math.random() * 1000).toString().padStart(3, '0');
    return `${prefix}-${timestamp}-${random}`;
  };

  const loadRazorpayScript = () => {
    return new Promise((resolve, reject) => {
      const script = document.createElement("script");
      script.src = "https://checkout.razorpay.com/v1/checkout.js";
      script.async = true;
      script.onload = () => resolve(true);
      script.onerror = () => reject(new Error("Failed to load Razorpay SDK"));
      document.body.appendChild(script);
    });
  };

  const handleRazorpayPayment = async () => {
    setIsSubmitting(true);
    setErrorMessage(null);

    try {
      // Load Razorpay SDK
      await loadRazorpayScript();

      // Simulate order creation (in a real app, this would be a backend API call)
      const orderResponse = {
        id: `order_${Date.now()}`, // Dummy order ID for prototype
        amount: totalCost * 100, // Razorpay expects amount in paise
        currency: "INR",
      };

      const options = {
        key: "rzp_test_xxxxxxxxxxxxx", // placeholder test key; payment stays simulated
        amount: orderResponse.amount,
        currency: orderResponse.currency,
        name: "EventSphere",
        description: `Payment for ${bookingData.eventDetails.name}`,
        order_id: orderResponse.id,
        handler: async (response: any) => {
          try {
            // Simulate successful payment handling
            const invoice = {
              invoiceNumber: generateInvoiceNumber(),
              date: format(new Date(), "PP"),
              customer: {
                name: currentUser?.name || "Guest User",
                cardNumber: "**** **** **** 1234", // Dummy card number
              },
              event: bookingData.eventDetails,
              venue: bookingData.selectedVenue,
              services: bookingData.selectedServices,
              costs: {
                venue: venueCost,
                services: serviceCost,
                total: totalCost,
              },
            };

            // Create a new booking event
            const newBooking: Event = {
              id: `booking-${Date.now()}`,
              name: bookingData.eventDetails.name,
              type: bookingData.eventDetails.type,
              date: format(new Date(bookingData.eventDetails.date), "yyyy-MM-dd"),
              time: bookingData.eventDetails.time,
              location: bookingData.eventDetails.location,
              guestCount: bookingData.eventDetails.guestCount,
              customerId: currentUser?.id || "guest",
              venueId: bookingData.selectedVenue.id,
              venueName: bookingData.selectedVenue.name,
              serviceIds: bookingData.selectedServices.map((service: any) => service.id),
              services: bookingData.selectedServices.map((service: any) => service.name),
              status: "confirmed",
              totalPrice: totalCost,
              feedback: "",
              rating: 0,
            };

            // Add booking to user context
            addBooking(newBooking);

            setInvoiceData(invoice);
            setIsSuccess(true);
            toast.success("Payment successful! Your event has been booked.");
          } catch (error) {
            setErrorMessage("Failed to process payment. Please try again.");
            toast.error("Payment processing failed.");
          }
        },
        prefill: {
          name: currentUser?.name || "Guest User",
          email: currentUser?.email || "guest@eventsphere.com",
          contact: currentUser?.contact || "9876543210",
        },
        theme: {
          color: "#6B48FF", // EventPurple color
        },
        modal: {
          ondismiss: () => {
            setIsSubmitting(false);
            setErrorMessage("Payment was cancelled.");
            toast.info("Payment process was cancelled.");
          },
        },
      };

      const razorpay = new (window as any).Razorpay(options);
      razorpay.on("payment.failed", (response: any) => {
        setErrorMessage(`Payment failed: ${response.error.description || "Unknown error"}`);
        toast.error("Payment failed. Please try again.");
        setIsSubmitting(false);
      });
      razorpay.open();
    } catch (error: any) {
      setErrorMessage("Failed to initiate payment. Please check your network and try again.");
      toast.error(error.message || "Failed to initiate payment.");
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-2xl font-medium">Payment</h3>
        <p className="text-gray-500">
          Complete your booking by making a secure payment with Razorpay
        </p>
      </div>

      {isSuccess ? (
        <div>
          <div className="bg-green-50 border border-green-100 rounded-lg p-8 text-center">
            <div className="flex justify-center mb-4">
              <CheckCircle className="h-16 w-16 text-green-500" />
            </div>
            <h3 className="text-2xl font-medium text-green-800 mb-2">
              Payment Successful!
            </h3>
            <p className="text-green-700 mb-6">
              Your event has been booked successfully. You will receive a
              confirmation email shortly.
            </p>
            <Button
              className="bg-green-600 hover:bg-green-700 mr-4"
              onClick={() => navigate("/")}
            >
              Return to Home
            </Button>
          </div>

          {/* Invoice/Bill Section */}
          {invoiceData && (
            <div className="mt-8 border rounded-lg p-6 bg-white">
              <div className="flex justify-between items-start mb-6">
                <div className="flex items-center">
                  <FileText className="h-6 w-6 mr-2 text-eventPurple-600" />
                  <h3 className="text-xl font-medium">Invoice</h3>
                </div>
                <Button variant="outline" className="flex items-center" onClick={() => window.print()}>
                  <Download className="h-4 w-4 mr-2" />
                  Download Invoice
                </Button>
              </div>

              <div className="border-b pb-4 mb-4">
                <div className="flex justify-between">
                  <div>
                    <p className="font-semibold">Invoice #: {invoiceData.invoiceNumber}</p>
                    <p className="text-gray-600">Date: {invoiceData.date}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-xl text-eventPurple-600">EventSphere</p>
                    <p className="text-gray-600">events@eventsphere.com</p>
                    <p className="text-gray-600">+91 9876543210</p>
                  </div>
                </div>
              </div>

              <div className="border-b pb-4 mb-4">
                <h4 className="font-semibold mb-2">Customer Information</h4>
                <p>Name: {invoiceData.customer.name}</p>
                <p>Payment Method: Credit Card (**** **** **** {invoiceData.customer.cardNumber.slice(-4)})</p>
                <p>Event Date: {format(new Date(invoiceData.event.date), "PP")}</p>
                <p>Event Location: {invoiceData.event.location}</p>
              </div>

              <div className="border-b pb-4 mb-4">
                <h4 className="font-semibold mb-2">Event Details</h4>
                <table className="w-full">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left py-2">Item</th>
                      <th className="text-left py-2">Description</th>
                      <th className="text-right py-2">Amount</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr className="border-b">
                      <td className="py-2">Venue</td>
                      <td className="py-2">{invoiceData.venue.name} - {invoiceData.venue.location}</td>
                      <td className="text-right py-2">{formatPrice(invoiceData.costs.venue)}</td>
                    </tr>
                    {invoiceData.services.map((service: any, index: number) => (
                      <tr key={index} className="border-b">
                        <td className="py-2">Service: {service.type}</td>
                        <td className="py-2">{service.name}</td>
                        <td className="text-right py-2">
                          {service.type === "catering"
                            ? `${formatPrice(service.price)} × ${invoiceData.event.guestCount} = ${formatPrice(service.price * invoiceData.event.guestCount)}`
                            : formatPrice(service.price)
                          }
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="flex justify-end">
                <table className="w-64">
                  <tbody>
                    <tr>
                      <td className="py-1">Subtotal:</td>
                      <td className="text-right py-1">{formatPrice(invoiceData.costs.venue + invoiceData.costs.services)}</td>
                    </tr>
                    <tr>
                      <td className="py-1">Tax (18% GST):</td>
                      <td className="text-right py-1">{formatPrice((invoiceData.costs.venue + invoiceData.costs.services) * 0.18)}</td>
                    </tr>
                    <tr className="border-t">
                      <td className="py-1 font-bold">Total:</td>
                      <td className="text-right py-1 font-bold">{formatPrice(invoiceData.costs.total * 1.18)}</td>
                    </tr>
                  </tbody>
                </table>
              </div>

              <div className="text-center mt-8 pt-4 border-t text-gray-600 text-sm">
                <p>Thank you for choosing EventSphere for your special occasion!</p>
                <p>For any questions regarding this invoice, please contact us at support@eventsphere.com</p>
              </div>
            </div>
          )}
        </div>
      ) : (
        <>
          <div className="bg-eventPurple-50 p-4 rounded-lg mb-6">
            <div className="flex justify-between items-center">
              <span className="font-medium">Total Amount:</span>
              <span className="text-xl font-bold text-eventPurple-600">
                {formatPrice(totalCost)}
              </span>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-sm border p-6">
            {errorMessage && (
              <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-lg flex items-center text-red-700">
                <AlertCircle className="h-5 w-5 mr-2" />
                <span>{errorMessage}</span>
              </div>
            )}
            <div className="space-y-4">
              <p className="text-gray-600">
                You will be redirected to Razorpay to complete your payment securely.
              </p>
              <p className="text-sm text-gray-500">
                This is a test payment using Razorpay's test mode. No real money will be deducted.
              </p>
            </div>

            <div className="flex justify-between pt-6">
              <Button variant="outline" onClick={onBack} type="button">
                Back to Review
              </Button>
              <Button
                type="button"
                className="bg-eventPurple-400 hover:bg-eventPurple-500"
                disabled={isSubmitting}
                onClick={handleRazorpayPayment}
              >
                {isSubmitting ? (
                  <div className="flex items-center">
                    <div className="animate-spin mr-2 h-4 w-4 border-2 border-white border-t-transparent rounded-full"></div>
                    Processing Payment...
                  </div>
                ) : (
                  "Pay with Razorpay"
                )}
              </Button>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default Payment;