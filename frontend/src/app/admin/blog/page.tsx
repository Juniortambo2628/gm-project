"use client";
import React, { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Plus, Trash2, Edit, Calendar, Image as ImageIcon, X, Save, RefreshCcw, Link2, Wand2, PenLine } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/Textarea";
import { Dialog } from "@/components/ui/dialog";
import axiosInstance from "@/lib/axios";
import { toast } from "sonner";
import { AdminListPage } from "@/components/admin/AdminListPage";
import { ConfirmDeleteDialog } from "@/components/admin/ConfirmDeleteDialog";
import { EmptyState } from "@/components/ui/EmptyState";
import { BlogPost, LinkPreview, isExternalPost } from "@/lib/api";
import { isAxiosError } from "@/lib/utils";
import { useAdminFetch } from "@/hooks/useAdminFetch";
import dynamic from "next/dynamic";
import Image from "next/image";

const FilePondUploader = dynamic(() => import("@/components/admin/FilePondUploader"), { ssr: false });

const emptyPost: BlogPost = {
  title: '',
  type: 'original',
  excerpt: '',
  content: '',
  status: 'draft',
  image_path: ''
};

const emptySharedPost: BlogPost = {
  ...emptyPost,
  type: 'external',
  content: null,
  external_url: '',
  source_name: '',
  source_logo_path: '',
};

export default function BlogManagementPage() {
  const { data, loading, refetch } = useAdminFetch<BlogPost[]>("/cms/blog", {
    errorMessage: "Failed to fetch blog posts",
  });
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [editingPost, setEditingPost] = useState<BlogPost>(emptyPost);
  const [deleteTarget, setDeleteTarget] = useState<number | null>(null);
  const [fetchingPreview, setFetchingPreview] = useState(false);
  const isShared = editingPost.type === 'external';

  const handleCreateNew = () => {
    setEditingPost({ ...emptyPost });
    setIsModalOpen(true);
  };

  const handleShareLink = () => {
    setEditingPost({ ...emptySharedPost });
    setIsModalOpen(true);
  };

  const handleFetchPreview = async () => {
    const url = editingPost.external_url?.trim();
    if (!url) {
      toast.error("Paste the article link first");
      return;
    }
    setFetchingPreview(true);
    try {
      const res = await axiosInstance.post<{ data: LinkPreview }>("/cms/blog/link-preview", { url });
      const preview = res.data.data;
      // Fill blanks only, so details already typed in are kept.
      setEditingPost((post) => ({
        ...post,
        external_url: preview.external_url,
        title: post.title || preview.title,
        excerpt: post.excerpt || preview.excerpt,
        image_path: post.image_path || preview.image_path || '',
        source_name: post.source_name || preview.source_name,
        source_logo_path: post.source_logo_path || preview.source_logo_path || '',
      }));
      toast.success("Article details filled in. Check them before publishing.");
    } catch (error) {
      const message = isAxiosError(error) ? error.response?.data?.message : undefined;
      toast.error(message || "Could not read that link. You can fill in the details by hand.");
    } finally {
      setFetchingPreview(false);
    }
  };

  const handleEdit = (post: BlogPost) => {
    setEditingPost({ ...post });
    setIsModalOpen(true);
  };

  const handleSave = async () => {
    if (isShared) {
      if (!editingPost.external_url || !editingPost.title || !editingPost.excerpt) {
        toast.error("Link, title and description are required");
        return;
      }
    } else if (!editingPost.title || !editingPost.content || !editingPost.excerpt) {
      toast.error("Title, excerpt and content are required");
      return;
    }

    setSaving(true);
    try {
      if (editingPost.id) {
        await axiosInstance.put(`/cms/blog/${editingPost.id}`, editingPost);
        toast.success("Post updated");
      } else {
        await axiosInstance.post("/cms/blog", editingPost);
        toast.success("Post created");
      }
      setIsModalOpen(false);
      refetch();
    } catch (error) {
      const message = isAxiosError(error) ? error.response?.data?.message : undefined;
      toast.error(message || "Failed to save post");
    } finally {
      setSaving(false);
    }
  };

  const deletePost = async (id: number) => {
    try {
      await axiosInstance.delete(`/cms/blog/${id}`);
      toast.success("Post deleted");
      refetch();
    } catch {
      toast.error("Failed to delete post");
    } finally {
      setDeleteTarget(null);
    }
  };

  return (
    <AdminListPage
      title="Blog Management"
      description="Write your own articles or share good reads from elsewhere."
      isLoading={loading}
      action={
        <div className="flex flex-wrap gap-3">
          <Button onClick={handleShareLink} variant="outline" className="rounded-full px-6 h-12">
             <Link2 className="mr-2" size={18} /> Share a link
          </Button>
          <Button onClick={handleCreateNew} className="rounded-full px-8 h-12 shadow-lg shadow-primary/20">
             <Plus className="mr-2" size={18} /> New article
          </Button>
        </div>
      }
    >
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {data.length > 0 ? data.map((post) => (
          <Card key={post.id} className="rounded-3xl border shadow-sm hover:translate-y-[-4px] transition-all overflow-hidden bg-card group">
            <div className="aspect-video bg-muted relative overflow-hidden">
               {post.image_path ? (
                 <div className="relative w-full h-full">
                   <Image src={post.image_path} alt={post.title} fill className="object-cover group-hover:scale-105 transition-transform duration-700" />
                 </div>
               ) : (
                 <div className="w-full h-full flex items-center justify-center text-muted-foreground/30">
                    <ImageIcon size={48} />
                 </div>
               )}
               <div className="absolute top-4 left-4">
                  <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${post.status === 'published' ? 'bg-emerald-500 text-white' : 'bg-slate-500 text-white shadow-xl'}`}>
                    {post.status}
                  </span>
               </div>
               {isExternalPost(post) && (
                 <div className="absolute top-4 right-4">
                    <span className="px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-white/90 text-foreground shadow flex items-center gap-1">
                      <Link2 size={10} /> Shared
                    </span>
                 </div>
               )}
            </div>
            
            <CardContent className="p-6 space-y-4">
               <div>
                  <h3 className="text-lg font-bold line-clamp-2 mb-1">{post.title}</h3>
                   <p className="text-xs text-muted-foreground font-medium flex items-center gap-1.5 uppercase tracking-tight">
                     <Calendar size={12} /> {post.created_at ? new Date(post.created_at).toLocaleDateString() : 'Draft'}
                     {isExternalPost(post) && post.source_name && <span className="normal-case">· {post.source_name}</span>}
                   </p>
               </div>

               <p className="text-xs text-muted-foreground font-medium leading-relaxed line-clamp-2 italic">
                  {post.excerpt}
               </p>

               <div className="pt-4 border-t flex gap-2">
                  <Button onClick={() => handleEdit(post)} variant="outline" className="flex-1 rounded-xl h-10 text-[11px] font-bold">
                     <Edit size={14} className="mr-2" /> Edit
                  </Button>
                   <Button onClick={() => setDeleteTarget(post.id ?? null)} variant="ghost" className="rounded-xl h-10 w-10 text-red-500 hover:text-red-600 hover:bg-red-50 p-0 flex items-center justify-center">
                     <Trash2 size={16} />
                  </Button>
               </div>
            </CardContent>
          </Card>
        )        ) : (
          <div className="col-span-1 md:col-span-2 lg:col-span-3">
             <EmptyState title="No articles published yet." />
          </div>
        )}
      </div>

      <Dialog 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        maxWidth="4xl"
        title={isShared ? (editingPost?.id ? 'Edit Shared Article' : 'Share an Article') : (editingPost?.id ? 'Edit Article' : 'Compose New Article')}
      >
          <div className="space-y-8 py-4">
             <div role="tablist" aria-label="Article type" className="inline-flex p-1 bg-muted/40 rounded-2xl">
                {([
                  { value: 'original', label: 'My article', icon: PenLine },
                  { value: 'external', label: 'Shared link', icon: Link2 },
                ] as const).map(({ value, label, icon: Icon }) => (
                  <button
                    key={value}
                    role="tab"
                    aria-selected={(editingPost.type ?? 'original') === value}
                    onClick={() => setEditingPost({ ...editingPost, type: value })}
                    className={`px-5 h-10 rounded-xl text-xs font-bold flex items-center gap-2 transition-all ${(editingPost.type ?? 'original') === value ? 'bg-card shadow text-primary' : 'text-muted-foreground'}`}
                  >
                    <Icon size={14} /> {label}
                  </button>
                ))}
             </div>

             {isShared && (
                <div className="space-y-2">
                   <label className="text-[10px] font-black uppercase tracking-widest text-primary/60 ml-1">Article link</label>
                   <div className="flex flex-col sm:flex-row gap-3">
                      <Input
                        type="url"
                        value={editingPost.external_url || ''}
                        onChange={(e) => setEditingPost({ ...editingPost, external_url: e.target.value })}
                        onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); handleFetchPreview(); } }}
                        placeholder="https://www.example.com/insights/article"
                        className="h-14 rounded-2xl bg-muted/30 border-none font-medium px-6 flex-1"
                      />
                      <Button onClick={handleFetchPreview} disabled={fetchingPreview} variant="outline" className="h-14 rounded-2xl px-6 font-bold">
                         {fetchingPreview ? <RefreshCcw className="animate-spin mr-2" size={16} /> : <Wand2 className="mr-2" size={16} />}
                         Fetch details
                      </Button>
                   </div>
                   <p className="text-xs text-muted-foreground ml-1">
                      Paste a link and press Fetch details to fill in the title, first two sentences, picture and the publisher&apos;s logo. Visitors are sent to the original article.
                   </p>
                </div>
             )}

             <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-6">
                   <div className="space-y-2">
                      <label className="text-[10px] font-black uppercase tracking-widest text-primary/60 ml-1">Article Title</label>
                      <Input 
                        value={editingPost?.title || ''}
                        onChange={(e) => setEditingPost({...editingPost, title: e.target.value})}
                        placeholder="Enter catchy headline..."
                        className="h-14 rounded-2xl bg-muted/30 border-none font-bold px-6 text-lg"
                      />
                   </div>

                   <div className="space-y-2">
                      <label className="text-[10px] font-black uppercase tracking-widest text-primary/60 ml-1">{isShared ? 'Short description' : 'Short Excerpt'}</label>
                      <Textarea 
                        rows={3}
                        value={editingPost?.excerpt || ''}
                        onChange={(e) => setEditingPost({...editingPost, excerpt: e.target.value})}
                        placeholder="Brief summary for list view..."
                        className="rounded-2xl bg-muted/30 border-none font-medium px-6 py-4 text-sm"
                      />
                   </div>

                   {isShared && (
                      <div className="space-y-2">
                         <label className="text-[10px] font-black uppercase tracking-widest text-primary/60 ml-1">Publisher</label>
                         <div className="flex items-center gap-3">
                            {editingPost.source_logo_path ? (
                              <div className="relative w-12 h-12 shrink-0 rounded-xl overflow-hidden border bg-white">
                                 <Image src={editingPost.source_logo_path} alt="Publisher logo" fill unoptimized className="object-contain p-1" />
                              </div>
                            ) : null}
                            <Input
                              value={editingPost.source_name || ''}
                              onChange={(e) => setEditingPost({ ...editingPost, source_name: e.target.value })}
                              placeholder="e.g. McKinsey & Company"
                              className="h-12 rounded-xl bg-muted/30 border-none font-bold px-4"
                            />
                            {editingPost.source_logo_path ? (
                              <Button onClick={() => setEditingPost({ ...editingPost, source_logo_path: '' })} variant="ghost" size="sm" className="shrink-0 text-xs">
                                 Remove logo
                              </Button>
                            ) : null}
                         </div>
                      </div>
                   )}

                   <div className="flex gap-4">
                      <div className="flex-1 space-y-2">
                         <label className="text-[10px] font-black uppercase tracking-widest text-primary/60 ml-1">Status</label>
                         <select 
                           value={editingPost?.status || 'draft'}
                            onChange={(e) => setEditingPost({...editingPost, status: e.target.value as 'draft' | 'published'})}
                           className="w-full h-12 bg-muted/30 rounded-xl px-4 text-sm font-bold border-none outline-none"
                         >
                            <option value="draft">Draft</option>
                            <option value="published">Published</option>
                         </select>
                      </div>
                      <div className="flex-1 space-y-2">
                         <label className="text-[10px] font-black uppercase tracking-widest text-primary/60 ml-1">Published Date</label>
                         <Input 
                           type="date"
                           value={editingPost?.published_at?.split('T')[0] || ''}
                           onChange={(e) => setEditingPost({...editingPost, published_at: e.target.value})}
                           className="h-12 bg-muted/30 rounded-xl border-none font-bold"
                         />
                      </div>
                   </div>
                </div>

                <div className="space-y-6">
                   <label className="text-[10px] font-black uppercase tracking-widest text-primary/60 ml-1">Featured Image</label>
                   <FilePondUploader 
                      uploadKey="blog_image"
                      label="Upload post image"
                      onSuccess={(url) => setEditingPost({...editingPost, image_path: url})}
                      onProcessFile={() => setSaving(true)}
                      onProcessFileEnd={() => setSaving(false)}
                   />
                   {editingPost?.image_path && (
                      <div className="relative aspect-video rounded-2xl overflow-hidden border">
                         <Image src={editingPost.image_path} alt="Preview" fill className="object-cover" />
                         <Button onClick={() => setEditingPost({...editingPost, image_path: ''})} className="absolute top-2 right-2 w-8 h-8 rounded-full p-0 bg-red-500 text-white" size="sm">
                            <X size={14} />
                         </Button>
                      </div>
                   )}
                </div>
             </div>

             {!isShared && (
             <div className="space-y-2 pt-4 border-t">
                <label className="text-[10px] font-black uppercase tracking-widest text-primary/60 ml-1">Article Content</label>
                <Textarea 
                  rows={15}
                  value={editingPost?.content || ''}
                  onChange={(e) => setEditingPost({...editingPost, content: e.target.value})}
                  placeholder="Tell your story..."
                  className="rounded-[32px] bg-muted/30 border-none font-medium p-8 leading-relaxed text-lg"
                />
             </div>
             )}

             <div className="flex justify-end gap-3 pt-6">
                <Button variant="ghost" onClick={() => setIsModalOpen(false)} className="rounded-xl px-8 h-12 font-bold">Cancel</Button>
                <Button onClick={handleSave} disabled={saving} className="rounded-xl px-12 h-12 font-black shadow-xl shadow-primary/20">
                   {saving ? <RefreshCcw className="animate-spin mr-2" size={18} /> : <Save className="mr-2" size={18} />}
                   {editingPost?.id ? 'Update Article' : isShared ? 'Save Shared Article' : 'Post Article'}
                </Button>
             </div>
          </div>
      </Dialog>

      <ConfirmDeleteDialog
        isOpen={deleteTarget !== null}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => { if (deleteTarget) deletePost(deleteTarget); }}
        title="Delete blog post"
        description="Are you sure you want to delete this blog post? This action cannot be undone."
      />
    </AdminListPage>
  );
}
