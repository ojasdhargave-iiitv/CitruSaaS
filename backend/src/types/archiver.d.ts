import { Archiver, ArchiverOptions } from "archiver";

// Archiver 8 exposes format-specific classes missing from @types/archiver 7.
declare module "archiver" {
    export const ZipArchive: {
        new (options?: ArchiverOptions): Archiver;
    }
}
