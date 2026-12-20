import { NextRequest, NextResponse } from 'next/server';
import { requireAdminSession } from '@/lib/auth-guard';
import { isSupabaseConfigured } from '@/lib/supabase/config';
import { createServerSupabaseClient } from '@/lib/supabase/server';
import { getMockStore } from '@/lib/mock-store';

export async function POST(request: NextRequest) {
  const session = await requireAdminSession();
  if (!session.authorized) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const formData = await request.formData();
    const file = formData.get('file');
    const bucket = String(formData.get('bucket') || 'dcci-pdfs');

    if (!(file instanceof File)) {
      return NextResponse.json({ error: 'No file provided' }, { status: 400 });
    }

    if (bucket !== 'dcci-pdfs' && bucket !== 'dcci-gallery') {
      return NextResponse.json({ error: 'Invalid storage bucket' }, { status: 400 });
    }

    const maxBytes = bucket === 'dcci-pdfs' ? 15 * 1024 * 1024 : 10 * 1024 * 1024;
    if (file.size > maxBytes) {
      return NextResponse.json(
        { error: `File exceeds ${bucket === 'dcci-pdfs' ? '15MB' : '10MB'} limit` },
        { status: 400 }
      );
    }

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');

    if (!isSupabaseConfigured()) {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
      const store = getMockStore();
      store.files.set(id, {
        id,
        filename: safeName,
        contentType: file.type || (bucket === 'dcci-pdfs' ? 'application/pdf' : 'image/jpeg'),
        buffer,
      });

      return NextResponse.json({
        url: `/api/mock-files/${id}`,
        fileName: file.name,
        size: file.size,
        bucket,
      });
    }

    const supabase = await createServerSupabaseClient();
    if (!supabase) {
      return NextResponse.json({ error: 'Supabase unavailable' }, { status: 500 });
    }

    const path = `${Date.now()}-${safeName}`;
    const { error: uploadError } = await supabase.storage
      .from(bucket)
      .upload(path, buffer, {
        contentType: file.type || undefined,
        upsert: false,
      });

    if (uploadError) {
      return NextResponse.json({ error: uploadError.message }, { status: 500 });
    }

    const { data: publicData } = supabase.storage.from(bucket).getPublicUrl(path);

    return NextResponse.json({
      url: publicData.publicUrl,
      fileName: file.name,
      size: file.size,
      bucket,
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Upload failed' },
      { status: 500 }
    );
  }
}
