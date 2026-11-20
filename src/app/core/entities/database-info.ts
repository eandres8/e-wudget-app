/** Value object: what the local database holds right now. */
export class DatabaseInfo {
  constructor(
    readonly fileName: string,
    readonly sizeBytes: number,
    readonly groups: number,
    readonly services: number,
    readonly movements: number,
    readonly schemaVersion: number,
  ) {}

  /** The size as a person reads it: "148 KB", "1.5 MB". */
  get sizeLabel(): string {
    if (this.sizeBytes < 1024 * 1024) return `${Math.max(1, Math.round(this.sizeBytes / 1024))} KB`;
    return `${(this.sizeBytes / (1024 * 1024)).toFixed(1)} MB`;
  }
}
