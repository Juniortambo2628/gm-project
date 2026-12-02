<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class UpdateServiceRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'name' => 'required|string|max:255',
            'type' => 'required|string|max:255',
            'duration' => 'required|string|max:255',
            'price' => 'required|numeric|gt:0',
            // Display-only regular price; must exceed the charged price to read as a discount.
            'compare_at_price' => 'nullable|numeric|gt:price',
            'currency' => 'required|string|max:10',
            'features' => 'nullable|array',
            'is_active' => 'boolean',
            'description' => 'nullable|string',
        ];
    }
}
