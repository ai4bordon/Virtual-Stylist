
export type OutfitCategory = 'Casual' | 'Business' | 'Night Out';

export interface Outfit {
  id: OutfitCategory;
  title: OutfitCategory;
  imageUrl: string;
  isEditing?: boolean;
}

export interface ImageFile {
  base64: string;
  mimeType: string;
}
