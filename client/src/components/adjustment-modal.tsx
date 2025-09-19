import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { FaTimes } from "react-icons/fa";

interface AdjustmentModalProps {
  isOpen: boolean;
  onClose: () => void;
  onApply: (adjustmentRequest: string) => void;
  isLoading: boolean;
}

export default function AdjustmentModal({ isOpen, onClose, onApply, isLoading }: AdjustmentModalProps) {
  const [adjustmentRequest, setAdjustmentRequest] = useState("");

  const handleApply = () => {
    if (adjustmentRequest.trim()) {
      onApply(adjustmentRequest.trim());
      setAdjustmentRequest("");
    }
  };

  const handleClose = () => {
    setAdjustmentRequest("");
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="w-full max-w-md">
        <DialogHeader>
          <div className="flex items-center justify-between">
            <DialogTitle className="text-xl font-bold">Adjust Your Itinerary</DialogTitle>
            <Button
              variant="ghost"
              size="sm"
              onClick={handleClose}
              className="text-muted-foreground hover:text-foreground"
              data-testid="button-close-adjustment"
            >
              <FaTimes />
            </Button>
          </div>
        </DialogHeader>
        
        <div className="space-y-4">
          <div>
            <Label htmlFor="adjustment-request" className="text-sm font-medium">
              What would you like to adjust?
            </Label>
            <Textarea
              id="adjustment-request"
              placeholder="e.g., Find indoor activities due to rain, add more family-friendly options, include local food experiences..."
              value={adjustmentRequest}
              onChange={(e) => setAdjustmentRequest(e.target.value)}
              className="mt-2 h-24 resize-none"
              data-testid="textarea-adjustment-request"
            />
          </div>
          
          <div className="flex space-x-3">
            <Button
              onClick={handleApply}
              disabled={!adjustmentRequest.trim() || isLoading}
              className="flex-1"
              data-testid="button-apply-adjustments"
            >
              {isLoading ? (
                <div className="flex items-center space-x-2">
                  <div className="animate-spin w-4 h-4 border-2 border-primary-foreground border-t-transparent rounded-full" />
                  <span>Applying...</span>
                </div>
              ) : (
                "Apply Changes"
              )}
            </Button>
            <Button
              variant="outline"
              onClick={handleClose}
              disabled={isLoading}
              data-testid="button-cancel-adjustment"
            >
              Cancel
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
