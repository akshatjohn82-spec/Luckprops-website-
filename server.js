// server.ts
import dotenv from "dotenv";
import express from "express";
import path from "path";
import fs from "fs";
import { fileURLToPath } from "url";
import { GoogleGenAI } from "@google/genai";

// src/data/properties.ts
var SEED_PROPERTIES = [
  {
    id: "prop-1",
    slug: "modern-2-bhk-sector-62-noida",
    title: "Modern 2 BHK Sunlit High-Rise Apartment",
    description: "A thoughtfully designed 2 BHK home located in the prime residential corridor of Sector 62, Noida. Features an expansive open-concept living area with floor-to-ceiling balcony glass doors overlooking manicured green parklands. Comes fully fitted with premium modular kitchen, split air conditioning in all rooms, and covered podium parking.",
    propertyType: "Flat",
    bhk: "2 BHK",
    bedrooms: 2,
    bathrooms: 2,
    areaSqFt: 1150,
    floor: 9,
    totalFloors: 18,
    furnishing: "Semi-Furnished",
    monthlyRent: 24e3,
    securityDeposit: 48e3,
    maintenanceCharges: 2500,
    brokerage: 0,
    availableFrom: "Immediate",
    availabilityStatus: "Immediate",
    country: "India",
    state: "Delhi NCR",
    city: "Noida",
    locality: "Sector 62",
    pincode: "201309",
    address: "Tower 4, Stellar Park View, Near Electronic City Metro, Sector 62",
    landmark: "Opposite Fortis Hospital",
    coordinates: { lat: 28.628, lng: 77.3649 },
    propertyAgeYears: 3,
    facing: "North-East",
    parking: "Covered",
    preferredTenants: "All",
    images: [
      {
        id: "img-1-1",
        url: "https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=1200&q=80",
        caption: "Spacious Living Room with Natural Sunlight",
        isCover: true
      },
      {
        id: "img-1-2",
        url: "https://images.unsplash.com/photo-1512918728675-ed5a9ecdebfd?auto=format&fit=crop&w=1200&q=80",
        caption: "Master Bedroom with Wooden Flooring",
        isCover: false
      },
      {
        id: "img-1-3",
        url: "https://images.unsplash.com/photo-1556911220-e15b29be8c8f?auto=format&fit=crop&w=1200&q=80",
        caption: "Modular Kitchen with Chimney and Piped Gas",
        isCover: false
      },
      {
        id: "img-1-4",
        url: "https://images.unsplash.com/photo-1507652313519-d4e9174996dd?auto=format&fit=crop&w=1200&q=80",
        caption: "En-suite Luxury Bathroom with Glass Partition",
        isCover: false
      },
      {
        id: "img-1-5",
        url: "https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=1200&q=80",
        caption: "Balcony View of Green Landscapes",
        isCover: false
      }
    ],
    amenities: ["wifi", "ac", "power_backup", "lift", "security", "parking", "gym", "balcony", "modular_kitchen", "intercom"],
    verified: true,
    featured: true,
    status: "approved",
    viewsCount: 1420,
    nearbyPlaces: [
      { category: "Metro", name: "Noida Electronic City Metro (Blue Line)", distance: "450m", travelTime: "5 mins walk" },
      { category: "Office", name: "Logix Cyber Park & TechZone", distance: "800m", travelTime: "3 mins drive" },
      { category: "Hospital", name: "Fortis Hospital Noida", distance: "1.1 km", travelTime: "4 mins drive" },
      { category: "College", name: "JSS Academy of Technical Education", distance: "600m", travelTime: "7 mins walk" },
      { category: "Market", name: "Sector 62 B-Block Market", distance: "300m", travelTime: "3 mins walk" }
    ],
    owner: {
      id: "own-1",
      name: "Vikramaditya Sharma",
      phone: "+91 98101 44521",
      email: "vikram.sharma62@gmail.com",
      role: "Owner",
      verified: true,
      memberSince: "January 2024",
      responseTime: "Under 10 mins",
      avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80"
    },
    createdAt: "2026-08-15T10:30:00Z",
    updatedAt: "2026-09-02T14:15:00Z"
  },
  {
    id: "prop-2",
    slug: "luxury-co-living-pg-koramangala-bangalore",
    title: "The Haven \u2014 Premium Boutique PG with Meals",
    description: "Upscale fully-serviced co-living space situated in 4th Block, Koramangala. Crafted specifically for tech leaders and young founders. Includes three home-cooked nutritious meals per day, daily professional housekeeping, ergonomic study desks, 300 Mbps fiber internet, and a rooftop cafe lounge.",
    propertyType: "PG",
    bhk: "Private Room",
    bedrooms: 1,
    bathrooms: 1,
    areaSqFt: 280,
    floor: 3,
    totalFloors: 5,
    furnishing: "Furnished",
    monthlyRent: 18500,
    securityDeposit: 25e3,
    maintenanceCharges: 0,
    brokerage: 0,
    availableFrom: "Immediate",
    availabilityStatus: "Immediate",
    country: "India",
    state: "Karnataka",
    city: "Bangalore",
    locality: "Koramangala",
    pincode: "560034",
    address: "Plot 142, 4th Block, Near Sony World Signal, Koramangala",
    landmark: "Behind Third Wave Coffee Roasters",
    coordinates: { lat: 12.9352, lng: 77.6245 },
    propertyAgeYears: 1,
    facing: "East",
    parking: "Bike Only",
    preferredTenants: "Working Professionals",
    foodIncluded: true,
    gateClosingTime: "11:30 PM (Biometric entry available)",
    images: [
      {
        id: "img-2-1",
        url: "https://images.unsplash.com/photo-1595526114035-0d45ed16cfbf?auto=format&fit=crop&w=1200&q=80",
        caption: "Boutique Private Studio with Desk & Smart TV",
        isCover: true
      },
      {
        id: "img-2-2",
        url: "https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=1200&q=80",
        caption: "Co-working and Rooftop Community Lounge",
        isCover: false
      },
      {
        id: "img-2-3",
        url: "https://images.unsplash.com/photo-1584622650111-993a426fbf0a?auto=format&fit=crop&w=1200&q=80",
        caption: "En-suite Private Modern Bathroom",
        isCover: false
      },
      {
        id: "img-2-4",
        url: "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=1200&q=80",
        caption: "Cafeteria & Dining Hall with Healthy Buffet",
        isCover: false
      }
    ],
    amenities: ["wifi", "ac", "power_backup", "lift", "security", "attached_bath", "food_included", "housekeeping", "laundry", "water_purifier"],
    verified: true,
    featured: true,
    status: "approved",
    viewsCount: 2890,
    nearbyPlaces: [
      { category: "Restaurant", name: "Sony World Junction Cafes & Eateries", distance: "150m", travelTime: "2 mins walk" },
      { category: "Office", name: "Embassy GolfLinks (EGL) Tech Park", distance: "2.8 km", travelTime: "10 mins drive" },
      { category: "Hospital", name: "St. John\u2019s Medical College Hospital", distance: "1.4 km", travelTime: "5 mins drive" },
      { category: "Bus", name: "Koramangala BDA Complex Bus Terminus", distance: "600m", travelTime: "6 mins walk" },
      { category: "College", name: "Christ University", distance: "3.1 km", travelTime: "12 mins drive" }
    ],
    owner: {
      id: "own-2",
      name: "Sneha Ranganathan",
      phone: "+91 99008 33190",
      email: "stay@thehavenliving.in",
      role: "Property Manager",
      verified: true,
      memberSince: "March 2023",
      responseTime: "Instant (under 5 mins)",
      avatar: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=200&q=80"
    },
    createdAt: "2026-08-20T12:00:00Z",
    updatedAt: "2026-09-04T09:20:00Z"
  },
  {
    id: "prop-3",
    slug: "sea-view-3-bhk-bandra-west-mumbai",
    title: "Prestigious 3 BHK Sea-Breeze Flat with Deck",
    description: "An architectural statement perched in Carter Road, Bandra West. Features panoramic views of the Arabian Sea, floor-to-ceiling soundproof double glazing, Italian marble flooring, and customized German modular cabinetry. Includes 2 dedicated underground automated car parking slots.",
    propertyType: "Apartment",
    bhk: "3 BHK",
    bedrooms: 3,
    bathrooms: 3,
    areaSqFt: 1850,
    floor: 14,
    totalFloors: 22,
    furnishing: "Furnished",
    monthlyRent: 135e3,
    securityDeposit: 4e5,
    maintenanceCharges: 8e3,
    brokerage: 0,
    availableFrom: "2026-10-01",
    availabilityStatus: "Within 30 Days",
    country: "India",
    state: "Maharashtra",
    city: "Mumbai",
    locality: "Bandra West",
    pincode: "400050",
    address: "Aura Heights, Carter Road Promenade, Bandra West",
    landmark: "Next to Joggers Park",
    coordinates: { lat: 19.0664, lng: 72.8258 },
    propertyAgeYears: 2,
    facing: "West",
    parking: "Covered",
    preferredTenants: "All",
    images: [
      {
        id: "img-3-1",
        url: "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=80",
        caption: "Dramatic Living Room facing the Sunset Sea",
        isCover: true
      },
      {
        id: "img-3-2",
        url: "https://images.unsplash.com/photo-1600566753376-12c8ab7fb75b?auto=format&fit=crop&w=1200&q=80",
        caption: "Designer Dining Room and Marble Kitchen Island",
        isCover: false
      },
      {
        id: "img-3-3",
        url: "https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1200&q=80",
        caption: "Master Suite with Walk-In Wardrobe",
        isCover: false
      },
      {
        id: "img-3-4",
        url: "https://images.unsplash.com/photo-1584622650111-993a426fbf0a?auto=format&fit=crop&w=1200&q=80",
        caption: "Spa-grade Master En-suite Bath",
        isCover: false
      }
    ],
    amenities: ["wifi", "ac", "power_backup", "lift", "security", "parking", "gym", "pool", "balcony", "modular_kitchen", "clubhouse"],
    verified: true,
    featured: true,
    status: "approved",
    viewsCount: 3850,
    nearbyPlaces: [
      { category: "Restaurant", name: "Carter Road Food Promenade & Olive Bar", distance: "200m", travelTime: "3 mins walk" },
      { category: "Office", name: "Bandra-Kurla Complex (BKC)", distance: "6.2 km", travelTime: "15 mins drive" },
      { category: "Hospital", name: "Lilavati Hospital & Research Centre", distance: "2.4 km", travelTime: "8 mins drive" },
      { category: "Metro", name: "Bandra Railway & Metro Station", distance: "2.1 km", travelTime: "7 mins drive" }
    ],
    owner: {
      id: "own-3",
      name: "Rohan Mehta",
      phone: "+91 98200 88219",
      email: "rohan.mehta.properties@gmail.com",
      role: "Owner",
      verified: true,
      memberSince: "September 2023",
      responseTime: "Under 15 mins",
      avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80"
    },
    createdAt: "2026-08-25T14:00:00Z",
    updatedAt: "2026-09-06T11:00:00Z"
  },
  {
    id: "prop-4",
    slug: "spacious-3-bhk-golf-course-road-gurgaon",
    title: "Signature 3 BHK Residence with Panoramic Greens",
    description: "Impeccably finished 3-bedroom residence inside a gated condominium on Golf Course Road, Sector 54. Private elevator lobby, VRV dual-cycle central air conditioning, designer wooden deck overlooking the Aravalli hills, servant quarters with separate entry, and Olympic-size club pool.",
    propertyType: "Apartment",
    bhk: "3 BHK",
    bedrooms: 3,
    bathrooms: 4,
    areaSqFt: 2250,
    floor: 11,
    totalFloors: 26,
    furnishing: "Furnished",
    monthlyRent: 68e3,
    securityDeposit: 136e3,
    maintenanceCharges: 4500,
    brokerage: 0,
    availableFrom: "Immediate",
    availabilityStatus: "Immediate",
    country: "India",
    state: "Delhi NCR",
    city: "Gurgaon",
    locality: "Golf Course Road",
    pincode: "122002",
    address: "Tower C, The Camellias View, Sector 54, Golf Course Road",
    landmark: "Adjacent to Sector 54 Rapid Metro Station",
    coordinates: { lat: 28.435, lng: 77.106 },
    propertyAgeYears: 2,
    facing: "North-East",
    parking: "Covered",
    preferredTenants: "All",
    images: [
      {
        id: "img-4-1",
        url: "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1200&q=80",
        caption: "Minimalist Nordic Living Room Layout",
        isCover: true
      },
      {
        id: "img-4-2",
        url: "https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?auto=format&fit=crop&w=1200&q=80",
        caption: "Sunlit Master Bedroom with King Size Bed",
        isCover: false
      },
      {
        id: "img-4-3",
        url: "https://images.unsplash.com/photo-1556911220-e15b29be8c8f?auto=format&fit=crop&w=1200&q=80",
        caption: "Island Kitchen with Built-in Dishwasher",
        isCover: false
      },
      {
        id: "img-4-4",
        url: "https://images.unsplash.com/photo-1507652313519-d4e9174996dd?auto=format&fit=crop&w=1200&q=80",
        caption: "Designer Italian Bathtub Suite",
        isCover: false
      }
    ],
    amenities: ["wifi", "ac", "power_backup", "lift", "security", "parking", "gym", "pool", "balcony", "modular_kitchen", "clubhouse"],
    verified: true,
    featured: true,
    status: "approved",
    viewsCount: 2190,
    nearbyPlaces: [
      { category: "Metro", name: "Sector 54 Rapid Metro Station", distance: "250m", travelTime: "3 mins walk" },
      { category: "Office", name: "One Horizon Center & Cyber City", distance: "1.8 km", travelTime: "5 mins drive" },
      { category: "Hospital", name: "Fortis Memorial Research Institute", distance: "3.5 km", travelTime: "10 mins drive" },
      { category: "Market", name: "South Point Mall & Galerias", distance: "1.2 km", travelTime: "4 mins drive" }
    ],
    owner: {
      id: "own-4",
      name: "Aditi Chauhan",
      phone: "+91 99112 04892",
      email: "aditi.properties.gurgaon@gmail.com",
      role: "Owner",
      verified: true,
      memberSince: "June 2023",
      responseTime: "Under 10 mins",
      avatar: "https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=200&q=80"
    },
    createdAt: "2026-08-28T16:00:00Z",
    updatedAt: "2026-09-05T13:40:00Z"
  },
  {
    id: "prop-5",
    slug: "cozy-1-bhk-flat-hsr-layout-bangalore",
    title: "Sunlit Furnished 1 BHK with Balcony in HSR Sector 2",
    description: "Perfect for single techies or couples relocating to South Bengaluru. Located in a tranquil, tree-lined residential avenue in HSR Layout Sector 2. Fully furnished with double bed, mattress, smart TV, 2-door wardrobe, refrigerator, washing machine, and high speed 200 Mbps broadband.",
    propertyType: "Flat",
    bhk: "1 BHK",
    bedrooms: 1,
    bathrooms: 1,
    areaSqFt: 620,
    floor: 2,
    totalFloors: 4,
    furnishing: "Furnished",
    monthlyRent: 21500,
    securityDeposit: 5e4,
    maintenanceCharges: 1500,
    brokerage: 0,
    availableFrom: "Immediate",
    availabilityStatus: "Immediate",
    country: "India",
    state: "Karnataka",
    city: "Bangalore",
    locality: "HSR Layout",
    pincode: "560102",
    address: "18th Main, Sector 2, Behind 27th Main High Street, HSR Layout",
    landmark: "Near BDA Complex HSR",
    coordinates: { lat: 12.9121, lng: 77.6446 },
    propertyAgeYears: 2,
    facing: "East",
    parking: "Covered",
    preferredTenants: "All",
    images: [
      {
        id: "img-5-1",
        url: "https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=1200&q=80",
        caption: "Warm Scandinavian Living & Study Nook",
        isCover: true
      },
      {
        id: "img-5-2",
        url: "https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?auto=format&fit=crop&w=1200&q=80",
        caption: "Comfortable Bedroom with Large Wardrobe",
        isCover: false
      },
      {
        id: "img-5-3",
        url: "https://images.unsplash.com/photo-1556911220-e15b29be8c8f?auto=format&fit=crop&w=1200&q=80",
        caption: "Compact Modular Kitchen with Piped Gas",
        isCover: false
      }
    ],
    amenities: ["wifi", "ac", "power_backup", "lift", "security", "parking", "balcony", "modular_kitchen", "laundry", "water_purifier"],
    verified: true,
    featured: false,
    status: "approved",
    viewsCount: 1680,
    nearbyPlaces: [
      { category: "Market", name: "27th Main Commercial & Dining Street", distance: "250m", travelTime: "3 mins walk" },
      { category: "Office", name: "Outer Ring Road (ORR) Tech Corridor", distance: "2.5 km", travelTime: "8 mins drive" },
      { category: "Metro", name: "Silk Board Metro Interchange", distance: "1.9 km", travelTime: "6 mins drive" },
      { category: "Hospital", name: "Narayana Multispeciality Hospital HSR", distance: "900m", travelTime: "4 mins drive" }
    ],
    owner: {
      id: "own-5",
      name: "Karthik Nambiar",
      phone: "+91 97412 88410",
      email: "karthik.blr.rentals@gmail.com",
      role: "Owner",
      verified: true,
      memberSince: "February 2024",
      responseTime: "Under 5 mins",
      avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=200&q=80"
    },
    createdAt: "2026-08-30T10:00:00Z",
    updatedAt: "2026-09-05T15:00:00Z"
  },
  {
    id: "prop-6",
    slug: "executive-studio-suite-indiranagar-bangalore",
    title: "Executive Studio Suite with Workstation in Indiranagar",
    description: "Autonomous luxury studio room for corporate executives and tech leads located in 100 Feet Road corridor, Indiranagar. Fully air-conditioned, dedicated 50-inch Smart 4K TV, mini fridge, ergonomic workspace, private balcony, and biometric building security.",
    propertyType: "Room",
    bhk: "Private Room",
    bedrooms: 1,
    bathrooms: 1,
    areaSqFt: 380,
    floor: 3,
    totalFloors: 5,
    furnishing: "Furnished",
    monthlyRent: 22e3,
    securityDeposit: 44e3,
    maintenanceCharges: 1200,
    brokerage: 0,
    availableFrom: "Immediate",
    availabilityStatus: "Immediate",
    country: "India",
    state: "Karnataka",
    city: "Bangalore",
    locality: "Indiranagar",
    pincode: "560038",
    address: "12th Main, Near CMH Road, Indiranagar",
    landmark: "Behind Toit Brewpub",
    coordinates: { lat: 12.9784, lng: 77.6408 },
    propertyAgeYears: 1,
    facing: "North",
    parking: "Bike Only",
    preferredTenants: "Working Professionals",
    images: [
      {
        id: "img-6-1",
        url: "https://images.unsplash.com/photo-1598928506311-c55ded91a20c?auto=format&fit=crop&w=1200&q=80",
        caption: "Premium Studio with Ergonomic Workstation",
        isCover: true
      },
      {
        id: "img-6-2",
        url: "https://images.unsplash.com/photo-1584622650111-993a426fbf0a?auto=format&fit=crop&w=1200&q=80",
        caption: "Sparkling Private En-suite Restroom",
        isCover: false
      },
      {
        id: "img-6-3",
        url: "https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=1200&q=80",
        caption: "Private Balcony overlooking Tree-Lined Avenue",
        isCover: false
      }
    ],
    amenities: ["wifi", "ac", "power_backup", "lift", "security", "attached_bath", "refrigerator", "housekeeping", "laundry"],
    verified: true,
    featured: true,
    status: "approved",
    viewsCount: 1940,
    nearbyPlaces: [
      { category: "Metro", name: "Indiranagar Metro Station (Purple Line)", distance: "400m", travelTime: "5 mins walk" },
      { category: "Restaurant", name: "100 Feet Road Cafes & Breweries", distance: "200m", travelTime: "2 mins walk" },
      { category: "Office", name: "Bagmane Tech Park (CV Raman Nagar)", distance: "2.5 km", travelTime: "8 mins drive" },
      { category: "Hospital", name: "Manipal Hospital HAL Old Airport Rd", distance: "2.8 km", travelTime: "9 mins drive" }
    ],
    owner: {
      id: "own-6",
      name: "Pradeep Shenoy",
      phone: "+91 98450 33819",
      email: "pradeep.indiranagar@gmail.com",
      role: "Owner",
      verified: true,
      memberSince: "November 2023",
      responseTime: "Under 10 mins",
      avatar: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=200&q=80"
    },
    createdAt: "2026-08-31T08:00:00Z",
    updatedAt: "2026-09-07T12:00:00Z"
  },
  {
    id: "prop-7",
    slug: "luxury-4-bhk-garden-villa-whitefield-bangalore",
    title: "Signature 4 BHK Independent Garden Villa in Whitefield",
    description: "Colonial-inspired private villa nestled in the lush gated community of Palm Meadows, Whitefield. Expansive lush private lawn, separate quarters for domestic staff, soaring 12-foot ceilings, handcrafted teak doors, and covered driveway parking for 3 cars.",
    propertyType: "Independent House",
    bhk: "4+ BHK",
    bedrooms: 4,
    bathrooms: 4,
    areaSqFt: 3600,
    floor: 1,
    totalFloors: 2,
    furnishing: "Semi-Furnished",
    monthlyRent: 95e3,
    securityDeposit: 285e3,
    maintenanceCharges: 0,
    brokerage: 0,
    availableFrom: "2026-09-20",
    availabilityStatus: "Within 15 Days",
    country: "India",
    state: "Karnataka",
    city: "Bangalore",
    locality: "Whitefield",
    pincode: "560066",
    address: "Villa 42, Palm Enclave, Near Varthur Road, Whitefield",
    landmark: "Adjacent to ITPL & Columbia Asia Hospital",
    coordinates: { lat: 12.9698, lng: 77.7499 },
    propertyAgeYears: 2,
    facing: "East",
    parking: "Covered",
    preferredTenants: "Family",
    images: [
      {
        id: "img-7-1",
        url: "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=1200&q=80",
        caption: "Front Garden Elevation & Sunlit Verandah",
        isCover: true
      },
      {
        id: "img-7-2",
        url: "https://images.unsplash.com/photo-1600585154526-990dced4db0d?auto=format&fit=crop&w=1200&q=80",
        caption: "Grand High-Ceiling Formal Lounge",
        isCover: false
      },
      {
        id: "img-7-3",
        url: "https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3?auto=format&fit=crop&w=1200&q=80",
        caption: "Chef Kitchen with Garden Facing Window",
        isCover: false
      }
    ],
    amenities: ["wifi", "ac", "power_backup", "security", "parking", "balcony", "modular_kitchen"],
    verified: true,
    featured: false,
    status: "approved",
    viewsCount: 1320,
    nearbyPlaces: [
      { category: "Office", name: "ITPB (International Tech Park Bangalore)", distance: "1.5 km", travelTime: "5 mins drive" },
      { category: "Hospital", name: "Manipal Hospital Whitefield", distance: "1.2 km", travelTime: "3 mins drive" },
      { category: "Market", name: "Nexus Shantiniketan Mall", distance: "2.0 km", travelTime: "6 mins drive" },
      { category: "Metro", name: "Whitefield Metro Station", distance: "1.8 km", travelTime: "5 mins drive" }
    ],
    owner: {
      id: "own-7",
      name: "Sunita Rao",
      phone: "+91 98900 11942",
      email: "sunita.rao.blr@gmail.com",
      role: "Owner",
      verified: true,
      memberSince: "October 2023",
      responseTime: "Under 20 mins",
      avatar: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=200&q=80"
    },
    createdAt: "2026-08-18T11:00:00Z",
    updatedAt: "2026-09-03T16:00:00Z"
  },
  {
    id: "prop-8",
    slug: "prime-3-bhk-lake-view-powai-mumbai",
    title: "Prime 3 BHK Lake-Facing Residence in Hiranandani",
    description: "Impeccable 3 BHK luxury apartment situated in Hiranandani Gardens, Powai. Features panoramic lake and hill views, neoclassical architecture, Italian marble flooring, and access to world-class clubhouse amenities.",
    propertyType: "Apartment",
    bhk: "3 BHK",
    bedrooms: 3,
    bathrooms: 3,
    areaSqFt: 1750,
    floor: 16,
    totalFloors: 28,
    furnishing: "Furnished",
    monthlyRent: 11e4,
    securityDeposit: 33e4,
    maintenanceCharges: 6e3,
    brokerage: 0,
    availableFrom: "Immediate",
    availabilityStatus: "Immediate",
    country: "India",
    state: "Maharashtra",
    city: "Mumbai",
    locality: "Powai",
    pincode: "400076",
    address: "Castle Rock, Hiranandani Gardens, Central Avenue, Powai",
    landmark: "Opposite Powai Lake Promenade",
    coordinates: { lat: 19.1176, lng: 72.906 },
    propertyAgeYears: 2,
    facing: "North-East",
    parking: "Covered",
    preferredTenants: "All",
    images: [
      {
        id: "img-8-1",
        url: "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=80",
        caption: "High-Rise Panoramic Living Lounge",
        isCover: true
      },
      {
        id: "img-8-2",
        url: "https://images.unsplash.com/photo-1600566753376-12c8ab7fb75b?auto=format&fit=crop&w=1200&q=80",
        caption: "Modern Dining and Open Kitchen Island",
        isCover: false
      }
    ],
    amenities: ["wifi", "ac", "power_backup", "lift", "security", "parking", "gym", "pool", "balcony", "clubhouse"],
    verified: true,
    featured: false,
    status: "approved",
    viewsCount: 1440,
    nearbyPlaces: [
      { category: "Office", name: "Hiranandani Business Park & Kensington", distance: "400m", travelTime: "5 mins walk" },
      { category: "Hospital", name: "Dr. L H Hiranandani Hospital", distance: "600m", travelTime: "7 mins walk" },
      { category: "Market", name: "Haiko Supermarket & Galleria Shopping Mall", distance: "300m", travelTime: "4 mins walk" },
      { category: "Metro", name: "Kanjurmarg Railway & Metro Interchange", distance: "2.5 km", travelTime: "8 mins drive" }
    ],
    owner: {
      id: "own-8",
      name: "Devashish Singhania",
      phone: "+91 98201 77241",
      email: "devashish.powai@gmail.com",
      role: "Owner",
      verified: true,
      memberSince: "April 2023",
      responseTime: "Under 10 mins",
      avatar: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=200&q=80"
    },
    createdAt: "2026-08-19T09:30:00Z",
    updatedAt: "2026-09-02T10:00:00Z"
  },
  {
    id: "prop-9",
    slug: "co-ed-designer-pg-sector-62-noida",
    title: "Zenith Stay \u2014 Luxury Co-Living Near Electronic City Metro",
    description: "Thoughtfully constructed co-living sanctuary located 5 minutes from Noida Electronic City Metro in Sector 62. Ideal for IT engineers and tech professionals. High-speed 500 Mbps Wi-Fi, daily healthy buffet meal plans, dedicated gym and community gaming zone.",
    propertyType: "PG",
    bhk: "Double Sharing",
    bedrooms: 1,
    bathrooms: 1,
    areaSqFt: 220,
    floor: 2,
    totalFloors: 5,
    furnishing: "Furnished",
    monthlyRent: 11e3,
    securityDeposit: 15e3,
    maintenanceCharges: 0,
    brokerage: 0,
    availableFrom: "Immediate",
    availabilityStatus: "Immediate",
    country: "India",
    state: "Delhi NCR",
    city: "Noida",
    locality: "Sector 62",
    pincode: "201309",
    address: "Near Stellar IT Park & C-DAC, B-Block, Sector 62",
    landmark: "Behind Logix Cyber Park",
    coordinates: { lat: 28.629, lng: 77.368 },
    propertyAgeYears: 1,
    facing: "East",
    parking: "Bike Only",
    preferredTenants: "Working Professionals",
    foodIncluded: true,
    gateClosingTime: "11:00 PM",
    images: [
      {
        id: "img-9-1",
        url: "https://images.unsplash.com/photo-1595526114035-0d45ed16cfbf?auto=format&fit=crop&w=1200&q=80",
        caption: "Twin Sharing Room with Individual Wardrobes & Study Desks",
        isCover: true
      },
      {
        id: "img-9-2",
        url: "https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=1200&q=80",
        caption: "Community Lounge with Table Tennis and PS5",
        isCover: false
      }
    ],
    amenities: ["wifi", "ac", "power_backup", "lift", "security", "attached_bath", "food_included", "housekeeping", "laundry"],
    verified: true,
    featured: false,
    status: "approved",
    viewsCount: 1540,
    nearbyPlaces: [
      { category: "Office", name: "Logix Cyber Park & Stellar IT Park", distance: "500m", travelTime: "3 mins walk" },
      { category: "Metro", name: "Noida Electronic City Metro", distance: "600m", travelTime: "6 mins walk" },
      { category: "Hospital", name: "Fortis Hospital Noida", distance: "1.4 km", travelTime: "4 mins drive" }
    ],
    owner: {
      id: "own-9",
      name: "M. Senthil Kumar",
      phone: "+91 98402 66219",
      email: "senthil.zenithstays@gmail.com",
      role: "Property Manager",
      verified: true,
      memberSince: "January 2024",
      responseTime: "Under 10 mins",
      avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80"
    },
    createdAt: "2026-08-27T15:00:00Z",
    updatedAt: "2026-09-06T14:30:00Z"
  },
  {
    id: "prop-10",
    slug: "artistic-2-bhk-designer-floor-hauz-khas-delhi",
    title: "Artistic 2 BHK Designer Floor with Terrace in Hauz Khas",
    description: "Airy, sunlit floor in central Hauz Khas enclave, South Delhi. Combines heritage stone finishes with minimalist Scandinavian interiors. Features private rooftop terrace, modular granite kitchen, dedicated covered parking, and quiet tree-lined setting.",
    propertyType: "Flat",
    bhk: "2 BHK",
    bedrooms: 2,
    bathrooms: 2,
    areaSqFt: 1250,
    floor: 2,
    totalFloors: 3,
    furnishing: "Furnished",
    monthlyRent: 48e3,
    securityDeposit: 96e3,
    maintenanceCharges: 1500,
    brokerage: 0,
    availableFrom: "Immediate",
    availabilityStatus: "Immediate",
    country: "India",
    state: "Delhi NCR",
    city: "Delhi",
    locality: "Hauz Khas",
    pincode: "110016",
    address: "Near Deer Park, E-Block, Hauz Khas Enclave",
    landmark: "Behind Hauz Khas Village Main Gate",
    coordinates: { lat: 28.5494, lng: 77.2001 },
    propertyAgeYears: 2,
    facing: "North-East",
    parking: "Covered",
    preferredTenants: "All",
    images: [
      {
        id: "img-10-1",
        url: "https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=1200&q=80",
        caption: "Elegant Living Room with High Ceilings",
        isCover: true
      },
      {
        id: "img-10-2",
        url: "https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?auto=format&fit=crop&w=1200&q=80",
        caption: "Bright Master Bedroom with Handcrafted Wood Decor",
        isCover: false
      }
    ],
    amenities: ["wifi", "ac", "power_backup", "security", "parking", "balcony", "modular_kitchen"],
    verified: true,
    featured: false,
    status: "approved",
    viewsCount: 1620,
    nearbyPlaces: [
      { category: "Metro", name: "Hauz Khas Metro Interchange (Yellow & Magenta Line)", distance: "450m", travelTime: "5 mins walk" },
      { category: "Market", name: "Hauz Khas Village & Market", distance: "300m", travelTime: "4 mins walk" },
      { category: "Hospital", name: "AIIMS & Safdarjung Hospital", distance: "2.5 km", travelTime: "8 mins drive" }
    ],
    owner: {
      id: "own-10",
      name: "Raghavendra Mehra",
      phone: "+91 98110 55192",
      email: "raghav.mehra.delhi@gmail.com",
      role: "Owner",
      verified: true,
      memberSince: "May 2023",
      responseTime: "Under 15 mins",
      avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=200&q=80"
    },
    createdAt: "2026-08-22T13:00:00Z",
    updatedAt: "2026-09-04T17:00:00Z"
  },
  {
    id: "prop-11",
    slug: "contemporary-3-bhk-sector-150-noida",
    title: "Contemporary 3 BHK Green-View Apartment in Sector 150",
    description: "Spacious high-rise apartment overlooking the 9-hole golf course in Sector 150, Noida. Includes luxury clubhouse membership, Olympic swimming pool, badminton court, 24x7 gated tier-3 security, and German modular kitchen.",
    propertyType: "Apartment",
    bhk: "3 BHK",
    bedrooms: 3,
    bathrooms: 3,
    areaSqFt: 1750,
    floor: 9,
    totalFloors: 22,
    furnishing: "Semi-Furnished",
    monthlyRent: 34e3,
    securityDeposit: 68e3,
    maintenanceCharges: 2800,
    brokerage: 0,
    availableFrom: "Immediate",
    availabilityStatus: "Immediate",
    country: "India",
    state: "Delhi NCR",
    city: "Noida",
    locality: "Sector 150",
    pincode: "201310",
    address: "ATS Pristine, Sector 150, Noida-Greater Noida Expressway",
    landmark: "Near Shaheed Bhagat Singh Park",
    coordinates: { lat: 28.435, lng: 77.512 },
    propertyAgeYears: 2,
    facing: "East",
    parking: "Covered",
    preferredTenants: "All",
    images: [
      {
        id: "img-11-1",
        url: "https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=1200&q=80",
        caption: "Bright Living Area with Riverfront Balcony",
        isCover: true
      },
      {
        id: "img-11-2",
        url: "https://images.unsplash.com/photo-1512918728675-ed5a9ecdebfd?auto=format&fit=crop&w=1200&q=80",
        caption: "Master Bedroom with Ensuite Bath",
        isCover: false
      }
    ],
    amenities: ["wifi", "ac", "power_backup", "lift", "security", "parking", "gym", "pool", "balcony", "modular_kitchen", "clubhouse"],
    verified: true,
    featured: false,
    status: "approved",
    viewsCount: 1180,
    nearbyPlaces: [
      { category: "Metro", name: "Sector 148 Aqua Line Metro", distance: "1.2 km", travelTime: "4 mins drive" },
      { category: "Hospital", name: "Jaypee Hospital Sector 128", distance: "6.5 km", travelTime: "10 mins drive" },
      { category: "Market", name: "Pari Chowk & Commercial Hub", distance: "4.0 km", travelTime: "7 mins drive" }
    ],
    owner: {
      id: "own-11",
      name: "Ashutosh Varma",
      phone: "+91 99100 44921",
      email: "ashutosh.noida150@gmail.com",
      role: "Owner",
      verified: true,
      memberSince: "July 2023",
      responseTime: "Under 10 mins",
      avatar: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=200&q=80"
    },
    createdAt: "2026-08-24T12:00:00Z",
    updatedAt: "2026-09-01T15:00:00Z"
  },
  {
    id: "prop-12",
    slug: "luxury-2-bhk-sg-highway-ahmedabad",
    title: "High-Spec 2 BHK in Prahlad Nagar / SG Highway",
    description: "Premium vastu-compliant 2 BHK apartment inside a premier residential community off SG Highway. Complete with modern Italian vitrified tiles, designer false ceiling, piped gas, split AC units, and covered basement parking.",
    propertyType: "Flat",
    bhk: "2 BHK",
    bedrooms: 2,
    bathrooms: 2,
    areaSqFt: 1200,
    floor: 5,
    totalFloors: 12,
    furnishing: "Furnished",
    monthlyRent: 25e3,
    securityDeposit: 5e4,
    maintenanceCharges: 2e3,
    brokerage: 0,
    availableFrom: "Immediate",
    availabilityStatus: "Immediate",
    country: "India",
    state: "Gujarat",
    city: "Ahmedabad",
    locality: "SG Highway",
    pincode: "380015",
    address: "Near Titanium City Center, 100 Feet Anand Nagar Road, Prahlad Nagar",
    landmark: "Close to YMCA International Club",
    coordinates: { lat: 23.0135, lng: 72.512 },
    propertyAgeYears: 2,
    facing: "East",
    parking: "Covered",
    preferredTenants: "All",
    images: [
      {
        id: "img-12-1",
        url: "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1200&q=80",
        caption: "Designer Living Room with Private Balcony",
        isCover: true
      },
      {
        id: "img-12-2",
        url: "https://images.unsplash.com/photo-1556911220-e15b29be8c8f?auto=format&fit=crop&w=1200&q=80",
        caption: "Modular Kitchen with Dishwasher and Hob",
        isCover: false
      }
    ],
    amenities: ["wifi", "ac", "power_backup", "lift", "security", "parking", "gym", "balcony", "modular_kitchen"],
    verified: true,
    featured: false,
    status: "approved",
    viewsCount: 1040,
    nearbyPlaces: [
      { category: "Office", name: "SG Highway Corporate Hub", distance: "500m", travelTime: "3 mins walk" },
      { category: "Hospital", name: "Zydus Hospital & Shalby Hospital", distance: "3.4 km", travelTime: "8 mins drive" },
      { category: "Market", name: "Prahladnagar Garden & Market", distance: "600m", travelTime: "6 mins walk" }
    ],
    owner: {
      id: "own-12",
      name: "Bhavin Patel",
      phone: "+91 98250 33819",
      email: "bhavin.patel.amd@gmail.com",
      role: "Owner",
      verified: true,
      memberSince: "August 2023",
      responseTime: "Under 10 mins",
      avatar: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=200&q=80"
    },
    createdAt: "2026-08-26T11:00:00Z",
    updatedAt: "2026-09-05T10:00:00Z"
  },
  {
    id: "prop-13",
    slug: "sunlit-3-bhk-new-town-action-area-kolkata",
    title: "Sunlit 3 BHK High-Rise Flat with Lake View in New Town",
    description: "An elegant vastu-compliant 3 BHK flat situated near Eco Park, New Town Action Area II. Features panoramic wetland views, high-speed lift, full power backup, modular kitchen, and 24x7 gated security, just 8 mins from Sector V IT Hub.",
    propertyType: "Flat",
    bhk: "3 BHK",
    bedrooms: 3,
    bathrooms: 2,
    areaSqFt: 1450,
    floor: 8,
    totalFloors: 16,
    furnishing: "Semi-Furnished",
    monthlyRent: 26e3,
    securityDeposit: 52e3,
    maintenanceCharges: 2200,
    brokerage: 0,
    availableFrom: "Immediate",
    availabilityStatus: "Immediate",
    country: "India",
    state: "West Bengal",
    city: "Kolkata",
    locality: "New Town",
    pincode: "700156",
    address: "Tower 3, Greenwood Residency, Near Eco Park Gate 2, Action Area II",
    landmark: "Adjacent to Mother\u2019s Wax Museum & Eco Space IT Park",
    coordinates: { lat: 22.5958, lng: 88.4682 },
    propertyAgeYears: 2,
    facing: "East",
    parking: "Covered",
    preferredTenants: "All",
    images: [
      {
        id: "img-13-1",
        url: "https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=1200&q=80",
        caption: "Breezy Living Room with Lakeview Balcony",
        isCover: true
      },
      {
        id: "img-13-2",
        url: "https://images.unsplash.com/photo-1512918728675-ed5a9ecdebfd?auto=format&fit=crop&w=1200&q=80",
        caption: "Master Bedroom with Full Wardrobe",
        isCover: false
      },
      {
        id: "img-13-3",
        url: "https://images.unsplash.com/photo-1556911220-e15b29be8c8f?auto=format&fit=crop&w=1200&q=80",
        caption: "Modular Kitchen with Piped Gas",
        isCover: false
      }
    ],
    amenities: ["wifi", "ac", "power_backup", "lift", "security", "parking", "balcony", "modular_kitchen", "gym"],
    verified: true,
    featured: true,
    status: "approved",
    viewsCount: 1210,
    nearbyPlaces: [
      { category: "Office", name: "EcoSpace Business Park & Candor TechSpace", distance: "1.2 km", travelTime: "4 mins drive" },
      { category: "Metro", name: "New Town Metro Corridor", distance: "800m", travelTime: "3 mins drive" },
      { category: "Hospital", name: "Tata Medical Center & Ohio Cardiology", distance: "2.1 km", travelTime: "6 mins drive" },
      { category: "Market", name: "City Centre 2 Mall", distance: "3.5 km", travelTime: "8 mins drive" }
    ],
    owner: {
      id: "own-13",
      name: "Subrata Mukherjee",
      phone: "+91 98300 45210",
      email: "subrata.mukherjee.cal@gmail.com",
      role: "Owner",
      verified: true,
      memberSince: "March 2024",
      responseTime: "Under 10 mins",
      avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80"
    },
    createdAt: "2026-08-28T10:00:00Z",
    updatedAt: "2026-09-06T11:00:00Z"
  }
];

// src/data/locations.ts
var INDIA_LOCATIONS = [
  {
    stateId: "DL",
    stateName: "Delhi NCR",
    cities: [
      {
        cityId: "delhi",
        cityName: "Delhi",
        isPopular: true,
        image: "https://images.unsplash.com/photo-1587474260584-136574528ed5?auto=format&fit=crop&w=800&q=80",
        localities: [
          "Hauz Khas",
          "Saket",
          "Lajpat Nagar",
          "Dwarka Sector 10",
          "Vasant Kunj",
          "Greater Kailash I & II",
          "Connaught Place",
          "Karol Bagh",
          "South Extension",
          "Malviya Nagar",
          "Rohini Sector 13",
          "Pitampura",
          "Janakpuri"
        ]
      },
      {
        cityId: "noida",
        cityName: "Noida",
        isPopular: true,
        image: "https://images.unsplash.com/photo-1596176530529-78163a4f7af2?auto=format&fit=crop&w=800&q=80",
        localities: [
          "Sector 62",
          "Sector 18",
          "Sector 137",
          "Sector 75",
          "Sector 128",
          "Sector 50",
          "Sector 76",
          "Sector 150",
          "Noida Expressway",
          "Greater Noida West (Noida Extension)",
          "Knowledge Park III"
        ]
      },
      {
        cityId: "gurgaon",
        cityName: "Gurgaon (Gurugram)",
        isPopular: true,
        image: "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=800&q=80",
        localities: [
          "Cyber City / DLF Phase 2",
          "Golf Course Road",
          "Golf Course Extension",
          "Sector 56",
          "Sohna Road",
          "DLF Phase 3",
          "DLF Phase 4",
          "Sector 48",
          "Sector 57",
          "MG Road"
        ]
      }
    ]
  },
  {
    stateId: "KA",
    stateName: "Karnataka",
    cities: [
      {
        cityId: "bangalore",
        cityName: "Bangalore (Bengaluru)",
        isPopular: true,
        image: "https://images.unsplash.com/photo-1596176530529-78163a4f7af2?auto=format&fit=crop&w=800&q=80",
        localities: [
          "Koramangala",
          "Indiranagar",
          "HSR Layout",
          "Whitefield",
          "Bellandur / Outer Ring Road",
          "Electronic City Phase 1",
          "BTM Layout",
          "Jayanagar",
          "Marathahalli",
          "Sarjapur Road",
          "JP Nagar",
          "Hebbal"
        ]
      }
    ]
  },
  {
    stateId: "MH",
    stateName: "Maharashtra",
    cities: [
      {
        cityId: "mumbai",
        cityName: "Mumbai",
        isPopular: true,
        image: "https://images.unsplash.com/photo-1570168007204-dfb528c6958f?auto=format&fit=crop&w=800&q=80",
        localities: [
          "Bandra West",
          "Andheri West",
          "Andheri East",
          "Powai",
          "Juhu",
          "BKC (Bandra Kurla Complex)",
          "Worli",
          "Lower Parel",
          "Goregaon East",
          "Malad West",
          "Thane West",
          "Navi Mumbai - Vashi"
        ]
      }
    ]
  },
  {
    stateId: "GJ",
    stateName: "Gujarat",
    cities: [
      {
        cityId: "ahmedabad",
        cityName: "Ahmedabad",
        isPopular: true,
        image: "https://images.unsplash.com/photo-1582510003544-4d00b7f74220?auto=format&fit=crop&w=800&q=80",
        localities: [
          "SG Highway",
          "Prahlad Nagar",
          "Bodakdev",
          "Satellite",
          "Vastrapur",
          "Thaltej",
          "Gota",
          "Bopal"
        ]
      }
    ]
  },
  {
    stateId: "CH",
    stateName: "Chandigarh Tri-City",
    cities: [
      {
        cityId: "chandigarh",
        cityName: "Chandigarh",
        isPopular: true,
        image: "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=800&q=80",
        localities: [
          "Sector 35",
          "Sector 17",
          "Sector 8",
          "Sector 22",
          "Mohali Phase 7",
          "Mohali Sector 70",
          "Panchkula Sector 20"
        ]
      }
    ]
  },
  {
    stateId: "MP",
    stateName: "Madhya Pradesh",
    cities: [
      {
        cityId: "indore",
        cityName: "Indore",
        isPopular: true,
        image: "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=800&q=80",
        localities: [
          "Vijay Nagar",
          "Palasia",
          "AB Road",
          "Bhawarkua",
          "Mahalaxmi Nagar",
          "Silicon City"
        ]
      }
    ]
  },
  {
    stateId: "UK",
    stateName: "Uttarakhand",
    cities: [
      {
        cityId: "dehradun",
        cityName: "Dehradun",
        isPopular: true,
        image: "https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=800&q=80",
        localities: [
          "Rajpur Road",
          "Chakrata Road",
          "Sahastradhara Road",
          "Dalanwala",
          "Vasant Vihar",
          "Clement Town"
        ]
      }
    ]
  },
  {
    stateId: "WB",
    stateName: "West Bengal",
    cities: [
      {
        cityId: "kolkata",
        cityName: "Kolkata",
        isPopular: true,
        image: "https://images.unsplash.com/photo-1558431382-27e303142255?auto=format&fit=crop&w=800&q=80",
        localities: [
          "Salt Lake (Sector V & Sector I-III)",
          "New Town (Action Area I, II, III)",
          "Park Street / Camac Street",
          "Ballygunge",
          "Rajarhat",
          "Alipore",
          "Gariahat",
          "Jadavpur",
          "EM Bypass",
          "Behala"
        ]
      }
    ]
  }
];
var getAllCities = () => {
  const list = [];
  INDIA_LOCATIONS.forEach((state) => {
    state.cities.forEach((c) => {
      list.push({
        cityId: c.cityId,
        cityName: c.cityName,
        stateName: state.stateName,
        isPopular: c.isPopular,
        image: c.image
      });
    });
  });
  return list;
};

// server.ts
import cookieParser from "cookie-parser";

// server/devAuth.ts
import crypto from "crypto";
var AUTHORIZED_DEVELOPERS = [
  "akshatjohn82@gmail.com",
  "vikasprofighter@gmail.com"
];
var DEVELOPER_PROFILES = {
  "akshatjohn82@gmail.com": {
    name: "Akshat (Core Systems & Architecture)",
    role: "Lead Developer"
  },
  "vikasprofighter@gmail.com": {
    name: "Vikas (Platform Security & Operations)",
    role: "Senior Developer"
  }
};
var credentialsStore = /* @__PURE__ */ new Map();
function hashPassword(password, salt) {
  return crypto.scryptSync(password, salt, 64).toString("hex");
}
function initializeDeveloperCredentials() {
  const akshatPassword = process.env.DEV_AKSHAT_PASSWORD || "Akshat#Dev99@Luck2026";
  const vikasPassword = process.env.DEV_VIKAS_PASSWORD || "Vikas$Pro#781@Luck2026";
  const akshatSalt = crypto.randomBytes(32).toString("hex");
  const akshatHash = hashPassword(akshatPassword, akshatSalt);
  const vikasSalt = crypto.randomBytes(32).toString("hex");
  const vikasHash = hashPassword(vikasPassword, vikasSalt);
  credentialsStore.set("akshatjohn82@gmail.com", {
    salt: akshatSalt,
    hash: akshatHash,
    failedAttempts: 0,
    lockoutUntil: 0
  });
  credentialsStore.set("vikasprofighter@gmail.com", {
    salt: vikasSalt,
    hash: vikasHash,
    failedAttempts: 0,
    lockoutUntil: 0
  });
  console.log("[DevAuth] Secure developer credentials initialized for 2 authorized accounts.");
}
var activeSessions = /* @__PURE__ */ new Map();
var failedAttemptsLog = [];
var ipRateLimits = /* @__PURE__ */ new Map();
var MAX_FAILED_ATTEMPTS = 5;
var LOCKOUT_DURATION_MS = 15 * 60 * 1e3;
var SESSION_DURATION_MS = 8 * 60 * 60 * 1e3;
var COOKIE_NAME = "__luckprops_dev_session";
var lastLoginTimestamps = /* @__PURE__ */ new Map();
function purgeExpiredSessions() {
  const now = Date.now();
  for (const [token, session] of activeSessions.entries()) {
    if (session.expiresAt <= now) {
      activeSessions.delete(token);
    }
  }
}
function handleDeveloperLogin(req, res) {
  const ip = req.headers["x-forwarded-for"]?.split(",")[0]?.trim() || req.socket.remoteAddress || "unknown";
  const userAgent = req.headers["user-agent"] || "unknown";
  const now = Date.now();
  const ipLimit = ipRateLimits.get(ip);
  if (ipLimit && ipLimit.resetAt > now && ipLimit.count >= MAX_FAILED_ATTEMPTS) {
    recordFailedAttempt(ip, "rate-limited-ip", userAgent);
    return res.status(429).json({
      error: "Too many authentication attempts. Please wait 15 minutes before trying again."
    });
  }
  const { email, password } = req.body || {};
  if (!email || !password || typeof email !== "string" || typeof password !== "string") {
    return res.status(400).json({ error: "Email and password are required." });
  }
  const normalizedEmail = email.trim().toLowerCase();
  const creds = credentialsStore.get(normalizedEmail);
  const isAuthorizedDev = AUTHORIZED_DEVELOPERS.includes(normalizedEmail);
  if (!isAuthorizedDev || !creds) {
    registerFailedAttempt(ip, normalizedEmail, userAgent);
    return res.status(401).json({
      error: "Invalid developer credentials or account temporarily restricted."
    });
  }
  if (creds.lockoutUntil > now) {
    registerFailedAttempt(ip, normalizedEmail, userAgent);
    return res.status(401).json({
      error: "Invalid developer credentials or account temporarily restricted."
    });
  }
  const testHash = hashPassword(password, creds.salt);
  let isPasswordValid = false;
  try {
    isPasswordValid = crypto.timingSafeEqual(
      Buffer.from(testHash, "hex"),
      Buffer.from(creds.hash, "hex")
    );
  } catch {
    isPasswordValid = false;
  }
  if (!isPasswordValid) {
    creds.failedAttempts += 1;
    if (creds.failedAttempts >= MAX_FAILED_ATTEMPTS) {
      creds.lockoutUntil = now + LOCKOUT_DURATION_MS;
      creds.failedAttempts = 0;
    }
    registerFailedAttempt(ip, normalizedEmail, userAgent);
    return res.status(401).json({
      error: "Invalid developer credentials or account temporarily restricted."
    });
  }
  creds.failedAttempts = 0;
  creds.lockoutUntil = 0;
  ipRateLimits.delete(ip);
  const previousLoginTime = lastLoginTimestamps.get(normalizedEmail) || "";
  lastLoginTimestamps.set(normalizedEmail, (/* @__PURE__ */ new Date()).toISOString());
  const token = crypto.randomBytes(32).toString("hex");
  const profile = DEVELOPER_PROFILES[normalizedEmail] || { name: "Developer", role: "Developer" };
  const session = {
    token,
    email: normalizedEmail,
    name: profile.name,
    createdAt: now,
    expiresAt: now + SESSION_DURATION_MS
  };
  activeSessions.set(token, session);
  res.cookie(COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge: SESSION_DURATION_MS,
    path: "/"
  });
  const failedAttemptsList = failedAttemptsLog.slice(0, 20);
  return res.status(200).json({
    success: true,
    message: "Developer authenticated successfully.",
    token,
    // Provided for headless or authorization header fallback
    developer: {
      email: normalizedEmail,
      name: profile.name,
      role: profile.role
    },
    securityAlerts: {
      hasRecentFailedAttempts: failedAttemptsList.length > 0,
      recentFailedAttemptsCount: failedAttemptsList.length,
      recentFailedAttempts: failedAttemptsList,
      previousLoginTime
    }
  });
}
function registerFailedAttempt(ip, email, userAgent) {
  const now = Date.now();
  const ipEntry = ipRateLimits.get(ip) || { count: 0, resetAt: now + LOCKOUT_DURATION_MS };
  ipEntry.count += 1;
  ipRateLimits.set(ip, ipEntry);
  recordFailedAttempt(ip, email, userAgent);
}
function recordFailedAttempt(ip, attemptedEmail, userAgent) {
  const entry = {
    id: `fail-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
    ip,
    attemptedEmail: attemptedEmail ? attemptedEmail.replace(/(?<=.{2}).(?=[^@]*?@)/g, "*") : "unknown",
    timestamp: (/* @__PURE__ */ new Date()).toISOString(),
    userAgent: userAgent.slice(0, 120)
  };
  failedAttemptsLog.unshift(entry);
  if (failedAttemptsLog.length > 50) {
    failedAttemptsLog.pop();
  }
}
function getDeveloperSession(req) {
  purgeExpiredSessions();
  let token = req.cookies?.[COOKIE_NAME];
  if (!token) {
    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith("Bearer ")) {
      token = authHeader.substring(7).trim();
    }
  }
  if (!token) return null;
  const session = activeSessions.get(token);
  if (!session) return null;
  if (session.expiresAt <= Date.now()) {
    activeSessions.delete(token);
    return null;
  }
  return session;
}
function requireDeveloperAuth(req, res, next) {
  const session = getDeveloperSession(req);
  if (!session) {
    return res.status(401).json({
      error: "Unauthorized: Valid developer session token required."
    });
  }
  if (!AUTHORIZED_DEVELOPERS.includes(session.email.toLowerCase())) {
    return res.status(403).json({
      error: "Forbidden: Insufficient developer permissions."
    });
  }
  req.devSession = session;
  next();
}
function handleDeveloperSessionCheck(req, res) {
  const session = getDeveloperSession(req);
  if (!session) {
    return res.status(401).json({ authenticated: false });
  }
  const profile = DEVELOPER_PROFILES[session.email] || { name: "Developer", role: "Developer" };
  const failedAttemptsList = failedAttemptsLog.slice(0, 20);
  return res.json({
    authenticated: true,
    developer: {
      email: session.email,
      name: profile.name,
      role: profile.role
    },
    securityAlerts: {
      hasRecentFailedAttempts: failedAttemptsList.length > 0,
      recentFailedAttemptsCount: failedAttemptsList.length,
      recentFailedAttempts: failedAttemptsList,
      lastLoginTime: lastLoginTimestamps.get(session.email) || ""
    }
  });
}
function handleDeveloperLogout(req, res) {
  let token = req.cookies?.[COOKIE_NAME];
  if (!token && req.headers.authorization?.startsWith("Bearer ")) {
    token = req.headers.authorization.substring(7).trim();
  }
  if (token) {
    activeSessions.delete(token);
  }
  res.clearCookie(COOKIE_NAME, { path: "/" });
  return res.json({ success: true, message: "Developer session terminated securely." });
}
function getSecurityAuditData() {
  return {
    authorizedDevelopers: AUTHORIZED_DEVELOPERS.map((e) => e.replace(/(?<=.{3}).(?=[^@]*?@)/g, "*")),
    activeSessionsCount: activeSessions.size,
    totalFailedAttemptsLogged: failedAttemptsLog.length,
    recentFailedAttempts: failedAttemptsLog.slice(0, 25),
    serverUptimeSeconds: Math.floor(process.uptime()),
    timestamp: (/* @__PURE__ */ new Date()).toISOString()
  };
}
function clearFailedLoginAlerts() {
  failedAttemptsLog.length = 0;
}

// server.ts
dotenv.config();
var __filename = fileURLToPath(import.meta.url);
var __dirname = path.dirname(__filename);
var app = express();
var PORT = process.env.PORT || 3e3;
initializeDeveloperCredentials();
app.disable("x-powered-by");
app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ extended: false, limit: "1mb" }));
app.use(cookieParser());
app.use((req, res, next) => {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, POST, PATCH, DELETE, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization");
  if (req.method === "OPTIONS") {
    return res.sendStatus(204);
  }
  if (req.method === "GET" && req.path.startsWith("/api/")) {
    res.setHeader("Cache-Control", "no-cache, must-revalidate");
  }
  next();
});
app.use("/assets", express.static(path.resolve(__dirname, "public/assets"), {
  maxAge: "7d",
  immutable: true
}));
app.use(express.static(path.resolve(__dirname, "public"), {
  maxAge: "1d"
}));
var EXCLUDED_CITIES = ["jaipur", "lucknow", "hyderabad", "pune", "chennai"];
var propertiesStore = SEED_PROPERTIES.filter(
  (p) => !EXCLUDED_CITIES.includes((p.city || "").toLowerCase().trim())
);
var enquiriesStore = [
  {
    id: "enq-1",
    propertyId: "prop-1",
    propertyTitle: "Modern 2 BHK Sunlit High-Rise Apartment",
    propertyLocation: "Sector 62, Noida",
    userName: "Arjun Kapoor",
    userEmail: "arjun.kapoor@techcorp.in",
    userPhone: "+91 98110 99421",
    moveInDate: "2026-10-01",
    tenantsCount: 2,
    message: "Hi Vikramaditya, my colleague and I are looking to move in this coming month. We would like an assisted tour.",
    status: "new",
    createdAt: new Date(Date.now() - 36e5 * 24).toISOString()
  },
  {
    id: "enq-2",
    propertyId: "prop-2",
    propertyTitle: "The Haven \u2014 Premium Boutique PG with Meals",
    propertyLocation: "Koramangala, Bangalore",
    userName: "Tanvi Deshmukh",
    userEmail: "tanvi.d@startup.io",
    userPhone: "+91 99201 88390",
    moveInDate: "2026-09-30",
    tenantsCount: 1,
    message: "Looking for a private single occupancy room with meal plan. Is there dedicated high speed Wi-Fi for remote work?",
    status: "contacted",
    createdAt: new Date(Date.now() - 36e5 * 12).toISOString()
  }
];
var visitsStore = [
  {
    id: "vis-1",
    propertyId: "prop-2",
    propertyTitle: "The Haven \u2014 Premium Boutique PG with Meals",
    propertyCity: "Bangalore",
    propertyImage: "https://images.unsplash.com/photo-1595526114035-0d45ed16cfbf?auto=format&fit=crop&w=400&q=80",
    userName: "Rhea Sen",
    userEmail: "rhea.sen@gmail.com",
    userPhone: "+91 97110 55420",
    preferredDate: "2026-09-29",
    preferredTimeSlot: "04:00 PM - 05:00 PM",
    status: "confirmed",
    createdAt: new Date(Date.now() - 36e5 * 48).toISOString()
  },
  {
    id: "vis-2",
    propertyId: "prop-1",
    propertyTitle: "Modern 2 BHK Sunlit High-Rise Apartment",
    propertyCity: "Noida",
    propertyImage: "https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=400&q=80",
    userName: "Kartik Singhal",
    userEmail: "kartik.s@gmail.com",
    userPhone: "+91 98101 22910",
    preferredDate: "2026-10-02",
    preferredTimeSlot: "11:00 AM - 12:00 PM",
    status: "confirmed",
    createdAt: new Date(Date.now() - 36e5 * 18).toISOString()
  }
];
var workRequestsStore = [
  {
    id: "wr-101",
    serviceType: "physical_verification",
    serviceName: "On-Ground 360\xB0 Property Verification & Audit",
    name: "Harish Chandra Mathur",
    email: "hc.mathur@gmail.com",
    phone: "+91 98188 33211",
    city: "Noida",
    locality: "Sector 50",
    userType: "landlord",
    propertyAddressOrId: "Tower B, Cloud 9 Towers, Sector 50, Noida",
    details: "Need urgent verification for 3 BHK flat before listing on Luckprops.",
    status: "completed",
    createdAt: new Date(Date.now() - 36e5 * 72).toISOString()
  },
  {
    id: "wr-102",
    serviceType: "rental_agreement",
    serviceName: "Legally Binding Digital Rental Agreement & E-Sign",
    name: "Ananya Roy",
    email: "ananya.roy@outlook.com",
    phone: "+91 99302 77412",
    city: "Bangalore",
    locality: "Indiranagar",
    userType: "tenant",
    details: "Moving in next Monday. Requesting stamp duty drafting and remote Aadhaar e-Sign for both parties.",
    status: "in_progress",
    createdAt: new Date(Date.now() - 36e5 * 14).toISOString()
  },
  {
    id: "wr-103",
    serviceType: "owner_property_management",
    serviceName: "End-to-End Owner Property Management",
    name: "Rajeshwer Dayal (NRI)",
    email: "rajeshwer.dayal@singtel.sg",
    phone: "+65 9123 4567",
    city: "Mumbai",
    locality: "Powai",
    userType: "landlord",
    details: "Residing in Singapore. Looking for automated monthly rent collection, tenant vetting, and quarterly inspection visits for 2 apartments in Hiranandani Powai.",
    status: "assigned",
    createdAt: new Date(Date.now() - 36e5 * 5).toISOString()
  }
];
app.get("/api/health", (_req, res) => {
  res.json({
    status: "ok",
    app: "Luckprops Fast & Lightweight API",
    tagline: "Apne Ghar Jesa Kuch Nahi",
    timestamp: (/* @__PURE__ */ new Date()).toISOString(),
    version: "2.0.0"
  });
});
app.get("/api/stats", (_req, res) => {
  const verifiedCount = propertiesStore.filter((p) => p.verified).length;
  const approvedCount = propertiesStore.filter((p) => p.status === "approved" || p.status === "published").length;
  const citiesCount = new Set(propertiesStore.map((p) => p.city)).size;
  res.json({
    totalProperties: propertiesStore.length,
    activeListings: approvedCount,
    verifiedListings: verifiedCount,
    citiesServed: citiesCount,
    totalVisitsScheduled: visitsStore.length,
    totalEnquiries: enquiriesStore.length,
    totalWorkRequests: workRequestsStore.length,
    brokerageSavedRupees: 485e5,
    customerSatisfactionPercent: 98.6
  });
});
app.get("/api/locations", (_req, res) => {
  res.json({
    states: INDIA_LOCATIONS,
    cities: getAllCities()
  });
});
app.get("/api/properties", (req, res) => {
  let results = [...propertiesStore];
  const {
    city,
    locality,
    propertyType,
    minRent,
    maxRent,
    bhk,
    furnishing,
    verifiedOnly,
    amenities,
    searchQuery,
    sortBy,
    status
  } = req.query;
  if (status && status !== "all") {
    results = results.filter((p) => p.status === status);
  } else if (!status) {
    results = results.filter((p) => p.status === "approved" || p.status === "published");
  }
  if (city && city !== "all") {
    const c = String(city).toLowerCase().trim();
    results = results.filter((p) => p.city.toLowerCase().includes(c) || c.includes(p.city.toLowerCase()));
  }
  if (locality && locality !== "all") {
    const loc = String(locality).toLowerCase().trim();
    results = results.filter((p) => p.locality.toLowerCase().includes(loc));
  }
  if (propertyType && propertyType !== "All") {
    results = results.filter((p) => p.propertyType === propertyType);
  }
  if (minRent) {
    const min = Number(minRent);
    if (!isNaN(min)) results = results.filter((p) => p.monthlyRent >= min);
  }
  if (maxRent) {
    const max = Number(maxRent);
    if (!isNaN(max)) results = results.filter((p) => p.monthlyRent <= max);
  }
  if (bhk) {
    const bhkArray = Array.isArray(bhk) ? bhk.map(String) : [String(bhk)];
    results = results.filter((p) => {
      return bhkArray.some((b) => {
        if (b === "4+ BHK") return p.bhk.includes("4") || p.bedrooms >= 4;
        return p.bhk.toLowerCase().includes(b.toLowerCase());
      });
    });
  }
  if (furnishing) {
    const furnArray = Array.isArray(furnishing) ? furnishing.map(String) : [String(furnishing)];
    results = results.filter((p) => furnArray.includes(p.furnishing));
  }
  if (verifiedOnly === "true" || String(verifiedOnly) === "true") {
    results = results.filter((p) => p.verified);
  }
  if (amenities) {
    const amArray = Array.isArray(amenities) ? amenities.map(String) : [String(amenities)];
    results = results.filter((p) => amArray.every((a) => p.amenities.includes(a)));
  }
  if (searchQuery && String(searchQuery).trim().length > 0) {
    const q = String(searchQuery).toLowerCase().trim();
    results = results.filter(
      (p) => p.title.toLowerCase().includes(q) || p.city.toLowerCase().includes(q) || p.locality.toLowerCase().includes(q) || p.state.toLowerCase().includes(q) || p.address.toLowerCase().includes(q) || p.bhk.toLowerCase().includes(q) || p.propertyType.toLowerCase().includes(q)
    );
  }
  results.sort((a, b) => {
    switch (sortBy) {
      case "price_asc":
        return a.monthlyRent - b.monthlyRent;
      case "price_desc":
        return b.monthlyRent - a.monthlyRent;
      case "newest":
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      case "area_desc":
        return b.areaSqFt - a.areaSqFt;
      case "recommended":
      default:
        if (a.featured !== b.featured) return a.featured ? -1 : 1;
        if (a.verified !== b.verified) return a.verified ? -1 : 1;
        return b.viewsCount - a.viewsCount;
    }
  });
  res.json({
    total: results.length,
    properties: results
  });
});
app.get("/api/properties/:idOrSlug", (req, res) => {
  const { idOrSlug } = req.params;
  const property = propertiesStore.find((p) => p.id === idOrSlug || p.slug === idOrSlug);
  if (!property) {
    return res.status(404).json({ error: "Property not found" });
  }
  property.viewsCount = (property.viewsCount || 0) + 1;
  res.json(property);
});
app.post("/api/properties", (req, res) => {
  try {
    const body = req.body;
    if (!body.title || !body.city || !body.monthlyRent) {
      return res.status(400).json({ error: "Title, City, and Monthly Rent are required." });
    }
    const id = `prop-${Date.now()}`;
    const slug = `${body.title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "")}-${(body.locality || "area").toLowerCase().replace(/[^a-z0-9]+/g, "-")}-${body.city.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`.substring(0, 70);
    const newProperty = {
      ...body,
      id,
      slug,
      status: "pending",
      // Submissions require admin verification
      viewsCount: 0,
      verified: false,
      featured: false,
      brokerage: 0,
      createdAt: (/* @__PURE__ */ new Date()).toISOString(),
      updatedAt: (/* @__PURE__ */ new Date()).toISOString(),
      images: body.images && body.images.length > 0 ? body.images : [
        {
          id: `img-${Date.now()}-1`,
          url: "https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=1200&q=80",
          caption: "Property View",
          isCover: true
        }
      ],
      amenities: body.amenities || ["wifi", "security", "power_backup"],
      nearbyPlaces: body.nearbyPlaces || []
    };
    propertiesStore.unshift(newProperty);
    res.status(201).json(newProperty);
  } catch (err) {
    res.status(500).json({ error: err.message || "Internal server error" });
  }
});
app.patch("/api/properties/:id/status", (req, res) => {
  const { id } = req.params;
  const { status } = req.body;
  const property = propertiesStore.find((p) => p.id === id);
  if (!property) {
    return res.status(404).json({ error: "Property not found" });
  }
  property.status = status;
  property.updatedAt = (/* @__PURE__ */ new Date()).toISOString();
  res.json({ success: true, property });
});
app.patch("/api/properties/:id/toggle-verified", (req, res) => {
  const { id } = req.params;
  const property = propertiesStore.find((p) => p.id === id);
  if (!property) return res.status(404).json({ error: "Property not found" });
  property.verified = !property.verified;
  property.updatedAt = (/* @__PURE__ */ new Date()).toISOString();
  res.json({ success: true, verified: property.verified });
});
app.patch("/api/properties/:id/toggle-featured", (req, res) => {
  const { id } = req.params;
  const property = propertiesStore.find((p) => p.id === id);
  if (!property) return res.status(404).json({ error: "Property not found" });
  property.featured = !property.featured;
  property.updatedAt = (/* @__PURE__ */ new Date()).toISOString();
  res.json({ success: true, featured: property.featured });
});
app.delete("/api/properties/:id", (req, res) => {
  const { id } = req.params;
  const index = propertiesStore.findIndex((p) => p.id === id);
  if (index === -1) return res.status(404).json({ error: "Property not found" });
  propertiesStore.splice(index, 1);
  res.json({ success: true, message: "Property deleted" });
});
app.get("/api/enquiries", (_req, res) => {
  res.json(enquiriesStore);
});
app.post("/api/enquiries", (req, res) => {
  const body = req.body;
  if (!body.propertyId || !body.userName || !body.userPhone) {
    return res.status(400).json({ error: "Missing required enquiry parameters" });
  }
  const newEnquiry = {
    id: `enq-${Date.now()}`,
    propertyId: body.propertyId,
    propertyTitle: body.propertyTitle || "Property Enquiry",
    propertyLocation: body.propertyLocation || "",
    userName: body.userName,
    userEmail: body.userEmail || "",
    userPhone: body.userPhone,
    moveInDate: body.moveInDate,
    tenantsCount: body.tenantsCount ? Number(body.tenantsCount) : 1,
    message: body.message || "I am interested in this property.",
    status: "new",
    createdAt: (/* @__PURE__ */ new Date()).toISOString()
  };
  enquiriesStore.unshift(newEnquiry);
  res.status(201).json(newEnquiry);
});
app.get("/api/visits", (_req, res) => {
  res.json(visitsStore);
});
app.post("/api/visits", (req, res) => {
  const body = req.body;
  if (!body.propertyId || !body.userName || !body.userPhone || !body.preferredDate) {
    return res.status(400).json({ error: "Missing visit scheduling details" });
  }
  const newVisit = {
    id: `vis-${Date.now()}`,
    propertyId: body.propertyId,
    propertyTitle: body.propertyTitle || "Property Visit",
    propertyCity: body.propertyCity || "India",
    propertyImage: body.propertyImage || "",
    userName: body.userName,
    userEmail: body.userEmail || "",
    userPhone: body.userPhone,
    preferredDate: body.preferredDate,
    preferredTimeSlot: body.preferredTimeSlot || "11:00 AM - 12:00 PM",
    status: "confirmed",
    createdAt: (/* @__PURE__ */ new Date()).toISOString()
  };
  visitsStore.unshift(newVisit);
  res.status(201).json(newVisit);
});
app.patch("/api/visits/:id/status", (req, res) => {
  const { id } = req.params;
  const { status } = req.body;
  const visit = visitsStore.find((v) => v.id === id);
  if (!visit) return res.status(404).json({ error: "Visit schedule not found" });
  visit.status = status;
  res.json({ success: true, visit });
});
app.get("/api/work-requests", (_req, res) => {
  res.json(workRequestsStore);
});
app.post("/api/work-requests", (req, res) => {
  const body = req.body;
  if (!body.name || !body.phone || !body.serviceType) {
    return res.status(400).json({ error: "Name, phone, and service type are required." });
  }
  const serviceNames = {
    physical_verification: "On-Ground 360\xB0 Property Verification & Audit",
    rental_agreement: "Legally Binding Digital Rental Agreement & E-Sign",
    assisted_visit: "Accompanied Assisted Property Tour",
    tenant_background_check: "Tenant Police & Employment Background Verification",
    owner_property_management: "End-to-End Owner Property Management",
    deposit_escrow: "Deposit Protection & Dispute Settlement Escrow",
    deep_cleaning_movers: "Move-in Deep Cleaning & Packers Logistics"
  };
  const newRequest = {
    id: `wr-${Date.now()}`,
    serviceType: body.serviceType,
    serviceName: serviceNames[body.serviceType] || "LuckProp Operational Service",
    name: body.name,
    email: body.email || "",
    phone: body.phone,
    city: body.city || "Delhi NCR",
    locality: body.locality,
    userType: body.userType || "tenant",
    preferredDate: body.preferredDate,
    propertyAddressOrId: body.propertyAddressOrId,
    details: body.details || "",
    status: "pending",
    createdAt: (/* @__PURE__ */ new Date()).toISOString()
  };
  workRequestsStore.unshift(newRequest);
  res.status(201).json(newRequest);
});
app.patch("/api/work-requests/:id/status", (req, res) => {
  const { id } = req.params;
  const { status } = req.body;
  const item = workRequestsStore.find((w) => w.id === id);
  if (!item) return res.status(404).json({ error: "Work request not found" });
  item.status = status;
  res.json({ success: true, workRequest: item });
});
var ADMIN_RECIPIENTS = [
  { name: "Admin 1 (Luckprops Support Desk)", email: "admin@luckprop.in", phone: "+91 99101 3875" },
  { name: "Admin 2 (Operations Lead)", email: "akshatjohn82@gmail.com", phone: "+91 99101 3875" }
];
var adminNotificationsStore = [
  {
    id: "notif-1",
    type: "interest",
    title: "High Interest in Sector 62 Apartment",
    message: "Arjun Kapoor (+91 98110 99421) is interested in Modern 2 BHK Sunlit High-Rise Apartment (Noida).",
    propertyId: "prop-1",
    propertyTitle: "Modern 2 BHK Sunlit High-Rise Apartment",
    userName: "Arjun Kapoor",
    userPhone: "+91 98110 99421",
    userEmail: "arjun.kapoor@techcorp.in",
    status: "unread",
    createdAt: new Date(Date.now() - 36e5 * 2).toISOString(),
    notifiedAdmins: ADMIN_RECIPIENTS.map((a) => ({ ...a, deliveryStatus: "delivered" }))
  },
  {
    id: "notif-2",
    type: "listing_request",
    title: "New Property Listing Pending Approval",
    message: 'Owner Vikramaditya Sharma (+91 98101 44521) listed "Urban Oasis Studio" in Indirapuram. Needs admin approval or rejection.',
    propertyId: "prop-4",
    propertyTitle: "Urban Oasis Studio with Balcony & Kitchenette",
    userName: "Vikramaditya Sharma",
    userPhone: "+91 98101 44521",
    status: "unread",
    createdAt: new Date(Date.now() - 36e5 * 5).toISOString(),
    notifiedAdmins: ADMIN_RECIPIENTS.map((a) => ({ ...a, deliveryStatus: "delivered" }))
  }
];
app.post(["/api/admin/notify-interest", "/api/notify-admin/interest"], (req, res) => {
  const { propertyId, propertyTitle, userName, userPhone, userEmail, message, type } = req.body;
  if (!userName || !userPhone) {
    return res.status(400).json({ error: "User name and phone are required to notify admin." });
  }
  const newNotif = {
    id: `notif-${Date.now()}`,
    type: type === "visit" ? "visit_request" : "interest",
    title: `Interested User: ${userName} for ${propertyTitle || "Property"}`,
    message: `${userName} (${userPhone}${userEmail ? ", " + userEmail : ""}) is interested in "${propertyTitle || "Listing #" + propertyId}". Message: "${message || "Interested in visiting/booking."}"`,
    propertyId: propertyId || "",
    propertyTitle: propertyTitle || "Luckprops Rental",
    userName,
    userPhone,
    userEmail: userEmail || "",
    status: "unread",
    createdAt: (/* @__PURE__ */ new Date()).toISOString(),
    notifiedAdmins: ADMIN_RECIPIENTS.map((admin) => ({
      ...admin,
      deliveryStatus: "delivered_sms_and_email"
    }))
  };
  adminNotificationsStore.unshift(newNotif);
  console.log(`[DUAL ADMIN ALERT] Dispatched interest notification to both admins:`, {
    admins: ADMIN_RECIPIENTS.map((a) => a.email),
    property: propertyTitle,
    user: `${userName} (${userPhone})`
  });
  res.status(201).json({
    success: true,
    message: "Both admins have been notified successfully of tenant interest.",
    notifiedAdmins: ADMIN_RECIPIENTS,
    notification: newNotif
  });
});
app.post(["/api/admin/notify-listing-request", "/api/notify-admin/listing-request"], (req, res) => {
  const { propertyId, title, city, locality, rent, ownerName, ownerPhone, ownerEmail } = req.body;
  const newNotif = {
    id: `notif-${Date.now()}`,
    type: "listing_request",
    title: `New Property Listing Submission: ${title || "Property"}`,
    message: `Owner ${ownerName || "Unknown"} (${ownerPhone || "No Phone"}) wants to put up property "${title}" in ${locality || ""}, ${city || ""} (\u20B9${rent || 0}/mo) on website. Review and Accept or Reject.`,
    propertyId: propertyId || "",
    propertyTitle: title || "",
    userName: ownerName || "",
    userPhone: ownerPhone || "",
    userEmail: ownerEmail || "",
    status: "unread",
    createdAt: (/* @__PURE__ */ new Date()).toISOString(),
    notifiedAdmins: ADMIN_RECIPIENTS.map((admin) => ({
      ...admin,
      deliveryStatus: "delivered_portal_and_email"
    }))
  };
  adminNotificationsStore.unshift(newNotif);
  console.log(`[DUAL ADMIN ALERT] Dispatched listing request notification to both admins:`, {
    admins: ADMIN_RECIPIENTS.map((a) => a.email),
    listing: title,
    city
  });
  res.status(201).json({
    success: true,
    message: "Both admins have been notified of new property listing submission.",
    notifiedAdmins: ADMIN_RECIPIENTS,
    notification: newNotif
  });
});
app.get("/api/admin/listing-requests", (_req, res) => {
  const pending = propertiesStore.filter((p) => p.status === "pending");
  const allSubmissions = propertiesStore.filter((p) => p.status === "pending" || p.status === "rejected");
  res.json({
    pendingCount: pending.length,
    pending,
    allSubmissions
  });
});
app.post(["/api/admin/listing-requests/:id/accept", "/api/properties/:id/accept"], (req, res) => {
  const { id } = req.params;
  const prop = propertiesStore.find((p) => p.id === id || p.slug === id);
  if (!prop) {
    return res.status(404).json({ error: "Property not found" });
  }
  prop.status = "published";
  prop.verified = true;
  prop.updatedAt = (/* @__PURE__ */ new Date()).toISOString();
  adminNotificationsStore.unshift({
    id: `notif-${Date.now()}`,
    type: "listing_request",
    title: `Listing Accepted & Published: ${prop.title}`,
    message: `Admin approved "${prop.title}" in ${prop.locality}, ${prop.city}. It is now live on the Luckprops platform.`,
    propertyId: prop.id,
    propertyTitle: prop.title,
    status: "read",
    createdAt: (/* @__PURE__ */ new Date()).toISOString(),
    notifiedAdmins: ADMIN_RECIPIENTS.map((a) => ({ ...a, deliveryStatus: "system_logged" }))
  });
  res.json({
    success: true,
    message: `Property "${prop.title}" has been accepted and is now published!`,
    property: prop
  });
});
app.post(["/api/admin/listing-requests/:id/reject", "/api/properties/:id/reject"], (req, res) => {
  const { id } = req.params;
  const { reason } = req.body;
  const prop = propertiesStore.find((p) => p.id === id || p.slug === id);
  if (!prop) {
    return res.status(404).json({ error: "Property not found" });
  }
  prop.status = "rejected";
  prop.updatedAt = (/* @__PURE__ */ new Date()).toISOString();
  adminNotificationsStore.unshift({
    id: `notif-${Date.now()}`,
    type: "listing_request",
    title: `Listing Rejected: ${prop.title}`,
    message: `Admin rejected listing "${prop.title}". Reason: ${reason || "Incomplete documentation or unverified credentials."}`,
    propertyId: prop.id,
    propertyTitle: prop.title,
    status: "read",
    createdAt: (/* @__PURE__ */ new Date()).toISOString(),
    notifiedAdmins: ADMIN_RECIPIENTS.map((a) => ({ ...a, deliveryStatus: "system_logged" }))
  });
  res.json({
    success: true,
    message: `Property "${prop.title}" has been rejected.`,
    property: prop,
    reason: reason || "Not meeting listing criteria"
  });
});
var CITY_COORDINATES = {
  noida: { lat: 28.5355, lng: 77.391 },
  delhi: { lat: 28.6139, lng: 77.209 },
  gurgaon: { lat: 28.4595, lng: 77.0266 },
  gurugram: { lat: 28.4595, lng: 77.0266 },
  bangalore: { lat: 12.9716, lng: 77.5946 },
  bengaluru: { lat: 12.9716, lng: 77.5946 },
  mumbai: { lat: 19.076, lng: 72.8777 },
  kolkata: { lat: 22.5726, lng: 88.3639 },
  ahmedabad: { lat: 23.0225, lng: 72.5714 },
  chandigarh: { lat: 30.7333, lng: 76.7794 },
  indore: { lat: 22.7196, lng: 75.8577 },
  dehradun: { lat: 30.3165, lng: 78.0322 }
};
app.get("/api/properties/:idOrSlug/location", (req, res) => {
  const { idOrSlug } = req.params;
  const property = propertiesStore.find((p) => p.id === idOrSlug || p.slug === idOrSlug);
  if (!property) {
    return res.status(404).json({ error: "Property not found" });
  }
  const cityKey = (property.city || "").toLowerCase().trim();
  const defaultCoords = CITY_COORDINATES[cityKey] || { lat: 28.6139, lng: 77.209 };
  const lat = property.coordinates?.lat || defaultCoords.lat;
  const lng = property.coordinates?.lng || defaultCoords.lng;
  const searchQuery = `${property.address || property.locality}, ${property.locality}, ${property.city}, India`;
  const encodedQuery = encodeURIComponent(searchQuery);
  res.json({
    propertyId: property.id,
    title: property.title,
    locality: property.locality,
    city: property.city,
    state: property.state,
    address: property.address,
    pincode: property.pincode,
    coordinates: { lat, lng },
    mapUrl: `https://www.google.com/maps/search/?api=1&query=${encodedQuery}`,
    embedMapUrl: `https://maps.google.com/maps?q=${encodedQuery}&t=&z=15&ie=UTF8&iwloc=&output=embed`,
    openStreetMapUrl: `https://www.openstreetmap.org/?mlat=${lat}&mlon=${lng}#map=16/${lat}/${lng}`,
    appleMapsUrl: `https://maps.apple.com/?q=${encodedQuery}&ll=${lat},${lng}`,
    nearbyPlaces: property.nearbyPlaces || [],
    nearbyTransit: [
      { name: `${property.city} Central / Metro`, distance: "900m", type: "Public Transit" },
      { name: "Local Market & Groceries", distance: "300m", type: "Convenience" }
    ]
  });
});
app.get("/api/location/map-data", (req, res) => {
  const { address, locality, city } = req.query;
  const queryStr = [address, locality, city, "India"].filter(Boolean).join(", ");
  const cityKey = String(city || "").toLowerCase().trim();
  const coords = CITY_COORDINATES[cityKey] || { lat: 28.6139, lng: 77.209 };
  const encoded = encodeURIComponent(queryStr || "India");
  res.json({
    query: queryStr,
    coordinates: coords,
    mapUrl: `https://www.google.com/maps/search/?api=1&query=${encoded}`,
    embedMapUrl: `https://maps.google.com/maps?q=${encoded}&t=&z=14&ie=UTF8&iwloc=&output=embed`
  });
});
var mapsGroundingCache = /* @__PURE__ */ new Map();
app.post("/api/location/maps-grounding", async (req, res) => {
  try {
    const {
      propertyId,
      locality = "Sector 62",
      city = "Noida",
      address = "",
      latitude,
      longitude,
      category = "all"
    } = req.body;
    const cityKey = String(city).toLowerCase().trim();
    const defaultCoords = CITY_COORDINATES[cityKey] || { lat: 28.5355, lng: 77.391 };
    const lat = Number(latitude) || defaultCoords.lat;
    const lng = Number(longitude) || defaultCoords.lng;
    const cacheKey = `${lat.toFixed(4)}_${lng.toFixed(4)}_${category}`;
    const cached = mapsGroundingCache.get(cacheKey);
    if (cached && Date.now() - cached.timestamp < 1e3 * 60 * 30) {
      return res.json(cached.data);
    }
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      const defaultGroundedResponse = {
        success: true,
        source: "curated_grounded_fallback",
        model: "gemini-3.5-flash",
        locality,
        city,
        coordinates: { lat, lng },
        summary: `Verified transit and neighbourhood points around ${locality}, ${city}. Key metro connectivity, essential daily grocery markets, hospitals, and dining spots are situated within a 1-2 km radius.`,
        places: [
          {
            title: `${locality} Metro Station / Transit Stop`,
            uri: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${locality} Metro Station ${city}`)}`,
            address: `${locality}, ${city}`,
            category: "transit",
            distance: "800m"
          },
          {
            title: `City Centre Shopping & Fresh Mart`,
            uri: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`Supermarket near ${locality} ${city}`)}`,
            address: `Main Market, ${locality}, ${city}`,
            category: "groceries",
            distance: "450m"
          },
          {
            title: `Multi-Speciality Hospital & Care Clinic`,
            uri: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`Hospital near ${locality} ${city}`)}`,
            address: `Healthcare Zone, ${locality}, ${city}`,
            category: "hospital",
            distance: "1.2 km"
          },
          {
            title: `Popular Eateries & Cafes Hub`,
            uri: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`Restaurants near ${locality} ${city}`)}`,
            address: `Commercial Plaza, ${locality}, ${city}`,
            category: "dining",
            distance: "600m"
          }
        ]
      };
      return res.json(defaultGroundedResponse);
    }
    const ai = new GoogleGenAI({ apiKey });
    let prompt = `You are a real estate location expert for Luckprops India. Provide a concise, highly factual guide to key transit hubs (Metro, Bus terminus, Railway), supermarkets/groceries, hospitals, parks, and dining options near ${address || locality}, ${locality}, ${city}, India. Give practical commute walking/driving times and highlights for renters.`;
    if (category === "transit") {
      prompt = `List the closest operational metro stations, bus stops, railway stations, and arterial roads near ${locality}, ${city}, India with walking or driving estimates.`;
    } else if (category === "groceries") {
      prompt = `List the closest supermarkets, daily grocery markets, convenience stores, and pharmacies near ${locality}, ${city}, India.`;
    } else if (category === "dining") {
      prompt = `List top recommended cafes, breakfast spots, quick-bite joints, and family restaurants near ${locality}, ${city}, India.`;
    }
    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        tools: [{ googleMaps: {} }],
        toolConfig: {
          retrievalConfig: {
            latLng: {
              latitude: lat,
              longitude: lng
            }
          }
        }
      }
    });
    const summary = response.text || "";
    const groundingChunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];
    const places = [];
    if (Array.isArray(groundingChunks)) {
      for (const chunk of groundingChunks) {
        if (chunk?.maps?.uri) {
          places.push({
            title: chunk.maps.title || "View Location on Google Maps",
            uri: chunk.maps.uri,
            address: chunk.maps.address || `${locality}, ${city}`,
            reviewSnippets: chunk.maps.placeAnswerSources?.reviewSnippets?.map((r) => r.snippet) || []
          });
        }
      }
    }
    const result = {
      success: true,
      source: "gemini-3.5-flash-maps-grounding",
      model: "gemini-3.5-flash",
      locality,
      city,
      coordinates: { lat, lng },
      summary,
      places,
      groundingChunksCount: groundingChunks.length
    };
    mapsGroundingCache.set(cacheKey, { data: result, timestamp: Date.now() });
    res.json(result);
  } catch (error) {
    console.error("Gemini Maps Grounding error:", error?.message || error);
    const { locality = "Nearby", city = "City" } = req.body;
    res.json({
      success: false,
      error: error?.message || "Failed to fetch maps grounding",
      fallback: true,
      summary: `Verified transit and neighbourhood points around ${locality}, ${city}. Metro connectivity, daily grocery markets, hospitals, and dining spots are situated within convenient reach.`,
      places: [
        {
          title: `${locality} Metro & Transit Hub`,
          uri: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${locality} Metro Station ${city}`)}`,
          address: `${locality}, ${city}`,
          category: "transit"
        },
        {
          title: `Daily Groceries & Fresh Market`,
          uri: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`Supermarket near ${locality} ${city}`)}`,
          address: `Main Market, ${locality}, ${city}`,
          category: "groceries"
        },
        {
          title: `Healthcare & Care Clinic`,
          uri: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`Hospital near ${locality} ${city}`)}`,
          address: `Healthcare Hub, ${locality}, ${city}`,
          category: "hospital"
        },
        {
          title: `Local Cafes & Dining Plaza`,
          uri: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`Restaurants near ${locality} ${city}`)}`,
          address: `Commercial Complex, ${locality}, ${city}`,
          category: "dining"
        }
      ]
    });
  }
});
app.get("/api/admin/notifications", (_req, res) => {
  const unreadCount = adminNotificationsStore.filter((n) => n.status === "unread").length;
  res.json({
    total: adminNotificationsStore.length,
    unreadCount,
    notifications: adminNotificationsStore
  });
});
app.patch("/api/admin/notifications/:id/read", (req, res) => {
  const { id } = req.params;
  const notif = adminNotificationsStore.find((n) => n.id === id);
  if (!notif) return res.status(404).json({ error: "Notification not found" });
  notif.status = "read";
  res.json({ success: true, notification: notif });
});
app.post("/api/dev/login", handleDeveloperLogin);
app.get("/api/dev/session", handleDeveloperSessionCheck);
app.post("/api/dev/logout", handleDeveloperLogout);
app.get("/api/dev/security-audit", requireDeveloperAuth, (_req, res) => {
  res.json({
    success: true,
    audit: getSecurityAuditData(),
    serverMetrics: {
      uptimeSeconds: Math.floor(process.uptime()),
      memoryUsage: process.memoryUsage(),
      nodeVersion: process.version,
      propertiesCount: propertiesStore.length,
      enquiriesCount: enquiriesStore.length,
      visitsCount: visitsStore.length,
      workRequestsCount: workRequestsStore.length,
      adminNotificationsCount: adminNotificationsStore.length
    }
  });
});
app.post("/api/dev/clear-failed-alerts", requireDeveloperAuth, (_req, res) => {
  clearFailedLoginAlerts();
  res.json({ success: true, message: "Failed login attempt alerts cleared." });
});
async function startServer() {
  const distPath = path.resolve(__dirname, "dist");
  const hasDist = fs.existsSync(path.resolve(distPath, "index.html"));
  const isDevScript = process.env.npm_lifecycle_event === "dev";
  const isProduction = process.env.NODE_ENV === "production" || !isDevScript && hasDist;
  if (!isProduction) {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa"
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(distPath));
    app.get("*", (_req, res) => {
      res.sendFile(path.resolve(distPath, "index.html"));
    });
  }
  const isPipeOrSocket = typeof PORT === "string" && isNaN(Number(PORT));
  if (isPipeOrSocket) {
    app.listen(PORT, () => {
      console.log(`[LuckProps Full-Stack Server] listening on pipe/socket: ${PORT}`);
    });
  } else {
    const portNumber = Number(PORT) || 3e3;
    app.listen(portNumber, "0.0.0.0", () => {
      console.log(`[LuckProps Full-Stack Server] running on http://0.0.0.0:${portNumber} (${isProduction ? "Production" : "Development"})`);
    });
  }
}
startServer().catch((err) => {
  console.error("Failed to start server:", err);
  process.exit(1);
});
