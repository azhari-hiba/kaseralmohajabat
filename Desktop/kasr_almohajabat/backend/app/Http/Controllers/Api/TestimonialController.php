<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Testimonial;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

class TestimonialController extends Controller
{
    private function testimonialUploadPath()
    {
        return base_path('../public_html/api/storage/testimonials');
    }

    public function index()
    {
        $testimonials = Testimonial::where('is_active', true)
            ->orderBy('display_order')
            ->latest()
            ->get();

        return response()->json($testimonials);
    }

    public function adminIndex()
    {
        $testimonials = Testimonial::orderBy('display_order')
            ->latest()
            ->get();

        return response()->json($testimonials);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'client_name' => 'required|string|max:255',
            'message' => 'required|string',
            'image' => 'nullable|image|mimes:jpg,jpeg,png,webp|max:4096',
            'is_active' => 'nullable|boolean',
            'display_order' => 'nullable|integer|min:0',
        ]);

        $imagePath = null;

        if ($request->hasFile('image')) {
            $image = $request->file('image');

            $filename = Str::random(40) . '.' . $image->getClientOriginalExtension();

            $destination = $this->testimonialUploadPath();

            if (!file_exists($destination)) {
                mkdir($destination, 0775, true);
            }

            $image->move($destination, $filename);

            $imagePath = 'testimonials/' . $filename;
        }

        $testimonial = Testimonial::create([
            'client_name'   => $validated['client_name'],
            'message'       => $validated['message'],
            'image'         => $imagePath,
            'is_active'     => $request->boolean('is_active', true),
            'display_order' => $validated['display_order'] ?? 0,
        ]);

        return response()->json([
            'message' => 'Avis ajouté avec succès',
            'data' => $testimonial,
        ], 201);
    }

    public function update(Request $request, $id)
    {
        $testimonial = Testimonial::findOrFail($id);

        $validated = $request->validate([
            'client_name' => 'required|string|max:255',
            'message' => 'required|string',
            'image' => 'nullable|image|mimes:jpg,jpeg,png,webp|max:4096',
            'is_active' => 'nullable|boolean',
            'display_order' => 'nullable|integer|min:0',
        ]);

        $imagePath = $testimonial->image;

        if ($request->hasFile('image')) {
            if ($testimonial->image) {
                $oldImage = base_path('../public_html/api/storage/' . $testimonial->image);

                if (file_exists($oldImage)) {
                    unlink($oldImage);
                }
            }

            $image = $request->file('image');

            $filename = Str::random(40) . '.' . $image->getClientOriginalExtension();

            $destination = $this->testimonialUploadPath();

            if (!file_exists($destination)) {
                mkdir($destination, 0775, true);
            }

            $image->move($destination, $filename);

            $imagePath = 'testimonials/' . $filename;
        }

        $testimonial->update([
            'client_name'   => $validated['client_name'],
            'message'       => $validated['message'],
            'image'         => $imagePath,
            'is_active'     => $request->boolean('is_active', true),
            'display_order' => $validated['display_order'] ?? 0,
        ]);

        return response()->json([
            'message' => 'Avis modifié avec succès',
            'data' => $testimonial,
        ]);
    }

    public function destroy($id)
    {
        $testimonial = Testimonial::findOrFail($id);

        if ($testimonial->image) {
            $image = base_path('../public_html/api/storage/' . $testimonial->image);

            if (file_exists($image)) {
                unlink($image);
            }
        }

        $testimonial->delete();

        return response()->json([
            'message' => 'Avis supprimé avec succès',
        ]);
    }
}