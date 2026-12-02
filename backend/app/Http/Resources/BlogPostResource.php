<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class BlogPostResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'title' => $this->title,
            'slug' => $this->slug,
            'type' => $this->type ?? 'original',
            'external_url' => $this->external_url,
            'source_name' => $this->source_name,
            'source_logo_path' => $this->source_logo_path,
            'excerpt' => $this->excerpt,
            'content' => $this->content,
            'image_path' => $this->image_path,
            'published_at' => $this->published_at,
            'status' => $this->status,
            'created_at' => $this->created_at,
            'updated_at' => $this->updated_at,
        ];
    }
}
