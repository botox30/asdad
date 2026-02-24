import { motion } from "framer-motion";
import { useState } from "react";
import { useLocation } from "wouter";
import { useCreateTicket } from "@/hooks/use-tickets";
import { useToast } from "@/hooks/use-toast";
import { Ticket, Calendar, MapPin, DollarSign, Image as ImageIcon } from "lucide-react";

export default function CreateTicket() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const createMutation = useCreateTicket();

  const [formData, setFormData] = useState({
    title: "",
    description: "",
    price: "",
    date: "",
    location: "",
    imageUrl: "",
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await createMutation.mutateAsync({
        title: formData.title,
        description: formData.description,
        price: Math.round(parseFloat(formData.price) * 100), // convert to cents
        date: new Date(formData.date),
        location: formData.location,
        imageUrl: formData.imageUrl || null,
        type: "market",
        status: "available",
        sellerId: 1, // Mocked seller ID for now
      });
      
      toast({
        title: "Ticket Listed!",
        description: "Your ticket is now live on the market.",
      });
      setLocation("/market");
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to create listing",
      });
    }
  };

  const inputClass = "w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white placeholder:text-white/30 focus:outline-none focus:ring-2 focus:ring-accent/50 focus:border-transparent transition-all";

  return (
    <div className="min-h-screen pt-32 pb-24 px-4 sm:px-6 lg:px-8 max-w-3xl mx-auto">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="glass rounded-3xl p-8 md:p-12 shadow-2xl"
      >
        <div className="mb-10 text-center">
          <div className="w-16 h-16 bg-white/10 rounded-full flex items-center justify-center mx-auto mb-6 border border-white/20">
            <Ticket className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-3xl md:text-4xl font-bold text-white tracking-tight mb-3">
            Sell a Ticket
          </h1>
          <p className="text-white/60">
            List your ticket securely on the e-koncert.pl community market.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-white/80 mb-2">Event Title</label>
              <input
                required
                type="text"
                placeholder="e.g., The Weeknd - After Hours Tour"
                className={inputClass}
                value={formData.title}
                onChange={e => setFormData({...formData, title: e.target.value})}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-white/80 mb-2">Description</label>
              <textarea
                required
                rows={3}
                placeholder="Details about seat location, ticket type..."
                className={`${inputClass} resize-none`}
                value={formData.description}
                onChange={e => setFormData({...formData, description: e.target.value})}
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-white/80 mb-2">Price (PLN)</label>
                <div className="relative">
                  <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-white/40" />
                  <input
                    required
                    type="number"
                    min="0"
                    step="0.01"
                    placeholder="150.00"
                    className={`${inputClass} pl-10`}
                    value={formData.price}
                    onChange={e => setFormData({...formData, price: e.target.value})}
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-white/80 mb-2">Date & Time</label>
                <div className="relative">
                  <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-white/40" />
                  <input
                    required
                    type="datetime-local"
                    className={`${inputClass} pl-10 [color-scheme:dark]`}
                    value={formData.date}
                    onChange={e => setFormData({...formData, date: e.target.value})}
                  />
                </div>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-white/80 mb-2">Venue / Location</label>
              <div className="relative">
                <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-white/40" />
                <input
                  required
                  type="text"
                  placeholder="PGE Narodowy, Warsaw"
                  className={`${inputClass} pl-10`}
                  value={formData.location}
                  onChange={e => setFormData({...formData, location: e.target.value})}
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-white/80 mb-2">Image URL (Optional)</label>
              <div className="relative">
                <ImageIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-white/40" />
                <input
                  type="url"
                  placeholder="https://images.unsplash.com/..."
                  className={`${inputClass} pl-10`}
                  value={formData.imageUrl}
                  onChange={e => setFormData({...formData, imageUrl: e.target.value})}
                />
              </div>
            </div>
          </div>

          <div className="pt-6">
            <button
              type="submit"
              disabled={createMutation.isPending}
              className="w-full py-4 rounded-xl bg-white text-black font-semibold text-lg transition-all hover:bg-white/90 active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {createMutation.isPending ? "Listing..." : "List Ticket for Sale"}
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
}
