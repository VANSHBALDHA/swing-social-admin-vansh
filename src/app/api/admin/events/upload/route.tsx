import { NextResponse } from 'next/server';
import https from 'https';
import nodeFetch from 'node-fetch';
import FormData from 'form-data';

export async function POST(req: any) {
  try {
    const formData = await req.formData();
    const imageFile = formData.get('image');
    
    if (!imageFile || !(imageFile instanceof Blob)) {
      return NextResponse.json(
        { message: 'Invalid image file' },
        { status: 400 }
      );
    }

    const filename = (imageFile as File).name || 'unnamed_file.jpg';
    
    // Convert Blob to Buffer for node-fetch
    const arrayBuffer = await imageFile.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    // Create new FormData for external upload
    const form = new FormData();
    form.append('image', buffer, {
      filename: filename,
      contentType: imageFile.type,
    });

    const apiEndpoint = 'https://swingsocial.app/api/user/upload';
    const httpsAgent = new https.Agent({
      rejectUnauthorized: false
    });

    const uploadResponse = await nodeFetch(apiEndpoint, {
      method: 'POST',
      body: form,
      agent: httpsAgent,
      headers: form.getHeaders() // This will set the correct headers
    });

    if (!uploadResponse.ok) {
      const errorResponse = await uploadResponse.json();
      console.error("Upload to external server failed:", errorResponse);
      return NextResponse.json({
        message: "Failed to upload image to external server",
        error: errorResponse,
      }, { status: uploadResponse.status });
    }

    const responseBody = await uploadResponse.json();

    return NextResponse.json({
      message: "Image uploaded successfully",
      blobName: responseBody.blobName,
      blobUrl: responseBody.blobUrl,
    });

  } catch (error) {
    console.error("Upload failed:", error);
    return NextResponse.json({
      message: "Image upload failed",
      error: error,
    }, { status: 500 });
  }
}
