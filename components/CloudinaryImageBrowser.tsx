"use client"

import { useState, useEffect } from 'react'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card } from '@/components/ui/card'
import { Search, Loader2, CheckCircle2, FolderOpen, Image as ImageIcon } from 'lucide-react'
import Image from 'next/image'

interface CloudinaryImage {
  publicId: string
  url: string
  width: number
  height: number
  format: string
  createdAt: string
  folder: string
  thumbnail: string
}

interface CloudinaryImageBrowserProps {
  isOpen: boolean
  onClose: () => void
  onSelectImages: (publicIds: string[]) => void
  selectedImages?: string[]
  multiSelect?: boolean
}

const FOLDER_OPTIONS = [
  { value: 'eleven-star', label: 'All Images' },
  { value: 'eleven-star/projects', label: 'Projects' },
  { value: 'eleven-star/projects/residential-construction', label: 'Residential' },
  { value: 'eleven-star/projects/commercial-construction', label: 'Commercial' },
  { value: 'eleven-star/projects/road-construction', label: 'Road Construction' },
  { value: 'eleven-star/projects/renovations-remodeling', label: 'Renovations' },
  { value: 'eleven-star/projects/landscaping', label: 'Landscaping' },
  { value: 'eleven-star/hero', label: 'Hero Images' },
  { value: 'eleven-star/team', label: 'Team' },
]

export default function CloudinaryImageBrowser({
  isOpen,
  onClose,
  onSelectImages,
  selectedImages = [],
  multiSelect = true,
}: CloudinaryImageBrowserProps) {
  const [images, setImages] = useState<CloudinaryImage[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [selectedFolder, setSelectedFolder] = useState('eleven-star/projects')
  const [searchQuery, setSearchQuery] = useState('')
  const [tempSelectedImages, setTempSelectedImages] = useState<string[]>(selectedImages)

  const fetchImages = async (folder: string) => {
    try {
      setIsLoading(true)
      setError(null)
      const response = await fetch(`/api/cloudinary/images?folder=${encodeURIComponent(folder)}&max_results=100`)
      
      if (!response.ok) {
        throw new Error('Failed to fetch images')
      }

      const data = await response.json()
      setImages(data.resources || [])
    } catch (err) {
      console.error('Error fetching images:', err)
      setError('Failed to load images. Please try again.')
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    if (isOpen) {
      fetchImages(selectedFolder)
      setTempSelectedImages(selectedImages)
    }
  }, [isOpen, selectedFolder])

  const handleImageToggle = (publicId: string) => {
    if (multiSelect) {
      setTempSelectedImages(prev =>
        prev.includes(publicId)
          ? prev.filter(id => id !== publicId)
          : [...prev, publicId]
      )
    } else {
      setTempSelectedImages([publicId])
    }
  }

  const handleConfirm = () => {
    onSelectImages(tempSelectedImages)
    onClose()
  }

  const handleCancel = () => {
    setTempSelectedImages(selectedImages)
    onClose()
  }

  const filteredImages = images.filter(image =>
    searchQuery === '' || 
    image.publicId.toLowerCase().includes(searchQuery.toLowerCase())
  )

  return (
    <Dialog open={isOpen} onOpenChange={handleCancel}>
      <DialogContent className="max-w-6xl max-h-[90vh] overflow-hidden flex flex-col">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <ImageIcon className="h-5 w-5 text-brand-green" />
            Browse Cloudinary Images
          </DialogTitle>
        </DialogHeader>

        <div className="flex-1 flex flex-col overflow-hidden space-y-4">
          {/* Controls */}
          <div className="flex flex-col md:flex-row gap-4">
            {/* Folder Selector */}
            <div className="flex-1">
              <label htmlFor="folder" className="block text-sm font-medium text-gray-700 mb-2">
                <FolderOpen className="inline h-4 w-4 mr-1" />
                Select Folder
              </label>
              <select
                id="folder"
                value={selectedFolder}
                onChange={(e) => setSelectedFolder(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-brand-green"
              >
                {FOLDER_OPTIONS.map(option => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Search */}
            <div className="flex-1">
              <label htmlFor="search" className="block text-sm font-medium text-gray-700 mb-2">
                <Search className="inline h-4 w-4 mr-1" />
                Search Images
              </label>
              <Input
                id="search"
                type="text"
                placeholder="Search by name..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full"
              />
            </div>
          </div>

          {/* Selected Count */}
          {tempSelectedImages.length > 0 && (
            <div className="bg-brand-green/10 border border-brand-green/20 rounded-lg p-3 flex items-center justify-between">
              <span className="text-sm font-medium text-brand-green">
                {tempSelectedImages.length} image{tempSelectedImages.length !== 1 ? 's' : ''} selected
              </span>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setTempSelectedImages([])}
                className="text-xs"
              >
                Clear Selection
              </Button>
            </div>
          )}

          {/* Images Grid */}
          <div className="flex-1 overflow-y-auto border border-gray-200 rounded-lg p-4 bg-gray-50">
            {isLoading ? (
              <div className="flex flex-col items-center justify-center h-64">
                <Loader2 className="h-12 w-12 text-brand-green animate-spin mb-4" />
                <p className="text-gray-600">Loading images...</p>
              </div>
            ) : error ? (
              <div className="flex flex-col items-center justify-center h-64">
                <p className="text-red-600 mb-4">{error}</p>
                <Button onClick={() => fetchImages(selectedFolder)}>
                  Retry
                </Button>
              </div>
            ) : filteredImages.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-64">
                <ImageIcon className="h-12 w-12 text-gray-400 mb-4" />
                <p className="text-gray-600 mb-2">No images found</p>
                <p className="text-sm text-gray-500">
                  {searchQuery ? 'Try a different search term' : 'Try selecting a different folder'}
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                {filteredImages.map((image) => {
                  const isSelected = tempSelectedImages.includes(image.publicId)
                  
                  return (
                    <Card
                      key={image.publicId}
                      className={`relative cursor-pointer overflow-hidden transition-all ${
                        isSelected
                          ? 'ring-4 ring-brand-green shadow-lg'
                          : 'hover:ring-2 hover:ring-gray-300'
                      }`}
                      onClick={() => handleImageToggle(image.publicId)}
                    >
                      <div className="aspect-square relative bg-gray-200">
                        <Image
                          src={image.thumbnail}
                          alt={image.publicId}
                          fill
                          className="object-cover"
                          sizes="200px"
                        />
                        
                        {/* Selection Indicator */}
                        {isSelected && (
                          <div className="absolute inset-0 bg-brand-green/20 flex items-center justify-center">
                            <div className="bg-brand-green rounded-full p-2">
                              <CheckCircle2 className="h-8 w-8 text-white" strokeWidth={3} />
                            </div>
                          </div>
                        )}

                        {/* Image Info Overlay */}
                        <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 to-transparent p-3">
                          <p className="text-white text-xs font-medium truncate">
                            {image.publicId.split('/').pop()}
                          </p>
                          <p className="text-white/80 text-xs">
                            {image.width} × {image.height} • {image.format.toUpperCase()}
                          </p>
                        </div>
                      </div>
                    </Card>
                  )
                })}
              </div>
            )}
          </div>

          {/* Actions */}
          <div className="flex justify-between items-center pt-4 border-t">
            <p className="text-sm text-gray-600">
              {multiSelect ? 'Click images to select multiple' : 'Click an image to select'}
            </p>
            <div className="flex gap-3">
              <Button type="button" variant="outline" onClick={handleCancel}>
                Cancel
              </Button>
              <Button
                type="button"
                onClick={handleConfirm}
                disabled={tempSelectedImages.length === 0}
                className="bg-brand-green hover:bg-brand-green-light"
              >
                Add Selected ({tempSelectedImages.length})
              </Button>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
