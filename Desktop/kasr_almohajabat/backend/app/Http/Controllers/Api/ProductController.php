<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Product;
use App\Models\Category;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;

class ProductController extends Controller
{
    public function index()
    {
        $products = Product::with('category')
            ->latest()
            ->get()
            ->map(function ($product) {
                return $this->formatProduct($product);
            });

        return response()->json($products);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'category_id'      => 'required|exists:categories,id',
            'name_ar'          => 'required|string|max:255',
            'name_fr'          => 'required|string|max:255',
            'description_ar'   => 'nullable|string',
            'description_fr'   => 'nullable|string',
            'price'            => 'required|numeric|min:0',
            'collection'       => 'nullable|string|max:255',
            'sizes'            => 'nullable',
            'images'           => 'required',
            'images.*'         => 'image|mimes:jpg,jpeg,png,webp|max:4096',
            'variant_sizes'    => 'required|array|min:1',
            'variant_sizes.*'  => 'required',
        ]);

        $variants = [];
        $totalStock = 0;

        if ($request->hasFile('images')) {
            $files = $request->file('images');
            $sizesPerVariant = $request->input('variant_sizes', []);

            foreach ($files as $index => $file) {
                $path = $this->storeProductImage($file);
                $parsedSizes = $this->parseVariantSizes($sizesPerVariant[$index] ?? []);

                $variants[] = [
                    'image_path' => $path,
                    'sizes' => $parsedSizes,
                ];

                $totalStock += collect($parsedSizes)->sum(function ($item) {
                    return (int) ($item['stock'] ?? 0);
                });
            }
        }

        $sizes = $this->normalizeSizes($request->input('sizes'));

        $product = Product::create([
            'category_id'    => $validated['category_id'],
            'name_ar'        => $validated['name_ar'],
            'name_fr'        => $validated['name_fr'],
            'description_ar' => $validated['description_ar'] ?? null,
            'description_fr' => $validated['description_fr'] ?? null,
            'price'          => round((float) $validated['price'], 2),
            'old_price'      => null,
            'stock'          => $totalStock,
            'collection'     => $validated['collection'] ?? 'general',
            'images'         => $variants,
            'sizes'          => $sizes,
            'is_active'      => true,
        ]);

        $product->load('category');

        return response()->json([
            'message' => 'Product created successfully',
            'data' => $this->formatProduct($product),
        ], 201);
    }

    public function show($id)
    {
        $product = Product::with('category')->findOrFail($id);

        return response()->json($this->formatProduct($product));
    }

    public function update(Request $request, $id)
    {
        $product = Product::findOrFail($id);

        $validated = $request->validate([
            'category_id'       => 'required|exists:categories,id',
            'name_ar'           => 'required|string|max:255',
            'name_fr'           => 'required|string|max:255',
            'description_ar'    => 'nullable|string',
            'description_fr'    => 'nullable|string',
            'price'             => 'required|numeric|min:0',
            'collection'        => 'nullable|string|max:255',
            'sizes'             => 'nullable',
            'existing_variants' => 'nullable',
            'images.*'          => 'nullable|image|mimes:jpg,jpeg,png,webp|max:4096',
            'variant_sizes'     => 'nullable|array',
            'variant_sizes.*'   => 'nullable',
        ]);

        $oldVariants = $this->normalizeVariants($product->images, (int) $product->stock);

        $newPrice = round((float) $validated['price'], 2);
        $currentPrice = round((float) $product->price, 2);
        $currentOldPrice = $product->old_price;

        $oldPriceValue = $currentOldPrice;

        if ($newPrice < $currentPrice) {
            $oldPriceValue = $currentPrice;
        } elseif ($newPrice > $currentPrice) {
            $oldPriceValue = null;
        }

        $productData = [
            'category_id'    => $validated['category_id'],
            'name_ar'        => $validated['name_ar'],
            'name_fr'        => $validated['name_fr'],
            'description_ar' => $validated['description_ar'] ?? null,
            'description_fr' => $validated['description_fr'] ?? null,
            'price'          => $newPrice,
            'old_price'      => $oldPriceValue,
            'collection'     => $validated['collection'] ?? $product->collection ?? 'general',
            'sizes'          => $this->normalizeSizes($request->input('sizes')),
        ];

        $keptVariants = $this->parseExistingVariants($request->input('existing_variants'));
        $keptPaths = collect($keptVariants)->pluck('image_path')->filter()->values()->toArray();

        foreach ($oldVariants as $oldVariant) {
            $oldPath = $oldVariant['image_path'] ?? null;

            if ($oldPath && !in_array($oldPath, $keptPaths, true)) {
                $this->deleteProductImage($oldPath);
            }
        }

        $newVariants = [];
        $variantSizes = $request->input('variant_sizes', []);

        if ($request->hasFile('images')) {
            foreach ($request->file('images') as $index => $file) {
                $path = $this->storeProductImage($file);

                $newVariants[] = [
                    'image_path' => $path,
                    'sizes' => $this->parseVariantSizes($variantSizes[$index] ?? []),
                ];
            }
        }

        $finalVariants = array_values(array_merge($keptVariants, $newVariants));
        $totalStock = collect($finalVariants)->sum(function ($variant) {
            return collect($variant['sizes'] ?? [])->sum(function ($sizeRow) {
                return (int) ($sizeRow['stock'] ?? 0);
            });
        });

        $productData['images'] = $finalVariants;
        $productData['stock'] = $totalStock;

        $product->update($productData);
        $product->load('category');

        return response()->json([
            'message' => 'Product updated successfully',
            'data' => $this->formatProduct($product),
        ]);
    }

    public function destroy($id)
    {
        $product = Product::findOrFail($id);

        $variants = $this->normalizeVariants($product->images, (int) $product->stock);

        foreach ($variants as $variant) {
            $path = $variant['image_path'] ?? null;

            if ($path) {
                $this->deleteProductImage($path);
            }
        }

        $product->delete();

        return response()->json([
            'message' => 'Product deleted successfully',
        ]);
    }

    public function getProductsByCategory($slug, Request $request)
    {
        $category = Category::where('slug', $slug)->firstOrFail();

        $query = Product::with('category')
            ->where('category_id', $category->id)
            ->where(function ($q) {
                $q->where('is_active', true)->orWhereNull('is_active');
            })
            ->latest();

        if ($request->filled('search')) {
            $search = $request->search;

            $query->where(function ($q) use ($search) {
                $q->where('name_ar', 'like', "%{$search}%")
                    ->orWhere('name_fr', 'like', "%{$search}%")
                    ->orWhere('description_ar', 'like', "%{$search}%")
                    ->orWhere('description_fr', 'like', "%{$search}%")
                    ->orWhere('collection', 'like', "%{$search}%");
            });
        }

        $products = $query->get()->map(function ($product) {
            return $this->formatProduct($product);
        });

        return response()->json([
            'category_name' => $category->name_fr ?? $category->name_ar,
            'category' => $category,
            'products' => $products,
        ]);
    }

    private function storeProductImage($file): string
    {
        $path = $file->store('products', 'public');

        $this->syncImageToPublicApiStorage($path);

        return $path;
    }

    private function syncImageToPublicApiStorage(string $relativePath): void
    {
        $sourceFullPath = storage_path('app/public/' . $relativePath);

        if (!file_exists($sourceFullPath)) {
            return;
        }

        $destinationBase = base_path('../public_html/api/storage');

        if (!is_dir($destinationBase)) {
            @mkdir($destinationBase, 0755, true);
        }

        $destinationFullPath = $destinationBase . DIRECTORY_SEPARATOR . str_replace('/', DIRECTORY_SEPARATOR, $relativePath);
        $destinationDir = dirname($destinationFullPath);

        if (!is_dir($destinationDir)) {
            @mkdir($destinationDir, 0755, true);
        }

        @copy($sourceFullPath, $destinationFullPath);
    }

    private function deleteProductImage(string $relativePath): void
    {
        if (Storage::disk('public')->exists($relativePath)) {
            Storage::disk('public')->delete($relativePath);
        }

        $publicCopy = dirname(__DIR__, 5) . '/public_html/api/storage/' . $relativePath;

        if (file_exists($publicCopy)) {
            @unlink($publicCopy);
        }
    }

    private function normalizeSizes($sizes)
    {
        if (is_null($sizes) || $sizes === '') {
            return [];
        }

        if (is_string($sizes)) {
            $decoded = json_decode($sizes, true);
            if (json_last_error() === JSON_ERROR_NONE && is_array($decoded)) {
                return array_values($decoded);
            }

            return [$sizes];
        }

        if (is_array($sizes)) {
            return array_values($sizes);
        }

        return [];
    }

    private function parseVariantSizes($variantSizes): array
    {
        if (is_null($variantSizes) || $variantSizes === '') {
            return [];
        }

        if (is_string($variantSizes)) {
            $decoded = json_decode($variantSizes, true);
            if (json_last_error() === JSON_ERROR_NONE) {
                $variantSizes = $decoded;
            }
        }

        if (!is_array($variantSizes)) {
            return [];
        }

        $normalized = [];

        foreach ($variantSizes as $row) {
          if (is_array($row) && isset($row['size'])) {
              $normalized[] = [
                  'size' => (string) $row['size'],
                  'stock' => max(0, (int) ($row['stock'] ?? 0)),
              ];
          }
        }

        return array_values($normalized);
    }

    private function normalizeVariants($images, int $fallbackStock = 0): array
    {
        if (is_null($images) || $images === '') {
            return [];
        }

        if (is_string($images)) {
            $decoded = json_decode($images, true);
            if (json_last_error() === JSON_ERROR_NONE) {
                $images = $decoded;
            } else {
                $images = [$images];
            }
        }

        if (!is_array($images)) {
            return [];
        }

        $normalized = [];

        foreach ($images as $index => $item) {
            if (is_string($item)) {
                $normalized[] = [
                    'image_path' => $item,
                    'sizes' => $index === 0 && $fallbackStock > 0
                        ? [['size' => 'Standard', 'stock' => $fallbackStock]]
                        : [],
                ];
            } elseif (is_array($item)) {
                $normalized[] = [
                    'image_path' => $item['image_path'] ?? ($item['path'] ?? null),
                    'sizes' => $this->parseVariantSizes($item['sizes'] ?? []),
                ];
            }
        }

        return array_values(array_filter($normalized, function ($variant) {
            return !empty($variant['image_path']);
        }));
    }

    private function parseExistingVariants($variants): array
    {
        if (is_null($variants) || $variants === '') {
            return [];
        }

        if (is_string($variants)) {
            $decoded = json_decode($variants, true);
            if (json_last_error() === JSON_ERROR_NONE) {
                $variants = $decoded;
            } else {
                return [];
            }
        }

        if (!is_array($variants)) {
            return [];
        }

        return array_values(array_map(function ($variant) {
            return [
                'image_path' => $variant['image_path'] ?? null,
                'sizes' => $this->parseVariantSizes($variant['sizes'] ?? []),
            ];
        }, array_filter($variants, function ($variant) {
            return is_array($variant) && !empty($variant['image_path']);
        })));
    }

    private function formatProduct($product)
    {
        $variants = $this->normalizeVariants($product->images, (int) $product->stock);
        $totalStock = collect($variants)->sum(function ($variant) {
            return collect($variant['sizes'] ?? [])->sum(function ($sizeRow) {
                return (int) ($sizeRow['stock'] ?? 0);
            });
        });

        return [
            'id'             => $product->id,
            'category_id'    => $product->category_id,
            'category'       => $product->category,
            'name_ar'        => $product->name_ar,
            'name_fr'        => $product->name_fr,
            'description_ar' => $product->description_ar,
            'description_fr' => $product->description_fr,
            'price'          => $product->price,
            'old_price'      => $product->old_price,
            'stock'          => $totalStock,
            'collection'     => $product->collection,
            'images'         => array_values(array_map(function ($variant) {
                return $variant['image_path'];
            }, $variants)),
            'variants'       => array_values(array_map(function ($variant) {
                return [
                    'image_path' => $variant['image_path'] ?? null,
                    'sizes' => array_values($variant['sizes'] ?? []),
                ];
            }, $variants)),
            'sizes'          => $this->normalizeSizes($product->sizes),
            'is_active'      => $product->is_active,
            'created_at'     => $product->created_at,
            'updated_at'     => $product->updated_at,
        ];
    }
}