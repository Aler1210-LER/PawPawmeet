export interface Product {
  id: string;
  name: string;
  englishName: string;
  price: number;
  category: "freeze" | "daily" | "functional";
  tag: string;
  description: string;
  image: string;
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export interface PetProfile {
  petName: string;
  petType: "dog" | "cat";
  petAge: string;
  petWeight: string;
  petConcerns: string[];
  extraQuestion: string;
}

export interface AdvisorResult {
  generalAssessment: string;
  concernAnalysis: string;
  recommendedProductIds: string[];
  recommendationReason: string;
  dailyFeedingPlan: {
    morning: string;
    afternoon: string;
    evening: string;
  };
  expertTips: string[];
}
