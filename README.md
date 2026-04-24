**Supabase**

[Nice Technical Article](https://medium.com/@alex.streza/a-supa-introduction-to-supabase-e551ea6708e)

```SQL
// 5. SQL for creating tables in Supabase

-- Categories table
CREATE TABLE categories (
  id SERIAL PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  slug VARCHAR(255) UNIQUE NOT NULL,
  count INTEGER DEFAULT 0,
  image TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- Products table
CREATE TABLE products (
  id SERIAL PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  category VARCHAR(255) NOT NULL,
  price DECIMAL(10,2) NOT NULL,
  original_price DECIMAL(10,2),
  image TEXT,
  rating DECIMAL(3,2) DEFAULT 0,
  reviews INTEGER DEFAULT 0,
  bestseller BOOLEAN DEFAULT FALSE,
  description TEXT,
  in_stock BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- Add indexes for better performance
CREATE INDEX idx_products_category ON products(category);
CREATE INDEX idx_products_bestseller ON products(bestseller);
CREATE INDEX idx_categories_slug ON categories(slug);

-- Enable Row Level Security (RLS)
ALTER TABLE categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE products ENABLE ROW LEVEL SECURITY;

-- Create policies for public read access
CREATE POLICY "Enable read access for all users" ON categories FOR SELECT USING (true);
CREATE POLICY "Enable read access for all users" ON products FOR SELECT USING (true);

-- For admin operations, you'd create more specific policies

```


## How Category Slugs Work and How Products Are Linked

### What is a "slug"?

A **slug** is a unique, URL-friendly string used to identify a category. For example, a category called "Dry Flies" might have a slug of `dry-flies`. This slug is used in URLs and as a reference in the database.

### How products are linked to categories

- Each **category** in the database has a `slug` field (e.g., `dry-flies`).
- Each **product** has a `category` field, which should store the **slug** of the category it belongs to (not the display name).

**Example:**

| Category Name | Category Slug | Product Name   | Product Category |
|---------------|--------------|---------------|------------------|
| Dry Flies     | dry-flies    | Royal Wulff   | dry-flies        |
| Nymphs        | nymphs       | Pheasant Tail | nymphs           |

### Why is this important?

When displaying products for a category page (e.g., `/categories/dry-flies`), the app:
1. Extracts the `slug` from the URL.
2. Fetches the category info using the slug.
3. Fetches products where `product.category === category.slug`.

**If the product's `category` field does not match the category's `slug`, the product will not appear in the category listing.**

### Common Issue

If you do not see products under their category, check that:
- The product's `category` field is set to the **slug** (e.g., `dry-flies`), not the display name (e.g., `Dry Flies`).

### How to fix

- When creating or updating products, always use the category's **slug** for the `category` field.

**Correct:**
```json
{
  "name": "Royal Wulff",
  "category": "dry-flies"
}
```

**Incorrect:**
```json
{
  "name": "Royal Wulff",
  "category": "Dry Flies"
}
```

This ensures products are correctly linked and displayed under their categories.


# Supabase Image Storage Guide

## Overview

Supabase can definitely store images! There are two main approaches, with Supabase Storage being the recommended method for most use cases.

## 1. Supabase Storage (Recommended)

Supabase provides a dedicated Storage service for files including images. This is the better approach for most use cases.

### Setting up Storage

1. **Create a Storage Bucket** in your Supabase dashboard:
   - Go to Storage section
   - Create a new bucket (e.g., "product-images")
   - Set it to public if you want direct URL access

2. **Upload Images via JavaScript:**

```javascript
import { createClient } from '@supabase/supabase-js'

const supabase = createClient('your-url', 'your-anon-key')

// Function to upload image
async function uploadImage(file, bucketName = 'product-images') {
  const fileExt = file.name.split('.').pop()
  const fileName = `${Math.random()}.${fileExt}`
  
  const { data, error } = await supabase.storage
    .from(bucketName)
    .upload(fileName, file)
  
  if (error) {
    console.error('Error uploading file:', error)
    return null
  }
  
  // Get public URL
  const { data: { publicUrl } } = supabase.storage
    .from(bucketName)
    .getPublicUrl(fileName)
  
  return publicUrl
}

// Usage with file input
document.getElementById('fileInput').addEventListener('change', async (event) => {
  const file = event.target.files[0]
  if (file) {
    const imageUrl = await uploadImage(file)
    console.log('Image uploaded:', imageUrl)
    
    // Now save this URL to your database
    const { data, error } = await supabase
      .from('products')
      .insert({ 
        name: 'Product Name',
        image: imageUrl,  // Store the URL
        // ... other fields
      })
  }
})
```

### Capturing Images (Camera)

```javascript
// For camera capture
async function captureAndUpload() {
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ video: true })
    const video = document.createElement('video')
    video.srcObject = stream
    video.play()
    
    // Create canvas to capture frame
    const canvas = document.createElement('canvas')
    const ctx = canvas.getContext('2d')
    
    // Wait for video to load, then capture
    video.addEventListener('loadeddata', () => {
      canvas.width = video.videoWidth
      canvas.height = video.videoHeight
      ctx.drawImage(video, 0, 0)
      
      // Convert to blob
      canvas.toBlob(async (blob) => {
        const file = new File([blob], 'captured-image.jpg', { type: 'image/jpeg' })
        const imageUrl = await uploadImage(file)
        
        // Stop camera
        stream.getTracks().forEach(track => track.stop())
        
        // Use the imageUrl...
      }, 'image/jpeg', 0.8)
    })
  } catch (error) {
    console.error('Error accessing camera:', error)
  }
}
```

## 2. Base64 Storage (Not Recommended for Large Images)

You could store images as base64 TEXT in your database columns (like your `image TEXT` fields), but this has significant drawbacks:

- Increases database size dramatically
- Slower queries
- Higher bandwidth usage
- Database backup size issues

## Updated Database Schema

For the Storage approach, your current schema is actually perfect - just store the Storage URLs:

```sql
-- Your existing tables work great!
-- The 'image TEXT' fields will store the Storage URLs
-- Example: 'https://your-project.supabase.co/storage/v1/object/public/product-images/filename.jpg'

-- Categories table
CREATE TABLE categories (
 id SERIAL PRIMARY KEY,
name VARCHAR(255) NOT NULL,
 slug VARCHAR(255) UNIQUE NOT NULL,
 count INTEGER DEFAULT 0,
image TEXT,
 created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
 updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- Products table
CREATE TABLE products (
 id SERIAL PRIMARY KEY,
name VARCHAR(255) NOT NULL,
 category VARCHAR(255) NOT NULL,
 price DECIMAL(10,2) NOT NULL,
 original_price DECIMAL(10,2),
image TEXT,
 rating DECIMAL(3,2) DEFAULT 0,
 reviews INTEGER DEFAULT 0,
 bestseller BOOLEAN DEFAULT FALSE,
description TEXT,
 in_stock BOOLEAN DEFAULT TRUE,
 created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
 updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- Add indexes for better performance
CREATE INDEX idx_products_category ON products(category);
CREATE INDEX idx_products_bestseller ON products(bestseller);
CREATE INDEX idx_categories_slug ON categories(slug);

-- Enable Row Level Security (RLS)
ALTER TABLE categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE products ENABLE ROW LEVEL SECURITY;

-- Create policies for public read access
CREATE POLICY "Enable read access for all users" ON categories FOR SELECT USING (true);
CREATE POLICY "Enable read access for all users" ON products FOR SELECT USING (true);
```

## Storage Policies

Don't forget to set up Storage policies:

```sql
-- Allow public uploads (adjust as needed)
INSERT INTO storage.buckets (id, name, public) VALUES ('product-images', 'product-images', true);

-- Policy for uploads
CREATE POLICY "Allow uploads" ON storage.objects FOR INSERT WITH CHECK (bucket_id = 'product-images');

-- Policy for public access
CREATE POLICY "Allow public access" ON storage.objects FOR SELECT USING (bucket_id = 'product-images');
```

## Benefits of Storage Approach

The Storage approach gives you:

- Proper file management
- CDN distribution
- Image optimization options
- Keeps your database lean
- Better performance
- Scalable file handling

## Implementation Steps

1. Set up Storage bucket in Supabase dashboard
2. Configure storage policies for security
3. Implement upload functionality in your application
4. Store returned URLs in your database
5. Display images using the stored URLs

## Security Considerations

- Configure appropriate storage policies based on your needs
- Consider authentication requirements for uploads
- Implement file type and size validation
- Set up proper CORS policies if needed