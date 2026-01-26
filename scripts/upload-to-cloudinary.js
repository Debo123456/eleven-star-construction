/**
 * Bulk Upload Script for Cloudinary
 * 
 * This script uploads all images from your public/images folder to Cloudinary
 * maintaining the same folder structure.
 * 
 * Usage:
 * 1. Install cloudinary: npm install cloudinary
 * 2. Set environment variables (or create .env file):
 *    - CLOUDINARY_CLOUD_NAME
 *    - CLOUDINARY_API_KEY
 *    - CLOUDINARY_API_SECRET
 * 3. Run: node scripts/upload-to-cloudinary.js
 */

const cloudinary = require('cloudinary').v2;
const fs = require('fs');
const path = require('path');

// Load environment variables from .env.local if it exists
try {
  const envPath = path.join(__dirname, '..', '.env.local');
  if (fs.existsSync(envPath)) {
    const envContent = fs.readFileSync(envPath, 'utf8');
    envContent.split('\n').forEach(line => {
      const [key, value] = line.split('=');
      if (key && value) {
        process.env[key.trim()] = value.trim();
      }
    });
  }
} catch (e) {
  console.log('No .env.local found, using system environment variables');
}

// Configure Cloudinary
cloudinary.config({
  cloud_name: process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME || process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

// Base folder in Cloudinary
const CLOUDINARY_BASE_FOLDER = 'eleven-star';

// Source directory
const PUBLIC_IMAGES_DIR = path.join(__dirname, '..', 'public', 'images');

// Supported image extensions
const IMAGE_EXTENSIONS = ['.jpg', '.jpeg', '.png', '.webp', '.gif'];

/**
 * Recursively get all image files from a directory
 */
function getAllImageFiles(dir, fileList = [], baseDir = dir) {
  const files = fs.readdirSync(dir);
  
  files.forEach(file => {
    const filePath = path.join(dir, file);
    const stat = fs.statSync(filePath);
    
    if (stat.isDirectory()) {
      getAllImageFiles(filePath, fileList, baseDir);
    } else {
      const ext = path.extname(file).toLowerCase();
      if (IMAGE_EXTENSIONS.includes(ext)) {
        const relativePath = path.relative(baseDir, filePath);
        fileList.push({
          absolutePath: filePath,
          relativePath: relativePath,
        });
      }
    }
  });
  
  return fileList;
}

/**
 * Upload a single image to Cloudinary
 */
async function uploadImage(imagePath, relativePath) {
  // Convert Windows path separators to forward slashes
  const normalizedPath = relativePath.replace(/\\/g, '/');
  
  // Remove file extension for public_id
  const publicId = normalizedPath.replace(/\.(jpg|jpeg|png|webp|gif)$/i, '');
  
  // Full public ID with base folder
  const fullPublicId = `${CLOUDINARY_BASE_FOLDER}/${publicId}`;
  
  try {
    const result = await cloudinary.uploader.upload(imagePath, {
      public_id: fullPublicId,
      overwrite: true,
      resource_type: 'image',
      // Optimize on upload
      quality: 'auto',
      fetch_format: 'auto',
    });
    
    return {
      success: true,
      publicId: result.public_id,
      url: result.secure_url,
      originalPath: relativePath,
    };
  } catch (error) {
    return {
      success: false,
      error: error.message,
      originalPath: relativePath,
    };
  }
}

/**
 * Main upload function
 */
async function uploadAllImages() {
  console.log('🚀 Starting Cloudinary bulk upload...\n');
  
  // Verify Cloudinary configuration
  if (!cloudinary.config().cloud_name || !cloudinary.config().api_key || !cloudinary.config().api_secret) {
    console.error('❌ Error: Cloudinary credentials not configured!');
    console.log('\nPlease set the following environment variables:');
    console.log('  - NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME (or CLOUDINARY_CLOUD_NAME)');
    console.log('  - CLOUDINARY_API_KEY');
    console.log('  - CLOUDINARY_API_SECRET');
    console.log('\nYou can add these to a .env.local file in your project root.');
    process.exit(1);
  }
  
  console.log(`☁️  Cloud Name: ${cloudinary.config().cloud_name}`);
  console.log(`📁 Source: ${PUBLIC_IMAGES_DIR}`);
  console.log(`📁 Destination: ${CLOUDINARY_BASE_FOLDER}/\n`);
  
  // Check if source directory exists
  if (!fs.existsSync(PUBLIC_IMAGES_DIR)) {
    console.error(`❌ Error: Directory not found: ${PUBLIC_IMAGES_DIR}`);
    process.exit(1);
  }
  
  // Get all image files
  const imageFiles = getAllImageFiles(PUBLIC_IMAGES_DIR);
  
  if (imageFiles.length === 0) {
    console.log('No images found to upload.');
    return;
  }
  
  console.log(`📷 Found ${imageFiles.length} images to upload:\n`);
  
  // Upload results tracking
  const results = {
    success: [],
    failed: [],
  };
  
  // Upload each image
  for (let i = 0; i < imageFiles.length; i++) {
    const { absolutePath, relativePath } = imageFiles[i];
    const progress = `[${i + 1}/${imageFiles.length}]`;
    
    process.stdout.write(`${progress} Uploading: ${relativePath}... `);
    
    const result = await uploadImage(absolutePath, relativePath);
    
    if (result.success) {
      console.log('✅');
      results.success.push(result);
    } else {
      console.log(`❌ ${result.error}`);
      results.failed.push(result);
    }
  }
  
  // Print summary
  console.log('\n' + '='.repeat(60));
  console.log('📊 UPLOAD SUMMARY');
  console.log('='.repeat(60));
  console.log(`✅ Successful: ${results.success.length}`);
  console.log(`❌ Failed: ${results.failed.length}`);
  
  if (results.success.length > 0) {
    console.log('\n📋 Uploaded Images (Public IDs):');
    console.log('-'.repeat(60));
    results.success.forEach(item => {
      console.log(`  ${item.publicId}`);
    });
  }
  
  if (results.failed.length > 0) {
    console.log('\n⚠️  Failed Uploads:');
    console.log('-'.repeat(60));
    results.failed.forEach(item => {
      console.log(`  ${item.originalPath}: ${item.error}`);
    });
  }
  
  // Generate mapping file for reference
  const mappingFile = path.join(__dirname, '..', 'cloudinary-mapping.json');
  const mapping = {};
  results.success.forEach(item => {
    const localPath = `/images/${item.originalPath.replace(/\\/g, '/')}`;
    mapping[localPath] = item.publicId;
  });
  
  fs.writeFileSync(mappingFile, JSON.stringify(mapping, null, 2));
  console.log(`\n📄 Mapping file saved to: cloudinary-mapping.json`);
  
  console.log('\n✨ Upload complete!\n');
  
  // Next steps
  console.log('📝 NEXT STEPS:');
  console.log('-'.repeat(60));
  console.log('1. Your images are now on Cloudinary!');
  console.log('2. Update your projects.json to use Cloudinary public IDs');
  console.log('3. The CloudinaryImage component will automatically use them');
  console.log('\nExample - change this:');
  console.log('  "/images/projects/road-construction/driveway-1.webp"');
  console.log('To this:');
  console.log('  "eleven-star/projects/road-construction/driveway-1"');
}

// Run the upload
uploadAllImages().catch(console.error);

