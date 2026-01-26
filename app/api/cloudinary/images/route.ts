import { NextResponse } from 'next/server'
import { v2 as cloudinary } from 'cloudinary'

// Configure Cloudinary
cloudinary.config({
  cloud_name: process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
})

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const folder = searchParams.get('folder') || 'eleven-star'
    const maxResults = parseInt(searchParams.get('max_results') || '100')
    const nextCursor = searchParams.get('next_cursor') || undefined

    // Fetch images from Cloudinary
    const result = await cloudinary.api.resources({
      type: 'upload',
      prefix: folder,
      max_results: maxResults,
      next_cursor: nextCursor,
      resource_type: 'image',
    })

    return NextResponse.json({
      resources: result.resources.map((resource: any) => ({
        publicId: resource.public_id,
        url: resource.secure_url,
        width: resource.width,
        height: resource.height,
        format: resource.format,
        createdAt: resource.created_at,
        folder: resource.folder,
        thumbnail: cloudinary.url(resource.public_id, {
          width: 300,
          height: 300,
          crop: 'fill',
          quality: 'auto',
          fetch_format: 'auto',
        }),
      })),
      nextCursor: result.next_cursor,
      totalCount: result.total_count,
    })
  } catch (error) {
    console.error('Error fetching Cloudinary images:', error)
    return NextResponse.json(
      { error: 'Failed to fetch images from Cloudinary' },
      { status: 500 }
    )
  }
}
