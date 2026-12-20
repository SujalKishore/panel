
import { range, linkedFile, type LinkInfo } from './linked';
import { openPdf } from './pdf';
import { openRar } from './rar';

import {
  Reader,
  BlobReader,
  BlobWriter,
  TextWriter,
  ZipReader,
} from '@zip.js/zip.js';

class LinkedReader extends Reader<LinkInfo> {
  private readonly linkInfo: LinkInfo;

  constructor(info: LinkInfo) {
    super(info);
    this.linkInfo = info;
    this.size = info.size;
  }

  async readUint8Array(
    index: number,
    length: number
  ) {
    return range(
      this.linkInfo,
      index,
      index + length
    );
  }
}

export async function openArchive(
  file: File | LinkInfo
) {
  const linked = !(file instanceof File);

  const magic = linked
    ? await range(file, 0, Math.min(8, file.size))
    : new Uint8Array(
        await file.slice(0, 8).arrayBuffer()
      );

  // PDF support
  if (
    magic[0] === 0x25 &&
    magic[1] === 0x50 &&
    magic[2] === 0x44 &&
    magic[3] === 0x46
  ) {
    return openPdf(
      linked ? await linkedFile(file) : file
    );
  }

  // CBR and RAR support
  if (
    magic[0] === 0x52 &&
    magic[1] === 0x61 &&
    magic[2] === 0x72 &&
    magic[3] === 0x21
  ) {
    return openRar(
      linked ? await linkedFile(file) : file
    );
  }

  // CBZ and ZIP support
  const reader = new ZipReader(
    linked
      ? new LinkedReader(file)
      : new BlobReader(file)
  );

  try {
    const all = await reader.getEntries();

    const entries = all
      .filter(
        (entry) =>
          !entry.directory &&
          /\.(jpg|jpeg|png|webp|gif)$/i.test(
            entry.filename
          ) &&
          !entry.filename.startsWith('__MACOSX/')
      )
      .sort((a, b) =>
        a.filename.localeCompare(
          b.filename,
          undefined,
          { numeric: true }
        )
      );

    if (!entries.length) {
      throw new Error('No images found');
    }

    let coverIndex: number | undefined;

    // Read ComicInfo.xml cover metadata
    try {
      const meta = all.find(
        (entry) =>
          !entry.directory &&
          /(^|\/)ComicInfo\.xml$/i.test(
            entry.filename
          )
      );

      if (
        meta &&
        !meta.directory &&
        meta.getData &&
        meta.uncompressedSize < 262144
      ) {
        const xml = await meta.getData(
          new TextWriter()
        );

        const document = new DOMParser()
          .parseFromString(xml, 'application/xml');

        const node = document.querySelector(
          'Page[Type="FrontCover"]'
        );

        const number = node?.getAttribute('Image');

        if (
          number != null &&
          /^\d+$/.test(number) &&
          Number(number) < entries.length
        ) {
          coverIndex = Number(number);
        }
      }
    } catch {
      // Missing metadata should not prevent reading.
    }

    // Serialize extraction to reduce memory pressure.
    let queue: Promise<unknown> = Promise.resolve();

    return {
      coverIndex,

      names: entries.map(
        (entry) => entry.filename
      ),

      read(index: number) {
        const job = queue.then(async () => {
          const entry = entries[index];

          if (
            !entry ||
            entry.directory ||
            !entry.getData
          ) {
            throw new Error('Invalid page');
          }

          const extension = entry.filename
            .split('.')
            .pop()
            ?.toLowerCase();

          const mimeType =
            extension === 'jpg' ||
            extension === 'jpeg'
              ? 'image/jpeg'
              : `image/${extension}`;

          return entry.getData(
            new BlobWriter(mimeType)
          );
        });

        queue = job.catch(() => {});

        return job;
      },

      close() {
        return queue.then(() => reader.close());
      },
    };
  } catch (error) {
    await reader.close();
    throw error;
  }
}
