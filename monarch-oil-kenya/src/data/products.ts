export interface PackagingOption {
  size: string;
  priceKES: number;
}

export interface Product {
  id: string;
  name: string;
  category: 'engine' | 'hydraulic' | 'drivetrain' | 'industrial' | 'grease' | 'specialty';
  model: string;
  viscosity: string;
  standards: string;
  application: string;
  description: string;
  imagePath?: string;
  options: PackagingOption[];
}

export const initialProducts: Product[] = [
  // 1. GEAR OILS
  {
    id: "gear-gl5-85w90",
    name: "Uni-Power Heavy Duty Gear Oil GL-5 85W-90",
    category: "drivetrain",
    model: "GL-5 85W-90",
    viscosity: "85W-90",
    standards: "API GL-5 • Extreme Pressure",
    application: "Heavy construction machinery differentials, rear axles, and final drives",
    description: "Formulated for high torque and severe shock loads in hot quarry conditions.",
    options: [
      { size: "18L Pail", priceKES: 9100 },
      { size: "200L Steel Drum", priceKES: 92000 }
    ]
  },

  // 2. HYDRAULIC OILS
  {
    id: "hydraulic-hm-68",
    name: "High Pressure Anti-Wear Hydraulic Oil HM 68#",
    category: "hydraulic",
    model: "HM 68#",
    viscosity: "ISO VG 68#",
    standards: "HM Anti-Wear • DIN 51524-2 • Denison HF-0",
    application: "High-pressure hydraulic excavators, loaders, and stationary systems",
    description: "Superior anti-wear protection preventing pump valve seizure in hot Kenyan conditions.",
    options: [
      { size: "18L Pail", priceKES: 8600 },
      { size: "200L Steel Drum", priceKES: 86000 }
    ]
  },
  {
    id: "hydraulic-hm-46",
    name: "High Pressure Anti-Wear Hydraulic Oil HM 46#",
    category: "hydraulic",
    model: "HM 46#",
    viscosity: "ISO VG 46#",
    standards: "HM Anti-Wear • Rapid Demulsibility",
    application: "Hydraulic systems requiring lighter viscosity 46# anti-wear fluid",
    description: "Rapid air release and excellent demulsibility to protect hydraulic pumps.",
    options: [
      { size: "18L Pail", priceKES: 8400 },
      { size: "200L Steel Drum", priceKES: 84000 }
    ]
  },

  // 3. HIGH TBN DIESEL ENGINE OILS
  {
    id: "engine-ci4-15w40",
    name: "Uni-Power High TBN Diesel Engine Oil CI-4 15W-40",
    category: "engine",
    model: "CI-4 15W-40",
    viscosity: "15W-40",
    standards: "API CI-4 • High TBN • Cat ECF-2 • Cummins",
    application: "Heavy excavators, tippers, generators, and earthmoving machinery",
    description: "High Base Number formula neutralizing corrosive acids from high-sulfur diesel fuel.",
    options: [
      { size: "18L Pail", priceKES: 9300 },
      { size: "200L Steel Drum", priceKES: 93000 }
    ]
  },
  {
    id: "engine-ci4-20w50",
    name: "Uni-Power High TBN Diesel Engine Oil CI-4 20W-50",
    category: "engine",
    model: "CI-4 20W-50",
    viscosity: "20W-50",
    standards: "API CI-4 • High Viscosity TBN",
    application: "Heavy diesel engines operating under intense ambient heat and quarry dust",
    description: "Higher viscosity grade maintaining strong protective oil film under non-stop heavy load.",
    options: [
      { size: "18L Pail", priceKES: 9400 },
      { size: "200L Steel Drum", priceKES: 94000 }
    ]
  },

  // 4. TRANSMISSION OILS
  {
    id: "trans-8-fluid",
    name: "Uni-Power Hydraulic Transmission Oil 8#",
    category: "drivetrain",
    model: "8# Transmission",
    viscosity: "8# Fluid",
    standards: "Hydraulic Torque Converter Spec",
    application: "Hydraulic torque converters, power-shift gearboxes, crawler loaders",
    description: "Ensures smooth torque transfer without overheating in heavy earthmovers.",
    options: [
      { size: "18L Pail", priceKES: 9200 },
      { size: "200L Steel Drum", priceKES: 93000 }
    ]
  },

  // 5. INDUSTRIAL GEAR OILS
  {
    id: "ind-gear-ckd",
    name: "Uni-Power Industrial Gear Oil L-CKD Series",
    category: "industrial",
    model: "L-CKD 220 / 330 / 460",
    viscosity: "ISO VG 220, 330, 460",
    standards: "GB 5903 L-CKD • FZG > 12",
    application: "Enclosed industrial gearboxes, ball mills, reducers, and stone crushing plants",
    description: "Extreme pressure industrial gear oil resisting micropitting and tooth wear.",
    options: [
      { size: "L-CKD 220 (200L Drum)", priceKES: 100000 },
      { size: "L-CKD 330 (200L Drum)", priceKES: 102000 },
      { size: "L-CKD 460 (200L Drum)", priceKES: 104000 }
    ]
  },

  // 6. COMPRESSOR & SPECIALTY OILS
  {
    id: "comp-oil-46",
    name: "Uni-Power Screw Air Compressor Oil #46",
    category: "specialty",
    model: "46# Compressor",
    viscosity: "ISO VG 46#",
    standards: "Rotary Screw Compressor Spec",
    application: "Industrial rotary screw and reciprocating air compressors",
    description: "Prevents carbon deposit formation and valve sticking in compressors.",
    options: [
      { size: "16L Pail", priceKES: 10300 },
      { size: "200L Steel Drum", priceKES: 113000 }
    ]
  },
  {
    id: "heat-transfer-qc320",
    name: "Uni-Power Heat Transfer Oil QC320",
    category: "specialty",
    model: "QC320",
    viscosity: "Thermal Fluid",
    standards: "Thermal Transfer Spec",
    application: "Asphalt plants, chemical boilers, and industrial heating circuits",
    description: "High-efficiency thermal transfer fluid with low evaporation loss.",
    options: [
      { size: "200KG Drum", priceKES: 91000 }
    ]
  },
  {
    id: "hydraulic-guide-rail",
    name: "Uni-Power Hydraulic Guide Rail Oil",
    category: "specialty",
    model: "Slide Way Oil",
    viscosity: "Guide Rail Grade",
    standards: "Anti-Stick Slip",
    application: "Machine tool slide rails and precision hydraulic guide systems",
    description: "Prevents stick-slip chatter on heavy machine slide rails.",
    options: [
      { size: "200L Drum", priceKES: 102000 }
    ]
  },
  {
    id: "turbine-oil-spec",
    name: "Uni-Power Turbine Oil",
    category: "specialty",
    model: "Turbine Spec",
    viscosity: "Turbine Grade",
    standards: "Anti-Foam & Rust Spec",
    application: "Industrial steam, gas, and hydro-turbines",
    description: "High oxidation resistance and rapid air release for turbines.",
    options: [
      { size: "200L Drum", priceKES: 103000 }
    ]
  },
  {
    id: "chain-oil-ht",
    name: "Uni-Power High Temperature Chain Oil",
    category: "specialty",
    model: "HT Chain",
    viscosity: "High Temp Synthetic",
    standards: "Thermal Chain Spec",
    application: "Conveyor chains in cement kilns, drying ovens, and asphalt plants",
    description: "Withstands high temperatures without leaving carbonaceous sludge.",
    options: [
      { size: "15KG Pail", priceKES: 19500 }
    ]
  },

  // 7. HEAVY INDUSTRIAL GREASES
  {
    id: "grease-gen-mp3",
    name: "Uni-Power General Lithium Grease #3",
    category: "grease",
    model: "Lithium #3",
    viscosity: "NLGI #3",
    standards: "Multi-Purpose Lithium MP3",
    application: "Pins, chassis, water pumps, and general machinery bearings",
    description: "Reliable mechanical stability and water spray washout resistance.",
    options: [
      { size: "500G Pack", priceKES: 420 },
      { size: "14KG Bucket", priceKES: 9300 },
      { size: "15KG Bucket", priceKES: 8500 },
      { size: "180KG Drum", priceKES: 86000 }
    ]
  },
  {
    id: "grease-gen-00",
    name: "Uni-Power General Lithium Grease 00# (Semi-Fluid)",
    category: "grease",
    model: "Lithium 00#",
    viscosity: "NLGI 00# Semi-Fluid",
    standards: "Centralized System Spec",
    application: "Centralized automatic grease systems and leaky gearboxes",
    description: "Semi-fluid consistency easily pumped through fine delivery lines.",
    options: [
      { size: "15KG Bucket", priceKES: 8100 }
    ]
  },
  {
    id: "grease-ht-3",
    name: "Uni-Power High Temperature Grease #3",
    category: "grease",
    model: "HT #3 Complex",
    viscosity: "NLGI #3",
    standards: "High Temp Complex",
    application: "Wheel bearings, asphalt rollers, kiln conveyor bearings",
    description: "Maintains consistency under prolonged high temperature operations.",
    options: [
      { size: "15KG Bucket", priceKES: 10300 },
      { size: "180KG Drum", priceKES: 103000 }
    ]
  },
  {
    id: "grease-ht-special",
    name: "Uni-Power High Temperature Grease (Special) #3",
    category: "grease",
    model: "HT #3 Special",
    viscosity: "NLGI #3 Special",
    standards: "Extreme Thermal Complex",
    application: "Stone crusher jaw bearings, vibrating screens, asphalt plants",
    description: "Special formula with synthetic additives for severe thermal and vibration stress.",
    options: [
      { size: "15KG Bucket", priceKES: 15800 },
      { size: "180KG Drum", priceKES: 125000 }
    ]
  },
  {
    id: "grease-granulator",
    name: "Uni-Power Granulator Special Grease",
    category: "grease",
    model: "Granulator Spec",
    viscosity: "Heavy Pelletizing",
    standards: "Extreme Pressure Duty",
    application: "Industrial granulators, pellet mills, heavy roller press bearings",
    description: "Formulated to resist intense crushing pressures and continuous friction.",
    options: [
      { size: "15KG Bucket", priceKES: 24000 }
    ]
  },
  {
    id: "grease-hub-701",
    name: "Uni-Power Wheel Hub Bearing Grease 701",
    category: "grease",
    model: "701 Wheel Hub",
    viscosity: "Hub Bearing Spec",
    standards: "Long-Life Wheel Hub",
    application: "Heavy commercial truck and trailer wheel hub bearings",
    description: "Prevents wheel bearing seizure and resists water wash from roads.",
    options: [
      { size: "1L Tin", priceKES: 1200 },
      { size: "2L Tin", priceKES: 2000 }
    ]
  },
  {
    id: "grease-hub-702",
    name: "Uni-Power Wheel Hub Bearing Grease 702 (Heavy Duty)",
    category: "grease",
    model: "702 Heavy Hub",
    viscosity: "Heavy Axle Bearing",
    standards: "Heavy-Duty Axle Spec",
    application: "Heavy quarry trucks, articulated dump trucks, mining tippers",
    description: "Heavy-duty formulation with increased shear stability.",
    options: [
      { size: "1L Tin", priceKES: 1400 },
      { size: "2L Tin", priceKES: 2600 }
    ]
  },

  // 8. SITE MAINTENANCE UNITS
  {
    id: "brake-fluid-dot",
    name: "Monarch Heavy Duty Brake Fluid",
    category: "specialty",
    model: "Brake Fluid",
    viscosity: "DOT Spec",
    standards: "High Boiling Point",
    application: "Hydraulic clutch and brake systems of trucks and machinery",
    description: "High boiling point prevents vapor lock under repeated heavy braking.",
    options: [
      { size: "500G Bottle", priceKES: 750 }
    ]
  },
  {
    id: "engine-t4-topup",
    name: "Diesel Engine Oil T4 15W-40 (1L Top-Up)",
    category: "engine",
    model: "T4 15W-40",
    viscosity: "15W-40",
    standards: "API T4 Engine Spec",
    application: "Topping up excavator and truck engine sumps on site",
    description: "Convenient 1-liter bottle for top-up lubrication.",
    options: [
      { size: "1L Bottle", priceKES: 700 }
    ]
  }
];
