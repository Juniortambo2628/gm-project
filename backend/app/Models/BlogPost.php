<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Support\Str;

class BlogPost extends Model
{
    use HasFactory, SoftDeletes;

    public const TYPE_ORIGINAL = 'original';

    public const TYPE_EXTERNAL = 'external';

    protected $fillable = [
        'title',
        'slug',
        'type',
        'external_url',
        'source_name',
        'source_logo_path',
        'excerpt',
        'content',
        'image_path',
        'published_at',
        'status',
    ];

    protected $attributes = [
        'type' => self::TYPE_ORIGINAL,
    ];

    protected $casts = [
        'published_at' => 'datetime',
    ];

    protected static function booted(): void
    {
        // The admin form only collects a title, so derive a unique slug from it.
        static::saving(function (BlogPost $post) {
            if (blank($post->slug)) {
                $post->slug = static::uniqueSlug((string) $post->title, $post->id);
            }
        });
    }

    public function isExternal(): bool
    {
        return $this->type === self::TYPE_EXTERNAL;
    }

    public static function uniqueSlug(string $title, ?int $ignoreId = null): string
    {
        $base = Str::slug($title) ?: 'article';
        $base = Str::limit($base, 200, '');
        $slug = $base;
        $suffix = 2;

        while (static::withTrashed()
            ->where('slug', $slug)
            ->when($ignoreId, fn ($q) => $q->whereKeyNot($ignoreId))
            ->exists()) {
            $slug = "{$base}-{$suffix}";
            $suffix++;
        }

        return $slug;
    }
}
