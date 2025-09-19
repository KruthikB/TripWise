import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { FaMagic, FaMapMarkerAlt, FaCalendar, FaClock, FaDollarSign, FaHeart, FaRobot } from "react-icons/fa";

const tripPlanningSchema = z.object({
  destination: z.string().min(1, "Destination is required"),
  startDate: z.string().min(1, "Start date is required"),
  duration: z.string().min(1, "Duration is required"),
  budget: z.string().min(1, "Budget is required"),
  themes: z.array(z.string()).min(1, "Please select at least one travel theme"),
});

type TripPlanningForm = z.infer<typeof tripPlanningSchema>;

interface TripPlanningFormProps {
  onSubmit: (data: TripPlanningForm) => void;
  isLoading: boolean;
}

const budgetOptions = [
  { value: "budget", label: "Budget" },
  { value: "mid-range", label: "Mid-range" },
  { value: "luxury", label: "Luxury" },
  { value: "custom", label: "Custom" },
];

const themeOptions = [
  { value: "cultural-heritage", label: "Cultural Heritage" },
  { value: "adventure", label: "Adventure" },
  { value: "nightlife", label: "Nightlife" },
  { value: "food-cuisine", label: "Food & Cuisine" },
  { value: "nature-wildlife", label: "Nature & Wildlife" },
  { value: "relaxation", label: "Relaxation" },
];

const durationOptions = [
  { value: "3", label: "3 days" },
  { value: "5", label: "5 days" },
  { value: "7", label: "7 days" },
  { value: "10", label: "10 days" },
  { value: "14", label: "14 days" },
];

export default function TripPlanningForm({ onSubmit, isLoading }: TripPlanningFormProps) {
  const [selectedBudget, setSelectedBudget] = useState<string>("");

  const form = useForm<TripPlanningForm>({
    resolver: zodResolver(tripPlanningSchema),
    defaultValues: {
      destination: "",
      startDate: "",
      duration: "",
      budget: "",
      themes: [],
    },
  });

  const handleSubmit = (data: TripPlanningForm) => {
    onSubmit(data);
  };

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="flex items-center text-2xl">
          <FaMagic className="text-primary mr-3" />
          Plan Your Trip
        </CardTitle>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-6">
            {/* Destination Input */}
            <FormField
              control={form.control}
              name="destination"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="flex items-center">
                    <FaMapMarkerAlt className="text-primary mr-2" />
                    Destination
                  </FormLabel>
                  <FormControl>
                    <Input
                      placeholder="Where would you like to go?"
                      {...field}
                      data-testid="input-destination"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Duration and Start Date */}
            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="startDate"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="flex items-center">
                      <FaCalendar className="text-primary mr-2" />
                      Start Date
                    </FormLabel>
                    <FormControl>
                      <Input
                        type="date"
                        {...field}
                        data-testid="input-start-date"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="duration"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="flex items-center">
                      <FaClock className="text-primary mr-2" />
                      Duration
                    </FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger data-testid="select-duration">
                          <SelectValue placeholder="Select duration" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {durationOptions.map((option) => (
                          <SelectItem key={option.value} value={option.value}>
                            {option.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            {/* Budget Range */}
            <FormField
              control={form.control}
              name="budget"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="flex items-center">
                    <FaDollarSign className="text-primary mr-2" />
                    Budget Range
                  </FormLabel>
                  <FormControl>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                      {budgetOptions.map((option) => (
                        <Button
                          key={option.value}
                          type="button"
                          variant={selectedBudget === option.value ? "default" : "outline"}
                          size="sm"
                          onClick={() => {
                            setSelectedBudget(option.value);
                            field.onChange(option.value);
                          }}
                          data-testid={`button-budget-${option.value}`}
                        >
                          {option.label}
                        </Button>
                      ))}
                    </div>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Travel Themes */}
            <FormField
              control={form.control}
              name="themes"
              render={() => (
                <FormItem>
                  <FormLabel className="flex items-center">
                    <FaHeart className="text-primary mr-2" />
                    Travel Themes (Select all that apply)
                  </FormLabel>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                    {themeOptions.map((theme) => (
                      <FormField
                        key={theme.value}
                        control={form.control}
                        name="themes"
                        render={({ field }) => {
                          return (
                            <FormItem
                              key={theme.value}
                              className="flex flex-row items-center space-x-2 space-y-0"
                            >
                              <FormControl>
                                <Checkbox
                                  checked={field.value?.includes(theme.value)}
                                  onCheckedChange={(checked) => {
                                    return checked
                                      ? field.onChange([...field.value, theme.value])
                                      : field.onChange(
                                          field.value?.filter(
                                            (value) => value !== theme.value
                                          )
                                        );
                                  }}
                                  data-testid={`checkbox-theme-${theme.value}`}
                                />
                              </FormControl>
                              <FormLabel className="text-sm font-normal cursor-pointer">
                                {theme.label}
                              </FormLabel>
                            </FormItem>
                          );
                        }}
                      />
                    ))}
                  </div>
                  <FormMessage />
                </FormItem>
              )}
            />

            <Button
              type="submit"
              className="w-full py-4 text-lg font-semibold"
              disabled={isLoading}
              data-testid="button-generate-itinerary"
            >
              {isLoading ? (
                <div className="flex items-center space-x-2">
                  <div className="animate-spin w-4 h-4 border-2 border-primary-foreground border-t-transparent rounded-full" />
                  <span>Generating...</span>
                </div>
              ) : (
                <div className="flex items-center space-x-2">
                  <FaRobot />
                  <span>Generate AI Itinerary</span>
                </div>
              )}
            </Button>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}
