require('dotenv').config();
const mongoose = require('mongoose');

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/tour-travel';

function replacePreserveCase(match) {
  if (match === match.toUpperCase()) return 'YSR';
  if (match === match.toLowerCase()) return 'ysr';
  if (match[0] === match[0].toUpperCase()) return 'Ysr';
  return 'YSR';
}

function replaceYskInString(input) {
  if (!input) return input;
  return input.replace(/ysk/gi, replacePreserveCase);
}

function isPlainObject(value) {
  if (!value || typeof value !== 'object') return false;
  const proto = Object.getPrototypeOf(value);
  return proto === Object.prototype || proto === null;
}

function deepReplaceYsk(value) {
  let changed = false;

  const walk = (val) => {
    if (val == null) return val;

    if (typeof val === 'string') {
      const replaced = replaceYskInString(val);
      if (replaced !== val) changed = true;
      return replaced;
    }

    if (Array.isArray(val)) {
      for (let i = 0; i < val.length; i++) {
        val[i] = walk(val[i]);
      }
      return val;
    }

    // Preserve special types
    if (val instanceof Date) return val;
    if (val instanceof mongoose.Types.ObjectId) return val;

    if (isPlainObject(val)) {
      for (const key of Object.keys(val)) {
        val[key] = walk(val[key]);
      }
      return val;
    }

    return val;
  };

  const out = walk(value);
  return { value: out, changed };
}

async function main() {
  console.log(`[migrate-ysk-to-ysr] Connecting to ${MONGODB_URI}`);
  await mongoose.connect(MONGODB_URI);

  const db = mongoose.connection.db;
  const collections = await db.listCollections().toArray();

  let totalDocs = 0;
  let totalUpdated = 0;

  for (const c of collections) {
    const name = c.name;

    // Skip internal/system collections
    if (name.startsWith('system.')) continue;

    const collection = db.collection(name);
    const cursor = collection.find({});

    let batchOps = [];
    let scanned = 0;
    let updated = 0;

    // eslint-disable-next-line no-await-in-loop
    while (await cursor.hasNext()) {
      // eslint-disable-next-line no-await-in-loop
      const doc = await cursor.next();
      if (!doc) break;

      scanned += 1;
      totalDocs += 1;

      const { value: replacedDoc, changed } = deepReplaceYsk(doc);
      if (changed) {
        const id = replacedDoc._id;
        // Never update _id
        delete replacedDoc._id;

        batchOps.push({
          updateOne: {
            filter: { _id: id },
            update: { $set: replacedDoc }
          }
        });
        updated += 1;
        totalUpdated += 1;
      }

      if (batchOps.length >= 200) {
        // eslint-disable-next-line no-await-in-loop
        await collection.bulkWrite(batchOps, { ordered: false });
        batchOps = [];
      }
    }

    if (batchOps.length > 0) {
      // eslint-disable-next-line no-await-in-loop
      await collection.bulkWrite(batchOps, { ordered: false });
    }

    console.log(`[migrate-ysk-to-ysr] ${name}: scanned=${scanned}, updated=${updated}`);
  }

  console.log(`[migrate-ysk-to-ysr] Done. scanned=${totalDocs}, updated=${totalUpdated}`);
  await mongoose.disconnect();
}

main().catch((err) => {
  console.error('[migrate-ysk-to-ysr] Failed:', err);
  process.exitCode = 1;
});
