<?php

namespace App\Http\Controllers\API;

use App\Http\Requests\StoreBlogPostRequest;
use App\Http\Requests\UpdateBlogPostRequest;
use App\Http\Resources\BlogPostResource;
use App\Models\BlogPost;
use App\Services\LinkPreviewException;
use App\Services\LinkPreviewService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class BlogController extends BaseCrudController
{
    protected string $modelClass = BlogPost::class;

    protected string $resourceClass = BlogPostResource::class;

    protected ?string $storeRequestClass = StoreBlogPostRequest::class;

    protected ?string $updateRequestClass = UpdateBlogPostRequest::class;

    protected ?int $perPage = 15;

    /**
     * Prefill a shared (external) article from its link: title, excerpt,
     * image and the source's name and logo.
     */
    public function linkPreview(Request $request, LinkPreviewService $previews): JsonResponse
    {
        $data = $request->validate([
            'url' => 'required|url:http,https|max:2048',
        ]);

        try {
            return response()->json(['data' => $previews->preview($data['url'])]);
        } catch (LinkPreviewException $e) {
            return response()->json(['message' => $e->getMessage()], 422);
        }
    }
}
