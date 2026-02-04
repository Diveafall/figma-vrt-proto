#!/usr/bin/env npx tsx
/**
 * Fetches Figma node screenshot and saves as Playwright baseline
 *
 * Usage: pnpm run baseline:figma <figma-url> <component-name>
 * Example: pnpm run baseline:figma "https://figma.com/design/abc123/File?node-id=34-12886" role-details-card
 *
 * Requires FIGMA_ACCESS_TOKEN environment variable
 */

import * as fs from 'fs';
import * as path from 'path';
import * as https from 'https';

const FIGMA_API_BASE = 'https://api.figma.com/v1';

interface FigmaNode {
  id: string;
  name: string;
  type: string;
  absoluteBoundingBox?: {
    x: number;
    y: number;
    width: number;
    height: number;
  };
  absoluteRenderBounds?: {
    x: number;
    y: number;
    width: number;
    height: number;
  };
}

interface FigmaNodesResponse {
  nodes: Record<string, { document: FigmaNode }>;
}

interface FigmaImagesResponse {
  images: Record<string, string>;
}

function parseFigmaUrl(url: string): { fileKey: string; nodeId: string } {
  // Handle URLs like:
  // https://www.figma.com/design/abc123/FileName?node-id=34-12886
  // https://figma.com/design/abc123/branch/branchKey/FileName?node-id=34-12886
  // https://www.figma.com/file/abc123/FileName?node-id=34:12886

  const urlObj = new URL(url);
  const pathParts = urlObj.pathname.split('/').filter(Boolean);

  let fileKey: string;

  // Check if it's a branch URL
  const branchIndex = pathParts.indexOf('branch');
  if (branchIndex !== -1 && pathParts[branchIndex + 1]) {
    // Use branch key as file key
    fileKey = pathParts[branchIndex + 1];
  } else {
    // Standard URL: /design/fileKey/... or /file/fileKey/...
    const keyIndex = pathParts.findIndex(p => p === 'design' || p === 'file');
    if (keyIndex !== -1 && pathParts[keyIndex + 1]) {
      fileKey = pathParts[keyIndex + 1];
    } else {
      throw new Error(`Could not extract file key from URL: ${url}`);
    }
  }

  // Extract node-id from query params
  const nodeIdParam = urlObj.searchParams.get('node-id');
  if (!nodeIdParam) {
    throw new Error(`Could not extract node-id from URL: ${url}`);
  }

  // Convert node-id format (34-12886 or 34:12886 -> 34:12886)
  const nodeId = nodeIdParam.replace('-', ':');

  return { fileKey, nodeId };
}

async function figmaApiRequest<T>(endpoint: string, token: string): Promise<T> {
  return new Promise((resolve, reject) => {
    const url = new URL(`${FIGMA_API_BASE}${endpoint}`);

    const options = {
      hostname: url.hostname,
      path: url.pathname + url.search,
      method: 'GET',
      headers: {
        'X-Figma-Token': token,
      },
    };

    const req = https.request(options, (res) => {
      let data = '';
      res.on('data', (chunk) => { data += chunk; });
      res.on('end', () => {
        if (res.statusCode !== 200) {
          reject(new Error(`Figma API error ${res.statusCode}: ${data}`));
          return;
        }
        try {
          resolve(JSON.parse(data) as T);
        } catch {
          reject(new Error(`Failed to parse Figma API response: ${data}`));
        }
      });
    });

    req.on('error', reject);
    req.end();
  });
}

async function downloadImage(url: string, outputPath: string): Promise<void> {
  return new Promise((resolve, reject) => {
    const followRedirect = (url: string) => {
      https.get(url, (res) => {
        if (res.statusCode === 301 || res.statusCode === 302) {
          const redirectUrl = res.headers.location;
          if (redirectUrl) {
            followRedirect(redirectUrl);
            return;
          }
        }

        if (res.statusCode !== 200) {
          reject(new Error(`Failed to download image: ${res.statusCode}`));
          return;
        }

        const dir = path.dirname(outputPath);
        if (!fs.existsSync(dir)) {
          fs.mkdirSync(dir, { recursive: true });
        }

        const file = fs.createWriteStream(outputPath);
        res.pipe(file);

        file.on('finish', () => {
          file.close();
          resolve();
        });

        file.on('error', (err) => {
          fs.unlinkSync(outputPath);
          reject(err);
        });
      }).on('error', reject);
    };

    followRedirect(url);
  });
}

async function main() {
  const args = process.argv.slice(2);

  if (args.length < 2) {
    console.error('Usage: pnpm run baseline:figma <figma-url> <component-name>');
    console.error('Example: pnpm run baseline:figma "https://figma.com/design/abc123/File?node-id=34-12886" role-details-card');
    process.exit(1);
  }

  const [figmaUrl, componentName] = args;

  const token = process.env.FIGMA_ACCESS_TOKEN;
  if (!token) {
    console.error('Error: FIGMA_ACCESS_TOKEN environment variable is required');
    console.error('Get your token at: https://www.figma.com/developers/api#access-tokens');
    process.exit(1);
  }

  console.log(`\n📐 Fetching Figma baseline for: ${componentName}`);
  console.log(`   URL: ${figmaUrl}\n`);

  // Parse URL
  const { fileKey, nodeId } = parseFigmaUrl(figmaUrl);
  console.log(`   File Key: ${fileKey}`);
  console.log(`   Node ID: ${nodeId}\n`);

  // Get node dimensions
  console.log('1️⃣  Fetching node dimensions...');
  const nodesResponse = await figmaApiRequest<FigmaNodesResponse>(
    `/files/${fileKey}/nodes?ids=${encodeURIComponent(nodeId)}`,
    token
  );

  const nodeData = nodesResponse.nodes[nodeId];
  if (!nodeData?.document) {
    throw new Error(`Node ${nodeId} not found in file ${fileKey}`);
  }

  const node = nodeData.document;
  const bounds = node.absoluteRenderBounds || node.absoluteBoundingBox;

  if (!bounds) {
    throw new Error(`Node ${nodeId} has no bounding box`);
  }

  const width = Math.ceil(bounds.width);
  const height = Math.ceil(bounds.height);

  console.log(`   Node name: ${node.name}`);
  console.log(`   Dimensions: ${width} x ${height}px\n`);

  // Export image
  console.log('2️⃣  Exporting image from Figma...');
  const imagesResponse = await figmaApiRequest<FigmaImagesResponse>(
    `/images/${fileKey}?ids=${encodeURIComponent(nodeId)}&format=png&scale=1`,
    token
  );

  const imageUrl = imagesResponse.images[nodeId];
  if (!imageUrl) {
    throw new Error(`Failed to get image URL for node ${nodeId}`);
  }

  // Download and save
  console.log('3️⃣  Downloading and saving baseline...');

  // Playwright expects snapshots in: baselines/{spec-name}.ts-snapshots/{test-name}-{project}-{platform}.png
  // Using simpler structure that works with toHaveScreenshot
  const snapshotsDir = path.join(
    process.cwd(),
    'visual-tests',
    'baselines',
    `${componentName}.spec.ts-snapshots`
  );

  // Save for chromium-darwin (macOS)
  const outputPath = path.join(snapshotsDir, `${componentName}-matches-Figma-design-1-chromium-darwin.png`);

  await downloadImage(imageUrl, outputPath);
  console.log(`   ✅ Saved to: ${outputPath}\n`);

  // Output summary
  console.log('━'.repeat(60));
  console.log('\n📋 Summary');
  console.log('━'.repeat(60));
  console.log(`   Component: ${componentName}`);
  console.log(`   Dimensions: width: ${width}, height: ${height}`);
  console.log(`   Baseline: ${outputPath}`);
  console.log('\n📝 Next steps:');
  console.log(`   1. Create component in src/components/${componentName}/`);
  console.log(`   2. Register in src/harness/harness-app.tsx`);
  console.log(`   3. Create test in visual-tests/${componentName}.spec.ts with:`);
  console.log(`\n      const DIMENSIONS = { width: ${width}, height: ${height} };`);
  console.log(`\n   4. Run: pnpm run vrt`);
  console.log('━'.repeat(60) + '\n');
}

main().catch((err) => {
  console.error('\n❌ Error:', err.message);
  process.exit(1);
});
