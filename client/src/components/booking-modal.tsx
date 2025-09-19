import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { FaTimes, FaLock, FaShieldAlt } from "react-icons/fa";

const bookingSchema = z.object({
  cardNumber: z.string().min(1, "Card number is required"),
  expiry: z.string().min(1, "Expiry date is required"),
  cvv: z.string().min(3, "CVV must be at least 3 digits"),
});

type BookingForm = z.infer<typeof bookingSchema>;

interface BookingModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (paymentDetails: any) => void;
  itinerary: any;
  isLoading: boolean;
}

export default function BookingModal({ isOpen, onClose, onConfirm, itinerary, isLoading }: BookingModalProps) {
  const form = useForm<BookingForm>({
    resolver: zodResolver(bookingSchema),
    defaultValues: {
      cardNumber: "",
      expiry: "",
      cvv: "",
    },
  });

  const handleConfirm = (data: BookingForm) => {
    const paymentDetails = {
      cardNumber: data.cardNumber,
      total: itinerary?.totalCost || "€0",
      currency: "EUR",
    };
    onConfirm(paymentDetails);
  };

  const handleClose = () => {
    form.reset();
    onClose();
  };

  if (!itinerary) return null;

  const activityCount = itinerary.days?.reduce((total: number, day: any) => total + day.activities.length, 0) || 0;

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="w-full max-w-lg">
        <DialogHeader>
          <div className="flex items-center justify-between">
            <DialogTitle className="text-xl font-bold">Complete Your Booking</DialogTitle>
            <Button
              variant="ghost"
              size="sm"
              onClick={handleClose}
              className="text-muted-foreground hover:text-foreground"
              data-testid="button-close-booking"
            >
              <FaTimes />
            </Button>
          </div>
        </DialogHeader>
        
        {/* Booking Summary */}
        <Card className="bg-muted">
          <CardContent className="p-4">
            <h4 className="font-semibold mb-3">Booking Summary</h4>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Destination:</span>
                <span data-testid="text-booking-destination">{itinerary.destination || "Unknown"}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Duration:</span>
                <span data-testid="text-booking-duration">{itinerary.duration || 0} days</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Activities:</span>
                <span data-testid="text-booking-activities">{activityCount} activities</span>
              </div>
              <div className="border-t border-border pt-2 mt-3">
                <div className="flex justify-between font-semibold">
                  <span>Total Cost:</span>
                  <span className="text-primary" data-testid="text-booking-total">{itinerary.totalCost}</span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Payment Form */}
        <Form {...form}>
          <form onSubmit={form.handleSubmit(handleConfirm)} className="space-y-4">
            <FormField
              control={form.control}
              name="cardNumber"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Card Number</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="1234 5678 9012 3456"
                      {...field}
                      data-testid="input-card-number"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            
            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="expiry"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Expiry</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="MM/YY"
                        {...field}
                        data-testid="input-expiry"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="cvv"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>CVV</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="123"
                        {...field}
                        data-testid="input-cvv"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <Button
              type="submit"
              className="w-full py-3 font-semibold bg-accent text-accent-foreground hover:bg-accent/90"
              disabled={isLoading}
              data-testid="button-confirm-booking"
            >
              {isLoading ? (
                <div className="flex items-center space-x-2">
                  <div className="animate-spin w-4 h-4 border-2 border-accent-foreground border-t-transparent rounded-full" />
                  <span>Processing...</span>
                </div>
              ) : (
                <div className="flex items-center space-x-2">
                  <FaLock />
                  <span>Confirm & Pay {itinerary.totalCost}</span>
                </div>
              )}
            </Button>
          </form>
        </Form>

        <p className="text-xs text-muted-foreground text-center flex items-center justify-center">
          <FaShieldAlt className="mr-1" />
          This is a mock booking for demonstration purposes
        </p>
      </DialogContent>
    </Dialog>
  );
}
