export class IdResponseDto {
  id: string;

  static of(id: string | number): IdResponseDto {
    return { id: String(id) };
  }
}
