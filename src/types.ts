export interface Wallpaper {
  id: string;
  name: string;
  category: string;
  room: string;
  pricePerRoll: number;
  discountPrice?: number;
  rating: number;
  image: string;
  texture: string;
  material: string;
  finish: string;
  brand: string;
  isWaterproof: boolean;
  isEcoFriendly: boolean;
  isNew: boolean;
  isBestseller: boolean;
  code: string;
  availability: "In Stock" | "Low Stock" | "Out of Stock";
  description: string;
  tags: string[];
}

export interface CartItem {
  wallpaper: Wallpaper;
  rolls: number;
  widthFt: number;
  heightFt: number;
}

export interface ProjectBoard {
  id: string;
  projectName: string;
  clientName: string;
  lastUpdated: string;
  collaborators: string[];
  savedDesigns: Wallpaper[];
  comments: {
    id: string;
    author: string;
    text: string;
    time: string;
  }[];
  wholesaleApplied: boolean;
  wholesaleQuotePrice?: number;
  estimatedDelivery: string;
  status: "Planning" | "Proposal Sent" | "Approved" | "Ordered";
}

export interface DesignComment {
  id: string;
  author: string;
  text: string;
  time: string;
}

export interface Review {
  id: string;
  user: string;
  rating: number;
  comment: string;
  date: string;
  verified: boolean;
  avatar: string;
}

export interface FilterState {
  searchQuery: string;
  category: string;
  room: string;
  color: string;
  texture: string;
  finish: string;
  isWaterproof: boolean;
  isEcoFriendly: boolean;
  priceRange: [number, number];
}
