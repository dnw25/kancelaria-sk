-- Optional photo per post, stored in a public Storage bucket. Uploads go through the server (secret key).
alter table public.posts add column image_url text;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('post-images', 'post-images', true, 5242880, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do nothing;
