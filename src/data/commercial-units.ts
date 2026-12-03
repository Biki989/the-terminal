import floorplan from "./floorplan.json";

export interface CommercialUnit {
  unitId: string;
  objectName: string;
  title: string;
  zone: string;
  floor: string;
  dimensionsM: string;
  areaSqM: number;
  areaSqFt: number;
  availability: "Available for Concept Enquiry" | "Priority Corner Showcase";
  recommendedUse: string;
  utilitySpecs: string[];
  frontageM: number;
  image: string;
  position: [number, number, number];
  nodeId: string;
  cameraPosition: [number, number, number];
  cameraTarget: [number, number, number];
  isIllustrative: true;
}

const VACANT_SPECS = [
  {
    title: "West Arcade North Corner Kiosk",
    recommendedUse: "Artisanal Gelato, Cold-Pressed Juice, or Gourmet Grab & Go",
    utilitySpecs: ["3-Phase 18 kW Power", "Chilled Water & Drain Point", "Direct West Arcade Visibility"],
    areaSqM: 28,
    areaSqFt: 300,
    frontageM: 4.2,
    availability: "Available for Concept Enquiry" as const,
  },
  {
    title: "East Atrium Gallery Storefront",
    recommendedUse: "Flagship Bistro, Specialty Bakery, or Boutique Lifestyle Retail",
    utilitySpecs: ["3-Phase 32 kW Power", "Commercial Exhaust Shaft Ready", "Grease Trap & Dual Sink Tie-In"],
    areaSqM: 42,
    areaSqFt: 452,
    frontageM: 5.5,
    availability: "Priority Corner Showcase" as const,
  },
  {
    title: "Central Concourse Atrium Pavilion",
    recommendedUse: "All-Day Tapas Counter, Craft Roastery, or Dessert Bar",
    utilitySpecs: ["Dual-Side Island Counter", "3-Phase 24 kW Power", "Under-Slab Plumbing Provision"],
    areaSqM: 36,
    areaSqFt: 388,
    frontageM: 4.8,
    availability: "Priority Corner Showcase" as const,
  },
  {
    title: "East Concourse Late-Night Counter",
    recommendedUse: "Regional Street Kitchen, Bubble Tea, or Midnight Savoury Bar",
    utilitySpecs: ["3-Phase 25 kW Power", "Dedicated Vent Duct Provision", "24×7 Climate Zone Access"],
    areaSqM: 34,
    areaSqFt: 366,
    frontageM: 4.5,
    availability: "Available for Concept Enquiry" as const,
  },
  {
    title: "North Culinary Anchor Flagship",
    recommendedUse: "Full-Kitchen Destination Restaurant or Experiential Brand Lounge",
    utilitySpecs: ["3-Phase 48 kW Heavy Load", "High-CFM Hood & Make-Up Air", "Back-of-House Prep Bay & Gas Bank Ready"],
    areaSqM: 64,
    areaSqFt: 689,
    frontageM: 6.4,
    availability: "Priority Corner Showcase" as const,
  },
];

const vacantUnits = floorplan.units.filter((u) => u.kind === "vacant");

export const COMMERCIAL_UNITS: CommercialUnit[] = vacantUnits.map((unit, idx) => {
  const spec = VACANT_SPECS[idx % VACANT_SPECS.length];
  return {
    unitId: unit.unitId,
    objectName: unit.objectName,
    title: spec.title,
    zone: unit.zone,
    floor: unit.floor,
    dimensionsM: `${unit.size[0]}m × ${unit.size[2]}m (conceptual module)`,
    areaSqM: spec.areaSqM,
    areaSqFt: spec.areaSqFt,
    availability: spec.availability,
    recommendedUse: spec.recommendedUse,
    utilitySpecs: spec.utilitySpecs,
    frontageM: spec.frontageM,
    image: "/media/architecture/terminal-aubergine-atrium.jpg",
    position: unit.position as [number, number, number],
    nodeId: unit.nodeId,
    cameraPosition: unit.cameraPosition as [number, number, number],
    cameraTarget: unit.cameraTarget as [number, number, number],
    isIllustrative: true,
  };
});
