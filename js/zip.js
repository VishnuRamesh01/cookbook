// A small, dependable reader and writer for ordinary .zip files.
//
// Why our own? Backups can be hundreds of MB of photos. This code never loads
// the whole backup into memory: photos are stitched into the zip (and read back
// out of it) as slices of the file, which keeps the phone fast and safe.
// Files are "stored" (not compressed), because JPEG photos are already
// compressed. Any zip program on any computer can open these files.

const enc = new TextEncoder();

// ---- CRC-32 (the zip format's checksum, used to detect damaged files) ----
const CRC_TABLE = (() => {
  const t = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    t[n] = c >>> 0;
  }
  return t;
})();

function crcUpdate(crc, bytes) {
  let c = crc ^ 0xffffffff;
  for (let i = 0; i < bytes.length; i++) c = CRC_TABLE[(c ^ bytes[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

async function crcOfBlob(blob) {
  let crc = 0;
  const CHUNK = 4 * 1024 * 1024;
  for (let pos = 0; pos < blob.size; pos += CHUNK) {
    const part = new Uint8Array(await blob.slice(pos, pos + CHUNK).arrayBuffer());
    crc = crcUpdate(crc, part);
  }
  return crc;
}

function dosDateTime(d) {
  const time = (d.getHours() << 11) | (d.getMinutes() << 5) | Math.floor(d.getSeconds() / 2);
  const date = ((d.getFullYear() - 1980) << 9) | ((d.getMonth() + 1) << 5) | d.getDate();
  return { time, date };
}

/**
 * Build a zip file.
 * entries: [{ name: 'folder/file.jpg', data: Blob | string }]
 * onProgress(doneCount, totalCount) is called as files are added.
 * Returns a Blob.
 */
export async function makeZip(entries, onProgress) {
  const parts = [];
  const central = [];
  let offset = 0;
  const { time, date } = dosDateTime(new Date());

  for (let i = 0; i < entries.length; i++) {
    const e = entries[i];
    const blob = typeof e.data === 'string' ? new Blob([enc.encode(e.data)]) : e.data;
    const nameBytes = enc.encode(e.name);
    const crc = await crcOfBlob(blob);
    const size = blob.size;

    const local = new DataView(new ArrayBuffer(30));
    local.setUint32(0, 0x04034b50, true); // local file header signature
    local.setUint16(4, 20, true);         // version needed
    local.setUint16(6, 0x0800, true);     // flags: names are UTF-8
    local.setUint16(8, 0, true);          // compression: stored
    local.setUint16(10, time, true);
    local.setUint16(12, date, true);
    local.setUint32(14, crc, true);
    local.setUint32(18, size, true);
    local.setUint32(22, size, true);
    local.setUint16(26, nameBytes.length, true);
    local.setUint16(28, 0, true);
    parts.push(local.buffer, nameBytes, blob);

    const cen = new DataView(new ArrayBuffer(46));
    cen.setUint32(0, 0x02014b50, true);   // central directory signature
    cen.setUint16(4, 20, true);
    cen.setUint16(6, 20, true);
    cen.setUint16(8, 0x0800, true);
    cen.setUint16(10, 0, true);
    cen.setUint16(12, time, true);
    cen.setUint16(14, date, true);
    cen.setUint32(16, crc, true);
    cen.setUint32(20, size, true);
    cen.setUint32(24, size, true);
    cen.setUint16(28, nameBytes.length, true);
    cen.setUint32(42, offset, true);      // where this file starts
    central.push(cen.buffer, nameBytes);

    offset += 30 + nameBytes.length + size;
    if (offset > 0xfffffff0) throw new Error('Backup is too large for one file (over 4 GB).');
    if (onProgress) onProgress(i + 1, entries.length);
  }

  const centralSize = central.reduce((n, p) => n + (p.byteLength ?? p.length), 0);
  const end = new DataView(new ArrayBuffer(22));
  end.setUint32(0, 0x06054b50, true);     // end of central directory
  end.setUint16(8, entries.length, true);
  end.setUint16(10, entries.length, true);
  end.setUint32(12, centralSize, true);
  end.setUint32(16, offset, true);

  return new Blob([...parts, ...central, end.buffer], { type: 'application/zip' });
}

/**
 * Open a zip file (a File or Blob) without loading it all into memory.
 * Returns a Map of name -> { size, crc, getBlob(), getText(), verify() }.
 * Only "stored" (uncompressed) entries can be read, which is what makeZip writes.
 */
export async function openZip(file) {
  // The directory of contents is at the end of the file.
  const tailSize = Math.min(file.size, 65557);
  const tail = new DataView(await file.slice(file.size - tailSize).arrayBuffer());
  let eocd = -1;
  for (let i = tailSize - 22; i >= 0; i--) {
    if (tail.getUint32(i, true) === 0x06054b50) { eocd = i; break; }
  }
  if (eocd < 0) throw new Error('not-zip');
  const count = tail.getUint16(eocd + 10, true);
  const cdSize = tail.getUint32(eocd + 12, true);
  const cdOffset = tail.getUint32(eocd + 16, true);
  const cd = new DataView(await file.slice(cdOffset, cdOffset + cdSize).arrayBuffer());
  const dec = new TextDecoder();
  const result = new Map();

  let p = 0;
  for (let n = 0; n < count; n++) {
    if (cd.getUint32(p, true) !== 0x02014b50) throw new Error('damaged-zip');
    const method = cd.getUint16(p + 10, true);
    const crc = cd.getUint32(p + 16, true);
    const size = cd.getUint32(p + 20, true);
    const nameLen = cd.getUint16(p + 28, true);
    const extraLen = cd.getUint16(p + 30, true);
    const commentLen = cd.getUint16(p + 32, true);
    const localOffset = cd.getUint32(p + 42, true);
    const name = dec.decode(new Uint8Array(cd.buffer, p + 46, nameLen));
    p += 46 + nameLen + extraLen + commentLen;
    if (name.endsWith('/')) continue; // folder entry

    const getBlob = async () => {
      if (method !== 0) throw new Error('compressed-entry');
      const lh = new DataView(await file.slice(localOffset, localOffset + 30).arrayBuffer());
      if (lh.getUint32(0, true) !== 0x04034b50) throw new Error('damaged-zip');
      const start = localOffset + 30 + lh.getUint16(26, true) + lh.getUint16(28, true);
      return file.slice(start, start + size);
    };
    result.set(name, {
      name, size, crc,
      getBlob,
      getText: async () => dec.decode(await (await getBlob()).arrayBuffer()),
      verify: async () => (await crcOfBlob(await getBlob())) === crc,
    });
  }
  return result;
}
