<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Order;
use App\Models\OrderItem;
use App\Models\Product;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class OrderController extends Controller
{
    public function index()
    {
        $orders = Order::with(['items.product', 'city'])
            ->latest()
            ->get();

        return response()->json($orders);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'customer_name' => 'required|string|max:255',
            'phone' => 'required|string|max:50',
            'address' => 'required|string',
            'city_id' => 'required|integer|exists:cities,id',
            'custom_city' => 'nullable|string|max:255',
            'total_price' => 'required|numeric|min:0',
            'items' => 'required|array|min:1',
            'items.*.product_id' => 'required|integer|exists:products,id',
            'items.*.quantity' => 'required|integer|min:1',
            'items.*.price' => 'required|numeric|min:0',
            'items.*.selected_size' => 'nullable|string|max:50',
            'items.*.selected_image' => 'nullable|string|max:255',
        ]);

        DB::beginTransaction();

        try {
            foreach ($validated['items'] as $item) {
                $product = Product::lockForUpdate()->find($item['product_id']);

                if (!$product) {
                    DB::rollBack();
                    return response()->json([
                        'message' => 'Produit introuvable',
                    ], 404);
                }

                $variants = $this->normalizeVariants($product->images, (int) $product->stock);
                $selectedImage = $item['selected_image'] ?? null;
                $selectedSize = $item['selected_size'] ?? null;

                if (empty($variants)) {
                    DB::rollBack();
                    return response()->json([
                        'message' => "Aucune image/variante disponible pour {$product->name_fr}.",
                    ], 422);
                }

                $variantIndex = $this->findVariantIndex($variants, $selectedImage);

                if ($variantIndex === null) {
                    DB::rollBack();
                    return response()->json([
                        'message' => "La variante choisie pour {$product->name_fr} est introuvable.",
                    ], 422);
                }

                $sizeIndex = $this->findSizeIndex($variants[$variantIndex]['sizes'] ?? [], $selectedSize);

                if ($sizeIndex === null) {
                    DB::rollBack();
                    return response()->json([
                        'message' => "La taille choisie pour {$product->name_fr} est introuvable.",
                    ], 422);
                }

                $variantStock = (int) ($variants[$variantIndex]['sizes'][$sizeIndex]['stock'] ?? 0);

                if ($variantStock <= 0) {
                    DB::rollBack();
                    return response()->json([
                        'message' => "La taille choisie de {$product->name_fr} est en rupture de stock.",
                    ], 422);
                }

                if ((int) $item['quantity'] > $variantStock) {
                    DB::rollBack();
                    return response()->json([
                        'message' => "Stock insuffisant pour {$product->name_fr}. Stock disponible: {$variantStock}.",
                    ], 422);
                }
            }

            $order = Order::create([
                'customer_name' => $validated['customer_name'],
                'phone' => $validated['phone'],
                'address' => $validated['address'],
                'city_id' => $validated['city_id'],
                'custom_city' => $validated['custom_city'] ?? null,
                'total_price' => $validated['total_price'],
                'status' => 'pending',
            ]);

            foreach ($validated['items'] as $item) {
                $product = Product::lockForUpdate()->find($item['product_id']);
                $variants = $this->normalizeVariants($product->images, (int) $product->stock);
                $selectedImage = $item['selected_image'] ?? null;
                $selectedSize = $item['selected_size'] ?? null;

                $variantIndex = $this->findVariantIndex($variants, $selectedImage);
                $sizeIndex = $this->findSizeIndex($variants[$variantIndex]['sizes'] ?? [], $selectedSize);

                OrderItem::create([
                    'order_id' => $order->id,
                    'product_id' => $item['product_id'],
                    'quantity' => $item['quantity'],
                    'price' => $item['price'],
                    'selected_size' => $selectedSize,
                    'selected_image' => $selectedImage,
                ]);

                $variants[$variantIndex]['sizes'][$sizeIndex]['stock'] = max(
                    0,
                    (int) $variants[$variantIndex]['sizes'][$sizeIndex]['stock'] - (int) $item['quantity']
                );

                $product->images = $variants;
                $product->stock = $this->sumTotalStock($variants);
                $product->save();
            }

            DB::commit();

            return response()->json([
                'message' => 'Commande créée avec succès',
                'order' => $order->load(['items.product', 'city']),
            ], 201);
        } catch (\Throwable $e) {
            DB::rollBack();

            return response()->json([
                'message' => 'Erreur serveur lors de la création de la commande',
                'error' => $e->getMessage(),
            ], 500);
        }
    }

    public function confirm($id)
    {
        $order = Order::findOrFail($id);
        $order->update(['status' => 'confirmed']);

        return response()->json([
            'message' => 'Commande confirmée',
            'order' => $order,
        ]);
    }

    public function destroy($id)
    {
        DB::beginTransaction();

        try {
            $order = Order::with('items.product')->findOrFail($id);

            foreach ($order->items as $item) {
                if ($item->product) {
                    $product = Product::lockForUpdate()->find($item->product->id);
                    $variants = $this->normalizeVariants($product->images, (int) $product->stock);
                    $variantIndex = $this->findVariantIndex($variants, $item->selected_image);
                    $sizeIndex = $variantIndex !== null
                        ? $this->findSizeIndex($variants[$variantIndex]['sizes'] ?? [], $item->selected_size)
                        : null;

                    if ($variantIndex !== null && $sizeIndex !== null) {
                        $variants[$variantIndex]['sizes'][$sizeIndex]['stock'] =
                            (int) $variants[$variantIndex]['sizes'][$sizeIndex]['stock'] + (int) $item->quantity;

                        $product->images = $variants;
                        $product->stock = $this->sumTotalStock($variants);
                        $product->save();
                    }
                }
            }

            $order->items()->delete();
            $order->delete();

            DB::commit();

            return response()->json([
                'message' => 'Commande supprimée et stock restauré',
            ]);
        } catch (\Throwable $e) {
            DB::rollBack();

            return response()->json([
                'message' => 'Erreur lors de la suppression',
                'error' => $e->getMessage(),
            ], 500);
        }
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
                    'color_name' => '',
                    'sizes' => $index === 0 && $fallbackStock > 0
                        ? [['size' => 'Standard', 'stock' => $fallbackStock]]
                        : [],
                ];
            } elseif (is_array($item)) {
                $normalized[] = [
                    'image_path' => $item['image_path'] ?? null,
                    'color_name' => $item['color_name'] ?? '',
                    'sizes' => $this->normalizeVariantSizes($item['sizes'] ?? []),
                ];
            }
        }

        return array_values(array_filter($normalized, function ($variant) {
            return !empty($variant['image_path']);
        }));
    }

    private function normalizeVariantSizes($sizes): array
    {
        if (is_null($sizes) || $sizes === '') {
            return [];
        }

        if (is_string($sizes)) {
            $decoded = json_decode($sizes, true);
            if (json_last_error() === JSON_ERROR_NONE) {
                $sizes = $decoded;
            } else {
                return [];
            }
        }

        if (!is_array($sizes)) {
            return [];
        }

        $normalized = [];

        foreach ($sizes as $row) {
            if (is_array($row) && isset($row['size'])) {
                $normalized[] = [
                    'size' => (string) $row['size'],
                    'stock' => max(0, (int) ($row['stock'] ?? 0)),
                ];
            }
        }

        return array_values($normalized);
    }

    private function findVariantIndex(array $variants, ?string $selectedImage): ?int
    {
        if (empty($variants)) {
            return null;
        }

        if (!$selectedImage && count($variants) === 1) {
            return 0;
        }

        foreach ($variants as $index => $variant) {
            if (($variant['image_path'] ?? null) === $selectedImage) {
                return $index;
            }
        }

        return null;
    }

    private function findSizeIndex(array $sizes, ?string $selectedSize): ?int
    {
        if (empty($sizes)) {
            return null;
        }

        foreach ($sizes as $index => $row) {
            if (($row['size'] ?? null) === $selectedSize) {
                return $index;
            }
        }

        return null;
    }

    private function sumTotalStock(array $variants): int
    {
        return (int) collect($variants)->sum(function ($variant) {
            return collect($variant['sizes'] ?? [])->sum(function ($row) {
                return (int) ($row['stock'] ?? 0);
            });
        });
    }
}