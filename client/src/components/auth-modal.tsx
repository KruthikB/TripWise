import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { signInWithGoogle } from "@/lib/firebase";
import { FaGoogle, FaPlane } from "react-icons/fa";

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function AuthModal({ isOpen, onClose }: AuthModalProps) {
  const handleGoogleSignIn = async () => {
    try {
      await signInWithGoogle();
    } catch (error) {
      console.error("Error signing in:", error);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="w-full max-w-md">
        <DialogHeader>
          <div className="text-center mb-6">
            <FaPlane className="text-primary text-4xl mb-4 mx-auto" />
            <DialogTitle className="text-2xl font-bold">Welcome to EaseMyTrip</DialogTitle>
            <DialogDescription className="mt-2">
              Sign in to start planning your perfect trip
            </DialogDescription>
          </div>
        </DialogHeader>
        
        <div className="space-y-4">
          <Button
            onClick={handleGoogleSignIn}
            variant="outline"
            className="w-full flex items-center justify-center space-x-3 py-3"
            data-testid="button-google-signin"
          >
            <FaGoogle className="text-red-500" />
            <span className="font-medium">Sign in with Google</span>
          </Button>
          
          <div className="text-center">
            <Button
              variant="ghost"
              onClick={onClose}
              className="text-muted-foreground hover:text-foreground"
              data-testid="button-continue-guest"
            >
              Continue as Guest
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
