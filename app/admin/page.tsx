"use client";

import { useCallback, useEffect, useState, type FormEvent } from 'react';
import Link from 'next/link';
import { useAuth } from '@/lib/firebase/auth';
import { hasFirebaseConfiguration } from '@/lib/firebase/client';
import { postSchema, projectSchema, slugify } from '@/lib/validation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Loader2, LogOut, Plus, RefreshCw, FileText, FolderKanban, Inbox, Globe, LockKeyhole } from 'lucide-react';
import { toast } from 'sonner';
import { Post, Project, Message, MailDoc } from '@/lib/types';
import { getAdminPosts, createAdminPost, updateAdminPost, deleteAdminPost, getAdminProjects, createAdminProject, updateAdminProject, deleteAdminProject, getAdminMessages, markAdminMessageRead, deleteAdminMessage, getAdminMail, uploadImage } from '@/lib/firebase/admin-client-services';
import { AnalyticsTab } from '@/components/admin/analytics-tab';
import { MailLogTab } from '@/components/admin/mail-log-tab';
import { ReplyDialog } from '@/components/admin/reply-dialog';
import { ContentPreview } from '@/components/admin/content-preview';
import { MarkdownEditor } from '@/components/admin/markdown-editor';

type PostForm = Omit<Post, 'id' | 'createdAt' | 'updatedAt'>;
type ProjectForm = Omit<Project, 'id' | 'createdAt' | 'updatedAt'>;
const newPost = (): PostForm => ({ slug: '', title: '', excerpt: '', content: '', contentType: 'markdown', date: new Date().toISOString().slice(0, 10), image: '', readTime: 5, tags: [], published: false });
const newProject = (): ProjectForm => ({ slug: '', title: '', description: '', details: '', contentType: 'markdown', image: '', tags: [], link: '', githubUrl: '', year: '', order: 0, featured: false });
const splitTags = (value: string) => [...new Set(value.split(',').map((tag) => tag.trim()).filter(Boolean))];
const errorText = (error: unknown) => error instanceof Error ? error.message : 'Please try again';
const fetchAdminData = () => Promise.allSettled([getAdminPosts(), getAdminProjects(), getAdminMessages(), getAdminMail()]);

export default function AdminPage() {
  const { user, isAdmin, loading: authLoading, error: authError, login, logout } = useAuth();
  const [posts, setPosts] = useState<Post[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [messages, setMessages] = useState<Message[]>([]);
  const [mail, setMail] = useState<MailDoc[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loginLoading, setLoginLoading] = useState(false);
  const [postOpen, setPostOpen] = useState(false);
  const [editingPost, setEditingPost] = useState<Post | null>(null);
  const [postForm, setPostForm] = useState<PostForm>(newPost);
  const [postTags, setPostTags] = useState('');
  const [projectOpen, setProjectOpen] = useState(false);
  const [editingProject, setEditingProject] = useState<Project | null>(null);
  const [projectForm, setProjectForm] = useState<ProjectForm>(newProject);
  const [projectTags, setProjectTags] = useState('');
  const [selectedMessage, setSelectedMessage] = useState<Message | null>(null);
  const [replyTarget, setReplyTarget] = useState<Message | null>(null);
  const [preview, setPreview] = useState(false);

  const applyData = useCallback((results: Awaited<ReturnType<typeof fetchAdminData>>) => {
    setLoadError('');
    if (results[0].status === 'fulfilled') setPosts(results[0].value); else setPosts([]);
    if (results[1].status === 'fulfilled') setProjects(results[1].value); else setProjects([]);
    if (results[2].status === 'fulfilled') setMessages(results[2].value); else setMessages([]);
    if (results[3].status === 'fulfilled') setMail(results[3].value); else setMail([]);
    if (results.some((result) => result.status === 'rejected')) setLoadError('Some data could not be loaded. Check Firebase rules and indexes, then refresh.');
    setLoading(false);
  }, []);

  const loadData = useCallback(async () => {
    setLoading(true);
    applyData(await fetchAdminData());
  }, [applyData]);

  useEffect(() => {
    if (!user || !isAdmin) return;
    let active = true;
    void fetchAdminData().then((results) => { if (active) applyData(results); });
    return () => { active = false; };
  }, [user, isAdmin, applyData]);

  const handleLogin = async (event: FormEvent) => {
    event.preventDefault();
    setLoginLoading(true);
    try {
      await login(email.trim(), password);
      setPassword('');
    } catch {
      toast.error('Unable to sign in. Check your credentials and Firebase configuration.');
    } finally {
      setLoginLoading(false);
    }
  };

  const openPost = (post?: Post) => {
    setEditingPost(post || null);
    setPostForm(post ? { ...post, contentType: post.contentType || 'html' } : newPost());
    setPostTags((post?.tags || []).join(', '));
    setPreview(false);
    setPostOpen(true);
  };

  const savePost = async (event: FormEvent) => {
    event.preventDefault();
    const parsed = postSchema.safeParse({ ...postForm, tags: splitTags(postTags) });
    if (!parsed.success) { toast.error(`${parsed.error.issues[0].path.join('.')}: ${parsed.error.issues[0].message}`); return; }
    setSaving(true);
    try {
      if (editingPost?.id) await updateAdminPost(editingPost.id, parsed.data);
      else await createAdminPost(parsed.data);
      toast.success(parsed.data.published ? 'Post published' : 'Draft saved');
      setPostOpen(false);
      await loadData();
    } catch (error) {
      toast.error(`Unable to save post: ${errorText(error)}`);
    } finally {
      setSaving(false);
    }
  };

  const openProject = (project?: Project) => {
    setEditingProject(project || null);
    setProjectForm(project ? { contentType: 'markdown', details: '', link: '', githubUrl: '', year: '', ...project, slug: project.slug || slugify(project.title) } : newProject());
    setProjectTags((project?.tags || []).join(', '));
    setProjectOpen(true);
  };

  const saveProject = async (event: FormEvent) => {
    event.preventDefault();
    const parsed = projectSchema.safeParse({ ...projectForm, tags: splitTags(projectTags) });
    if (!parsed.success) { toast.error(`${parsed.error.issues[0].path.join('.')}: ${parsed.error.issues[0].message}`); return; }
    setSaving(true);
    try {
      if (editingProject?.id) await updateAdminProject(editingProject.id, parsed.data);
      else await createAdminProject(parsed.data);
      toast.success('Project saved');
      setProjectOpen(false);
      await loadData();
    } catch (error) {
      toast.error(`Unable to save project: ${errorText(error)}`);
    } finally {
      setSaving(false);
    }
  };

  const remove = async (kind: 'post' | 'project' | 'message', id: string) => {
    if (!window.confirm(`Permanently delete this ${kind}? This cannot be undone.`)) return;
    setSaving(true);
    try {
      await ({ post: deleteAdminPost, project: deleteAdminProject, message: deleteAdminMessage }[kind])(id);
      if (kind === 'message') setSelectedMessage(null);
      toast.success(`${kind} deleted`);
      await loadData();
    } catch (error) {
      toast.error(`Unable to delete: ${errorText(error)}`);
    } finally {
      setSaving(false);
    }
  };

  const markRead = async (message: Message) => {
    setSelectedMessage(message);
    if (message.read || !message.id) return;
    try { await markAdminMessageRead(message.id); await loadData(); }
    catch { toast.error('Unable to mark message as read'); }
  };

  const upload = async (file: File | undefined, kind: 'posts' | 'projects') => {
    if (!file) return;
    setUploading(true);
    try {
      const image = await uploadImage(file, kind);
      if (kind === 'posts') setPostForm((form) => ({ ...form, image }));
      else setProjectForm((form) => ({ ...form, image }));
      toast.success('Image uploaded');
    } catch (error) { toast.error(errorText(error)); }
    finally { setUploading(false); }
  };

  if (authLoading) return <main id="main-content" className="min-h-screen pt-32 flex justify-center"><Loader2 aria-label="Verifying session" className="h-8 w-8 animate-spin" /></main>;
  if (!user || user.isAnonymous) return (
    <main id="main-content" className="min-h-screen pt-32 px-4">
      <Card className="max-w-md mx-auto overflow-hidden">
        <div className="h-1 bg-primary" aria-hidden />
        <CardHeader>
          <div className="flex items-center gap-2 text-primary mb-2"><LockKeyhole className="h-4 w-4" aria-hidden /><span className="text-xs font-semibold uppercase tracking-[0.2em]">Restricted area</span></div>
          <CardTitle className="font-display text-2xl">Admin Sign In</CardTitle>
        </CardHeader>
        <CardContent>
        {authError && <p role="alert" className="text-sm text-destructive mb-4">{authError}</p>}
        <form onSubmit={handleLogin} className="space-y-4">
          <div><Label htmlFor="admin-email">Email</Label><Input id="admin-email" type="email" autoComplete="username" required value={email} onChange={(event) => setEmail(event.target.value)} /></div>
          <div><Label htmlFor="admin-password">Password</Label><Input id="admin-password" type="password" autoComplete="current-password" required value={password} onChange={(event) => setPassword(event.target.value)} /></div>
          <Button type="submit" disabled={loginLoading || !hasFirebaseConfiguration} className="w-full">{loginLoading ? 'Signing in…' : 'Sign In'}</Button>
        </form>
      </CardContent></Card>
    </main>
  );
  if (!isAdmin) return <main id="main-content" className="min-h-screen pt-32 text-center space-y-4"><h1 className="font-display text-2xl font-bold">Admin access required</h1><p className="text-muted-foreground">This account does not have an admin claim.</p><Button onClick={() => void logout().catch(() => toast.error('Unable to sign out'))}>Sign Out</Button></main>;

  return (
    <main id="main-content" className="min-h-screen pt-24 pb-12 px-4">
      <div className="max-w-7xl mx-auto space-y-8">
        <header className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.25em] text-primary mb-2">Command Center</p>
            <h1 className="font-display text-4xl sm:text-5xl font-black tracking-tight">Dashboard</h1>
            <p className="mt-2 inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs text-muted-foreground"><span className="h-1.5 w-1.5 rounded-full bg-emerald-500" aria-hidden />{user.email}</p>
          </div>
          <div className="flex gap-2"><Button variant="outline" onClick={() => void loadData()} disabled={loading}><RefreshCw className={`mr-2 h-4 w-4 ${loading ? 'animate-spin' : ''}`} />Refresh</Button><Button variant="outline" onClick={() => void logout().catch(() => toast.error('Unable to sign out'))}><LogOut className="mr-2 h-4 w-4" />Sign Out</Button></div>
        </header>
        {loadError && <p role="alert" className="rounded-lg border border-destructive p-4 text-destructive">{loadError}</p>}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { label: 'Posts', value: posts.length, icon: FileText, hint: `${posts.filter((post) => post.published).length} published` },
            { label: 'Projects', value: projects.length, icon: FolderKanban, hint: `${projects.filter((project) => project.featured).length} featured` },
            { label: 'Unread messages', value: messages.filter((message) => !message.read).length, icon: Inbox, hint: `${messages.length} total`, highlight: messages.some((message) => !message.read) },
            { label: 'Live site', value: 'iefosa.me', icon: Globe, hint: 'Content syncs on save', small: true },
          ].map((stat) => <Card key={stat.label} className={stat.highlight ? 'border-primary/50' : ''}>
            <CardHeader className="pb-2 flex flex-row items-center justify-between space-y-0"><CardTitle className="text-xs font-semibold uppercase tracking-[0.15em] text-muted-foreground">{stat.label}</CardTitle><stat.icon className={`h-4 w-4 ${stat.highlight ? 'text-primary' : 'text-muted-foreground'}`} aria-hidden /></CardHeader>
            <CardContent><p className={`font-display font-black ${stat.small ? 'text-2xl' : 'text-4xl'}`}>{stat.value}</p><p className="mt-1 text-xs text-muted-foreground">{stat.hint}</p></CardContent>
          </Card>)}
        </div>
        <Tabs defaultValue="blog">
          <TabsList className="h-auto flex flex-wrap justify-start"><TabsTrigger value="blog">Blog{posts.length ? ` (${posts.length})` : ''}</TabsTrigger><TabsTrigger value="projects">Projects{projects.length ? ` (${projects.length})` : ''}</TabsTrigger><TabsTrigger value="messages">Messages{messages.filter((m) => !m.read).length ? ` (${messages.filter((m) => !m.read).length})` : ''}</TabsTrigger><TabsTrigger value="mail">Mail Log</TabsTrigger><TabsTrigger value="analytics">Analytics</TabsTrigger></TabsList>
          <TabsContent value="blog" className="space-y-4">
            <div className="flex justify-end"><Button onClick={() => openPost()}><Plus className="mr-2 h-4 w-4" />Add Post</Button></div>
            <Card><Table><TableHeader><TableRow><TableHead>Title</TableHead><TableHead>URL</TableHead><TableHead>Status</TableHead><TableHead>Actions</TableHead></TableRow></TableHeader><TableBody>
              {posts.map((post) => <TableRow key={post.id}><TableCell>{post.title}</TableCell><TableCell>{post.slug}</TableCell><TableCell><Badge variant={post.published ? 'default' : 'secondary'}>{post.published ? 'Published' : 'Draft'}</Badge></TableCell><TableCell className="space-x-2 whitespace-nowrap"><Button variant="outline" size="sm" onClick={() => openPost(post)}>Edit<span className="sr-only"> {post.title}</span></Button>{post.published && <Button variant="outline" size="sm" asChild><Link href={`/blog/${post.slug}`} target="_blank" rel="noopener noreferrer">View<span className="sr-only"> {post.title}</span></Link></Button>}<Button variant="destructive" size="sm" disabled={saving} onClick={() => void remove('post', post.id!)}>Delete<span className="sr-only"> {post.title}</span></Button></TableCell></TableRow>)}
              {!posts.length && <TableRow><TableCell colSpan={4} className="py-10 text-center"><FileText className="h-8 w-8 mx-auto mb-2 text-muted-foreground/40" aria-hidden /><p className="text-sm text-muted-foreground">No posts yet. Add a draft to get started.</p></TableCell></TableRow>}
            </TableBody></Table></Card>
          </TabsContent>
          <TabsContent value="projects" className="space-y-4">
            <div className="flex justify-end"><Button onClick={() => openProject()}><Plus className="mr-2 h-4 w-4" />Add Project</Button></div>
            <Card><Table><TableHeader><TableRow><TableHead>Title</TableHead><TableHead>Order</TableHead><TableHead>Featured</TableHead><TableHead>Actions</TableHead></TableRow></TableHeader><TableBody>
              {projects.map((project) => <TableRow key={project.id}><TableCell>{project.title}</TableCell><TableCell>{project.order}</TableCell><TableCell>{project.featured ? 'Yes' : 'No'}</TableCell><TableCell className="space-x-2 whitespace-nowrap"><Button variant="outline" size="sm" onClick={() => openProject(project)}>Edit<span className="sr-only"> {project.title}</span></Button>{(project.slug || project.title) && <Button variant="outline" size="sm" asChild><Link href={`/projects/${project.slug || slugify(project.title)}`} target="_blank" rel="noopener noreferrer">View<span className="sr-only"> {project.title}</span></Link></Button>}<Button variant="destructive" size="sm" disabled={saving} onClick={() => void remove('project', project.id!)}>Delete<span className="sr-only"> {project.title}</span></Button></TableCell></TableRow>)}
              {!projects.length && <TableRow><TableCell colSpan={4} className="py-10 text-center"><FolderKanban className="h-8 w-8 mx-auto mb-2 text-muted-foreground/40" aria-hidden /><p className="text-sm text-muted-foreground">No projects yet. Add one and mark it featured to show it on the homepage.</p></TableCell></TableRow>}
            </TableBody></Table></Card>
          </TabsContent>
          <TabsContent value="messages"><Card><Table><TableHeader><TableRow><TableHead>From</TableHead><TableHead>Message</TableHead><TableHead>Status</TableHead><TableHead>Actions</TableHead></TableRow></TableHeader><TableBody>
            {messages.map((message) => <TableRow key={message.id}><TableCell><p>{message.name}</p><p className="text-xs text-muted-foreground">{message.email}</p></TableCell><TableCell className="max-w-xs truncate">{message.message}</TableCell><TableCell><Badge variant={message.replied ? 'outline' : message.read ? 'secondary' : 'default'}>{message.replied ? 'Reply queued' : message.read ? 'Read' : 'Unread'}</Badge></TableCell><TableCell className="space-x-2 whitespace-nowrap"><Button variant="outline" size="sm" onClick={() => void markRead(message)}>Read<span className="sr-only"> message from {message.name}</span></Button><Button variant="outline" size="sm" onClick={() => setReplyTarget(message)}>Reply<span className="sr-only"> to {message.name}</span></Button></TableCell></TableRow>)}
            {!messages.length && <TableRow><TableCell colSpan={4} className="py-10 text-center"><Inbox className="h-8 w-8 mx-auto mb-2 text-muted-foreground/40" aria-hidden /><p className="text-sm text-muted-foreground">No messages yet. Contact-form submissions appear here.</p></TableCell></TableRow>}
          </TableBody></Table></Card></TabsContent>
          <TabsContent value="mail"><p className="text-sm text-muted-foreground mb-4">Latest 100 queued emails. Refresh to check delivery progress.</p><MailLogTab mail={mail} /></TabsContent>
          <TabsContent value="analytics"><AnalyticsTab /></TabsContent>
        </Tabs>
      </div>
      {replyTarget && <ReplyDialog message={replyTarget} open onOpenChange={(open) => !open && setReplyTarget(null)} onSent={() => void loadData()} />}
      <Dialog open={!!selectedMessage} onOpenChange={(open) => !open && setSelectedMessage(null)}><DialogContent><DialogHeader><DialogTitle>Message from {selectedMessage?.name}</DialogTitle><DialogDescription>{selectedMessage?.email}</DialogDescription></DialogHeader><p className="whitespace-pre-wrap max-h-[50vh] overflow-auto">{selectedMessage?.message}</p><div className="flex justify-end gap-2"><Button disabled={saving} variant="destructive" onClick={() => selectedMessage?.id && void remove('message', selectedMessage.id)}>Delete Message</Button><Button onClick={() => { setReplyTarget(selectedMessage); setSelectedMessage(null); }}>Reply</Button></div></DialogContent></Dialog>
      {/* Post Dialog */}
      <Dialog open={postOpen} onOpenChange={(open) => { if (!saving && !uploading) setPostOpen(open); }}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto"><DialogHeader><DialogTitle>{editingPost ? 'Edit Post' : 'New Post'}</DialogTitle><DialogDescription>Save as a draft or publish immediately. Existing slugs stay fixed to preserve links.</DialogDescription></DialogHeader>
          <form onSubmit={savePost} className="space-y-4">
            <div className="grid sm:grid-cols-2 gap-4"><div><Label htmlFor="post-title">Title</Label><Input id="post-title" required maxLength={160} value={postForm.title} onChange={(event) => setPostForm({ ...postForm, title: event.target.value })} /></div><div><Label htmlFor="post-slug">URL slug</Label><Input id="post-slug" required disabled={!!editingPost} placeholder="my-first-article" value={postForm.slug} onChange={(event) => setPostForm({ ...postForm, slug: event.target.value })} /></div></div>
            <div><Label htmlFor="post-excerpt">Excerpt / SEO description</Label><Textarea id="post-excerpt" required maxLength={320} value={postForm.excerpt} onChange={(event) => setPostForm({ ...postForm, excerpt: event.target.value })} /></div>
            <div><Label htmlFor="post-image">Image URL</Label><Input id="post-image" required value={postForm.image} onChange={(event) => setPostForm({ ...postForm, image: event.target.value })} /><Label htmlFor="post-file">Or upload an image (up to 5 MB)</Label><Input id="post-file" type="file" accept="image/jpeg,image/png,image/webp,image/avif,image/gif" disabled={uploading} onChange={(event) => void upload(event.target.files?.[0], 'posts')} /></div>
            <div className="grid sm:grid-cols-2 gap-4"><div><Label htmlFor="post-date">Publication date</Label><Input id="post-date" type="date" required value={postForm.date} onChange={(event) => setPostForm({ ...postForm, date: event.target.value })} /></div><div><Label htmlFor="post-readtime">Read time (minutes)</Label><Input id="post-readtime" type="number" min={1} max={180} required value={postForm.readTime} onChange={(event) => setPostForm({ ...postForm, readTime: Number(event.target.value) })} /></div></div>
            <div><Label htmlFor="post-tags">Tags (comma separated)</Label><Input id="post-tags" value={postTags} onChange={(event) => setPostTags(event.target.value)} /></div>
            <div><Label htmlFor="post-format">Content format</Label><select id="post-format" className="block w-full rounded-md border bg-background p-2" value={postForm.contentType} onChange={(event) => setPostForm({ ...postForm, contentType: event.target.value as 'html' | 'markdown' })}><option value="markdown">Markdown</option><option value="html">HTML</option></select></div>
            {postForm.contentType === 'html'
              ? <div><Label htmlFor="post-content">Content (HTML)</Label><Textarea id="post-content" required rows={12} value={postForm.content} onChange={(event) => setPostForm({ ...postForm, content: event.target.value })} /></div>
              : <MarkdownEditor id="post-content" label="Content" required rows={12} value={postForm.content} onChange={(content) => setPostForm({ ...postForm, content })} />}
            <div className="flex items-center gap-2"><Switch id="post-published" checked={postForm.published} onCheckedChange={(published) => setPostForm({ ...postForm, published })} /><Label htmlFor="post-published">Published (visible to everyone)</Label></div>
            <div className="flex justify-end gap-2"><Button type="button" variant="outline" onClick={() => setPreview(!preview)}>{preview ? 'Hide Preview' : 'Preview Content'}</Button><Button type="submit" disabled={saving || uploading}>{saving ? 'Saving…' : postForm.published ? 'Save & Publish' : 'Save Draft'}</Button></div>
            {preview && <ContentPreview content={postForm.content} type={postForm.contentType || 'html'} />}
          </form>
        </DialogContent>
      </Dialog>
      {/* Project Dialog */}
      <Dialog open={projectOpen} onOpenChange={(open) => { if (!saving && !uploading) setProjectOpen(open); }}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto"><DialogHeader><DialogTitle>{editingProject ? 'Edit Project' : 'New Project'}</DialogTitle><DialogDescription>Projects are public. Featured projects appear on the homepage; lower order values appear first.</DialogDescription></DialogHeader>
          <form onSubmit={saveProject} className="space-y-4">
            <div className="grid sm:grid-cols-2 gap-4"><div><Label htmlFor="project-title">Title</Label><Input id="project-title" required maxLength={160} value={projectForm.title} onChange={(event) => setProjectForm({ ...projectForm, title: event.target.value, slug: editingProject ? projectForm.slug : (projectForm.slug || slugify(event.target.value)) })} /></div><div><Label htmlFor="project-slug">URL slug</Label><Input id="project-slug" required disabled={!!editingProject} placeholder="my-project" value={projectForm.slug} onChange={(event) => setProjectForm({ ...projectForm, slug: event.target.value })} /></div></div>
            <div><Label htmlFor="project-description">Description</Label><Textarea id="project-description" required maxLength={2000} value={projectForm.description} onChange={(event) => setProjectForm({ ...projectForm, description: event.target.value })} /></div>
            <MarkdownEditor id="project-details" label="Case study details (optional, Markdown)" rows={8} maxLength={50000} value={projectForm.details || ''} onChange={(details) => setProjectForm({ ...projectForm, details })} />
            <div><Label htmlFor="project-image">Thumbnail image URL</Label><Input id="project-image" required value={projectForm.image} onChange={(event) => setProjectForm({ ...projectForm, image: event.target.value })} /><Label htmlFor="project-file">Or upload an image (up to 5 MB)</Label><Input id="project-file" type="file" accept="image/jpeg,image/png,image/webp,image/avif,image/gif" disabled={uploading} onChange={(event) => void upload(event.target.files?.[0], 'projects')} /></div>
            <div className="grid sm:grid-cols-2 gap-4"><div><Label htmlFor="project-link">Live site URL (optional)</Label><Input id="project-link" type="url" value={projectForm.link} onChange={(event) => setProjectForm({ ...projectForm, link: event.target.value })} /></div><div><Label htmlFor="project-github">GitHub URL (optional)</Label><Input id="project-github" type="url" value={projectForm.githubUrl} onChange={(event) => setProjectForm({ ...projectForm, githubUrl: event.target.value })} /></div></div>
            <div className="grid sm:grid-cols-2 gap-4"><div><Label htmlFor="project-year">Year (optional)</Label><Input id="project-year" maxLength={10} placeholder="2026" value={projectForm.year} onChange={(event) => setProjectForm({ ...projectForm, year: event.target.value })} /></div><div><Label htmlFor="project-order">Display order</Label><Input id="project-order" type="number" min={0} max={100000} value={projectForm.order} onChange={(event) => setProjectForm({ ...projectForm, order: Number(event.target.value) })} /></div></div>
            <div><Label htmlFor="project-tags">Tags / tech stack (comma separated)</Label><Input id="project-tags" value={projectTags} onChange={(event) => setProjectTags(event.target.value)} /></div>
            <div className="flex items-center gap-2"><Switch id="project-featured" checked={projectForm.featured} onCheckedChange={(featured) => setProjectForm({ ...projectForm, featured })} /><Label htmlFor="project-featured">Featured on homepage</Label></div>
            <div className="flex justify-end"><Button type="submit" disabled={saving || uploading}>{saving ? 'Saving…' : 'Save Project'}</Button></div>
          </form>
        </DialogContent>
      </Dialog>
    </main>
  );
}
