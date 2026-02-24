import type { Express } from "express";
import type { Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  
  app.get(api.tickets.list.path, async (req, res) => {
    try {
      const type = req.query.type as 'creator' | 'market' | undefined;
      const status = req.query.status as 'available' | 'sold' | undefined;
      const tickets = await storage.getTickets(type, status);
      res.json(tickets);
    } catch (e) {
      res.status(500).json({ message: "Internal Error" });
    }
  });

  app.get(api.tickets.get.path, async (req, res) => {
    try {
      const ticket = await storage.getTicket(Number(req.params.id));
      if (!ticket) {
        return res.status(404).json({ message: 'Ticket not found' });
      }
      res.json(ticket);
    } catch (e) {
      res.status(500).json({ message: "Internal Error" });
    }
  });

  app.post(api.tickets.create.path, async (req, res) => {
    try {
      // Add simple coercion logic for date and numeric fields since they might come as strings from JSON forms
      const inputSchema = api.tickets.create.input.extend({
        price: z.coerce.number(),
        date: z.coerce.date(),
        sellerId: z.coerce.number()
      });
      const input = inputSchema.parse(req.body);
      const ticket = await storage.createTicket(input);
      res.status(201).json(ticket);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      }
      throw err;
    }
  });

  app.post(api.tickets.buy.path, async (req, res) => {
    try {
      const ticketId = Number(req.params.id);
      const ticket = await storage.getTicket(ticketId);
      if (!ticket) {
        return res.status(404).json({ message: 'Ticket not found' });
      }
      if (ticket.status === 'sold') {
        return res.status(400).json({ message: 'Ticket already sold' });
      }
      
      const updated = await storage.updateTicket(ticketId, { status: 'sold' });
      res.json(updated);
    } catch (e) {
      res.status(500).json({ message: "Internal Error" });
    }
  });

  // seed data
  seedDatabase().catch(console.error);

  return httpServer;
}

async function seedDatabase() {
  try {
    const user = await storage.getUserByUsername("admin");
    let adminId = user?.id;
    
    if (!adminId) {
      const admin = await storage.createUser({
        username: "admin",
        password: "password123"
      });
      adminId = admin.id;
      
      // Seed creator tickets
      await storage.createTicket({
        title: "Coldplay - World Tour 2026",
        description: "Official tickets for the Warsaw show. VIP access included.",
        price: 15000, // $150.00
        date: new Date(new Date().setMonth(new Date().getMonth() + 2)),
        location: "PGE Narodowy, Warsaw",
        sellerId: adminId,
        type: "creator",
        status: "available",
        imageUrl: "https://images.unsplash.com/photo-1540039155733-d7696d4eb98e?auto=format&fit=crop&q=80&w=1000"
      });

      await storage.createTicket({
        title: "Ed Sheeran - Music of the Spheres",
        description: "Standard admission ticket.",
        price: 8900, 
        date: new Date(new Date().setMonth(new Date().getMonth() + 3)),
        location: "Tauron Arena, Warsaw",
        sellerId: adminId,
        type: "creator",
        status: "available",
        imageUrl: "https://images.unsplash.com/photo-1459749411175-04bf5292ceea?auto=format&fit=crop&q=80&w=1000"
      });
      
      // Seed market tickets
      await storage.createTicket({
        title: "Dua Lipa - Extra Ticket",
        description: "Can't make it to the concert, selling my front row ticket!",
        price: 12000, 
        date: new Date(new Date().setMonth(new Date().getMonth() + 1)),
        location: "Stadion Śląski, Krakow",
        sellerId: adminId,
        type: "market",
        status: "available",
        imageUrl: "https://images.unsplash.com/photo-1470225620780-dba8ba36b745?auto=format&fit=crop&q=80&w=1000"
      });
    }
  } catch (error) {
    console.error("Failed to seed database:", error);
  }
}
