import { describe, expect, it } from 'vitest'
import { getProductMainImageUrl, resolveStorageUrl } from './storage-url'

describe('storage-url domain helpers', () => {
  it('resolves storage paths against an explicit API baseURL', () => {
    expect(resolveStorageUrl('products/win11.jpg', 'https://api.muftahy.com/api/v1')).toBe(
      'https://api.muftahy.com/storage/products/win11.jpg',
    )
    expect(resolveStorageUrl('/storage/banners/hero.webp', 'https://api.muftahy.com/v1/')).toBe(
      'https://api.muftahy.com/storage/banners/hero.webp',
    )
    expect(resolveStorageUrl('https://cdn.example.com/key.png', 'https://api.muftahy.com')).toBe(
      'https://cdn.example.com/key.png',
    )
    expect(resolveStorageUrl('/images/products/legacy.jpg', 'https://api.muftahy.com')).toBeNull()
  })

  it('picks primary_image_url, primary gallery image, or first image', () => {
    expect(
      getProductMainImageUrl(
        {
          primary_image_url: null,
          images: [
            {
              id: '00000000-0000-4000-8000-000000000001',
              file_path: 'products/second.jpg',
              display_order: 1,
              file_size: 1024,
              mime_type: 'image/jpeg',
              url: 'products/second.jpg',
              is_primary: false,
            },
            {
              id: '00000000-0000-4000-8000-000000000002',
              file_path: 'products/main.jpg',
              display_order: 0,
              file_size: 2048,
              mime_type: 'image/jpeg',
              url: 'products/main.jpg',
              is_primary: true,
            },
          ],
        },
        'https://api.muftahy.com/api/v1',
      ),
    ).toBe('https://api.muftahy.com/storage/products/main.jpg')
  })
})
