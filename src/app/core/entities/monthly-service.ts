/** Value object: something the user pays every month ("Agua", "Internet", "Netflix"). */
export class MonthlyService {
  constructor(
    readonly id: string,
    readonly name: string,
    /** Material Symbols name that illustrates the service. */
    readonly icon: string,
  ) {}

  equals(other: MonthlyService): boolean {
    return this.id === other.id;
  }
}
