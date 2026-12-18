'use strict';

const normalizeEncoding = (enc = 'utf-8') => {
  const e = String(enc || 'utf-8').trim().toLowerCase();
  if (e === 'utf8' || e === 'utf-8') return 'utf-8';
  if (e === 'latin1' || e === 'iso-8859-1' || e === 'binary') return 'iso-8859-1';
  if (e === 'ascii') return 'ascii';
  return e;
};

const iconv = {
  encodingExists(encoding) {
    try {
      new TextDecoder(normalizeEncoding(encoding));
      return true;
    } catch {
      return false;
    }
  },

  decode(buf, encoding = 'utf-8') {
    if (!buf) return '';
    return new TextDecoder(normalizeEncoding(encoding)).decode(buf);
  },

  encode(str, encoding = 'utf-8') {
    return Buffer.from(String(str || ''), normalizeEncoding(encoding) === 'iso-8859-1' ? 'latin1' : 'utf8');
  },

  getDecoder(encoding = 'utf-8') {
    const decoder = new TextDecoder(normalizeEncoding(encoding));
    return {
      write(buf) {
        return decoder.decode(buf, { stream: true });
      },
      end(buf) {
        return buf ? decoder.decode(buf) : decoder.decode();
      },
    };
  },

  getEncoder(encoding = 'utf-8') {
    const enc = normalizeEncoding(encoding) === 'iso-8859-1' ? 'latin1' : 'utf8';
    return {
      write(str) {
        return Buffer.from(String(str || ''), enc);
      },
      end() {
        return Buffer.alloc(0);
      },
    };
  },

  enableStreamingAPI() {
    // No-op in Cloudflare Workers runtime
  },
  supportsStreams: false,
};

module.exports = iconv;
