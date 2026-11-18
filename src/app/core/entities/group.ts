/** Value object: a property the money belongs to ("Mi Casa", "Apto 302"). */
export class Group {
  constructor(
    readonly id: string,
    readonly name: string,
    /** What kind of group it is: "Residencia", "Casa Padres". */
    readonly description: string,
    /** Material Symbols name that illustrates the group. */
    readonly icon: string,
  ) {}

  equals(other: Group): boolean {
    return this.id === other.id;
  }
}
