export interface User {
  uid: string;
  nom: string;
  prenom: string;
  age: number;
  email: string;
  photo: string;      // image base64 compressée (data:image/jpeg;base64,...)
  role: string;       // 'user' ou 'admin'
  disabled: boolean;
  favorites: string[];
}
