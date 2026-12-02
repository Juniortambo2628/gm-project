<?php

namespace App\Http\Requests;

use App\Models\BlogPost;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateBlogPostRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        $postId = $this->route('id');

        return [
            'title' => 'required|string|max:255',
            'slug' => [
                'nullable',
                'string',
                'max:255',
                Rule::unique('blog_posts', 'slug')->ignore($postId),
            ],
            'type' => ['sometimes', 'string', Rule::in([BlogPost::TYPE_ORIGINAL, BlogPost::TYPE_EXTERNAL])],
            'external_url' => ['nullable', 'required_if:type,'.BlogPost::TYPE_EXTERNAL, 'url:http,https', 'max:2048'],
            'source_name' => 'nullable|string|max:255',
            'source_logo_path' => 'nullable|string|max:2048',
            'excerpt' => 'required|string',
            // Shared articles link out to the original, so they have no body of their own.
            'content' => ['nullable', 'required_unless:type,'.BlogPost::TYPE_EXTERNAL, 'string'],
            'image_path' => 'nullable|string',
            'status' => ['required', 'string', Rule::in(['draft', 'published'])],
            'published_at' => 'nullable|date',
        ];
    }
}
