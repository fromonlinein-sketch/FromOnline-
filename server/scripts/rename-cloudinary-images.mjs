import fs from 'fs';
import path from 'path';
import mongoose from 'mongoose';
import cloudinary from '../src/config/cloudinary.js';
import { ENV } from '../src/config/env.js';
import { Product } from '../src/modules/products/product.model.js';
import { Collection } from '../src/modules/collections/collection.model.js';

const IS_DRY_RUN = !process.argv.includes('--apply');
const CSV_PATH = path.resolve(process.cwd(), 'image-audit.csv');
const MAPPING_PATH = path.resolve(process.cwd(), 'image-rename-mapping.json');

const parseCsvLine = (line) => {
  const out = [];
  let cur = '';
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"' && line[i + 1] === '"') {
      cur += '"';
      i++;
    } else if (ch === '"') {
      inQuotes = !inQuotes;
    } else if (ch === ',' && !inQuotes) {
      out.push(cur);
      cur = '';
    } else {
      cur += ch;
    }
  }
  out.push(cur);
  return out;
};

const run = async () => {
  if (!fs.existsSync(CSV_PATH)) {
    console.error('image-audit.csv not found at:', CSV_PATH);
    process.exit(1);
  }

  const lines = fs.readFileSync(CSV_PATH, 'utf8').split(/\r?\n/).filter(Boolean);
  const rows = lines.slice(1).map(parseCsvLine);
  const mapping = fs.existsSync(MAPPING_PATH)
    ? JSON.parse(fs.readFileSync(MAPPING_PATH, 'utf8'))
    : {};

  console.log(`Mode: ${IS_DRY_RUN ? 'DRY RUN (pass --apply to execute)' : 'APPLY LIVE'}`);
  console.log(`Found ${rows.length} rows in image-audit.csv`);

  if (!IS_DRY_RUN) {
    await mongoose.connect(ENV.MONGODB_URI);
  }

  for (const row of rows) {
    const [whereUsed, currentUrl, currentPublicId, , , , suggestedName, suggestedAlt, status] = row;
    if (status !== 'approved' || !currentPublicId || !suggestedName) continue;

    const folder = currentPublicId.includes('/')
      ? currentPublicId.split('/').slice(0, -1).join('/')
      : 'form_ecommerce/products';
    const nextPublicId = `${folder}/${suggestedName}`;

    if (currentPublicId === nextPublicId) continue;

    if (IS_DRY_RUN) {
      console.log(`[DRY RUN] Would rename ${currentPublicId} -> ${nextPublicId} | alt: "${suggestedAlt}"`);
      continue;
    }

    try {
      const renamed = await cloudinary.uploader.rename(currentPublicId, nextPublicId, {
        overwrite: false,
        invalidate: true,
      });
      const nextUrl = renamed.secure_url;
      mapping[currentUrl] = { nextUrl, oldPublicId: currentPublicId, newPublicId: nextPublicId };

      if (whereUsed.startsWith('Product')) {
        await Product.updateMany(
          { 'colors.images.publicId': currentPublicId },
          {
            $set: {
              'colors.$[].images.$[img].url': nextUrl,
              'colors.$[].images.$[img].publicId': nextPublicId,
              'colors.$[].images.$[img].altText': suggestedAlt,
            },
          },
          { arrayFilters: [{ 'img.publicId': currentPublicId }] }
        );
      } else if (whereUsed.startsWith('Collection')) {
        await Collection.updateMany(
          { 'image.publicId': currentPublicId },
          { $set: { 'image.url': nextUrl, 'image.publicId': nextPublicId, 'image.altText': suggestedAlt } }
        );
        await Collection.updateMany(
          { 'bannerImage.publicId': currentPublicId },
          { $set: { 'bannerImage.url': nextUrl, 'bannerImage.publicId': nextPublicId, 'bannerImage.altText': suggestedAlt } }
        );
      }

      fs.writeFileSync(MAPPING_PATH, JSON.stringify(mapping, null, 2));
      console.log(`[OK] Renamed ${currentPublicId} -> ${nextPublicId}`);
    } catch (err) {
      console.error(`[FAIL] ${currentPublicId}:`, err.message);
    }
  }

  if (!IS_DRY_RUN) {
    await mongoose.disconnect();
  }
};

run();
