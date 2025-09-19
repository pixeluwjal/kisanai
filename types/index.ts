// src/types/index.ts
export interface User {
  id: string;
  email: string;
  name: string;
  role: 'farmer' | 'buyer' | 'admin';
  region?: string;
  farmSize?: number;
  crops?: string[];
}

export interface CropForecast {
  crop: string;
  currentPrice: number;
  predictedPrice: number;
  demandLevel: 'low' | 'medium' | 'high';
  confidence: number;
  recommendedAction: string;
  bestPlantingDate?: Date;
  expectedHarvestDate?: Date;
}

export interface MarketData {
  date: Date;
  price: number;
  demand: number;
  supply: number;
  region: string;
}