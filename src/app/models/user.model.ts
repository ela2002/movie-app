export class User {
  constructor(
    public uid: string,
    public nom: string,
    public prenom: string,
    public age: number,
    public email: string,
    public photo: string, // image base64 compressée (data:image/jpeg;base64,...)
    public role: string, // 'user' ou 'admin'
    public disabled: boolean,
    public favorites: string[],
  ) {}
}
