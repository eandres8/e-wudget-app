/** Value object: a property the money belongs to ("Mi Casa", "Apto 302"). */
export class Place {
  constructor(
    readonly id: string,
    readonly name: string,
    /** What kind of place it is: "Residencia", "Casa Padres". */
    readonly description: string,
    /** Material Symbols name that illustrates the place. */
    readonly icon: string,
  ) {}

  equals(other: Place): boolean {
    return this.id === other.id;
  }
}
