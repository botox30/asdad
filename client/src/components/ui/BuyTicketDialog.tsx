import * as Dialog from "@radix-ui/react-dialog";
import { motion, AnimatePresence } from "framer-motion";
import { X, CreditCard, ShieldCheck } from "lucide-react";
import { type Ticket } from "@shared/schema";
import { useBuyTicket } from "@/hooks/use-tickets";
import { useToast } from "@/hooks/use-toast";
import { format } from "date-fns";

interface BuyTicketDialogProps {
  ticket: Ticket;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function BuyTicketDialog({ ticket, open, onOpenChange }: BuyTicketDialogProps) {
  const buyMutation = useBuyTicket();
  const { toast } = useToast();

  const handlePurchase = async () => {
    try {
      await buyMutation.mutateAsync(ticket.id);
      toast({
        title: "Purchase Successful!",
        description: `You're going to ${ticket.title}!`,
      });
      onOpenChange(false);
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Purchase Failed",
        description: error instanceof Error ? error.message : "Something went wrong",
      });
    }
  };

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <AnimatePresence>
        {open && (
          <Dialog.Portal forceMount>
            <Dialog.Overlay asChild>
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm"
              />
            </Dialog.Overlay>
            <Dialog.Content asChild>
              <motion.div
                initial={{ opacity: 0, scale: 0.95, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: 20 }}
                transition={{ type: "spring", damping: 25, stiffness: 300 }}
                className="fixed left-[50%] top-[50%] z-50 w-full max-w-md translate-x-[-50%] translate-y-[-50%] outline-none"
              >
                <div className="glass rounded-3xl p-6 md:p-8 m-4">
                  <div className="flex justify-between items-start mb-6">
                    <Dialog.Title className="text-2xl font-semibold text-white tracking-tight">
                      Confirm Purchase
                    </Dialog.Title>
                    <Dialog.Close className="text-white/50 hover:text-white transition-colors rounded-full p-1 hover:bg-white/10">
                      <X className="w-5 h-5" />
                    </Dialog.Close>
                  </div>

                  <div className="space-y-6">
                    {/* Ticket Summary */}
                    <div className="bg-white/5 rounded-2xl p-4 border border-white/10">
                      <h4 className="text-white font-medium mb-1">{ticket.title}</h4>
                      <p className="text-sm text-white/60 mb-3">
                        {format(new Date(ticket.date), "MMM d, yyyy")} • {ticket.location}
                      </p>
                      <div className="flex justify-between items-center pt-3 border-t border-white/10 mt-3">
                        <span className="text-white/60 text-sm">Total Amount</span>
                        <span className="text-xl font-bold text-white">{(ticket.price / 100).toFixed(2)}zł</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 text-sm text-white/60">
                      <ShieldCheck className="w-5 h-5 text-green-400" />
                      <span>Secure transaction powered by Apple Pay</span>
                    </div>

                    {/* Action */}
                    <button
                      onClick={handlePurchase}
                      disabled={buyMutation.isPending}
                      className="w-full py-4 rounded-2xl bg-white text-black font-semibold text-base transition-all hover:bg-white/90 active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                    >
                      {buyMutation.isPending ? (
                        <div className="w-5 h-5 border-2 border-black/20 border-t-black rounded-full animate-spin" />
                      ) : (
                        <>
                          <CreditCard className="w-5 h-5" />
                          Pay with Apple Pay
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </motion.div>
            </Dialog.Content>
          </Dialog.Portal>
        )}
      </AnimatePresence>
    </Dialog.Root>
  );
}
